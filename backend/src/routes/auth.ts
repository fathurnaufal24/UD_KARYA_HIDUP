import { Router, type Request, type Response } from "express";
import {
  COOKIE_NAME,
  DURASI_MS,
  SESSION_COOKIE_NAME,
  ambilTokenDariRequest,
  buatToken,
  cookieSecure,
  passwordBenar,
  usernameBenar,
  verifikasiToken,
} from "../auth.js";
import { db } from "../supabase.js";
import { config } from "../config.js";
import {
  cariUserById,
  masukPembeli,
  daftarUser,
} from "../userStore.js";

export const authRouter = Router();

const gagal = new Map<string, number[]>();

function clientIp(req: Request): string {
  const xf = req.headers["x-forwarded-for"];
  return (
    (Array.isArray(xf) ? xf[0] : xf)?.split(",")[0].trim() ||
    req.ip ||
    "lokal"
  );
}

authRouter.post("/register", async (req: Request, res: Response) => {
  try {
    const body = req.body ?? {};
    const email = String(body.email ?? "").trim();
    if (db && (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254)) {
      res.status(400).json({ error: "Masukkan alamat email yang valid." });
      return;
    }
    const nama = String(body.nama ?? "").trim();
    const username = String(body.username ?? "").trim().toLowerCase();
    const telepon = String(body.telepon ?? "").trim();
    const alamat = String(body.alamat ?? "").trim();
    const password = String(body.password ?? "");

    if (nama.length < 2 || nama.length > 100) {
      res.status(400).json({ error: "Nama lengkap wajib diisi (2–100 karakter)." });
      return;
    }
    if (!/^[a-z0-9._-]{3,30}$/.test(username)) {
      res.status(400).json({
        error: "Username harus 3–30 karakter (huruf kecil, angka, titik, garis bawah, atau strip).",
      });
      return;
    }
    if (username.toLowerCase() === config.adminUsername.toLowerCase()) {
      res.status(400).json({ error: "Username tersebut tidak tersedia." });
      return;
    }
    if (telepon.replace(/\D/g, "").length < 8 || telepon.length > 25) {
      res.status(400).json({ error: "Nomor HP / WhatsApp tidak valid." });
      return;
    }
    if (alamat.length < 5 || alamat.length > 300) {
      res.status(400).json({ error: "Alamat pengiriman wajib diisi lengkap." });
      return;
    }
    if (password.length < 6 || password.length > 100) {
      res.status(400).json({ error: "Password minimal 6 karakter." });
      return;
    }

    const user = await daftarUser({ email, username, nama, telepon, alamat, password });
    const sesi = buatToken({
      sub: user.username,
      role: "user",
      userId: user.id,
      nama: user.nama,
    });

    res.cookie(SESSION_COOKIE_NAME, sesi.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: cookieSecure(req),
      path: "/",
      maxAge: DURASI_MS,
    });

    res.status(201).json({
      token: sesi.token,
      expiresAt: sesi.expiresAt,
      maxAgeDetik: sesi.maxAgeDetik,
      user,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "CONFIRM_EMAIL") {
      res.status(202).json({ message: "Cek email untuk konfirmasi akun, lalu masuk dengan username." });
      return;
    }
    if (error instanceof Error && error.message === "SIGNUP_LIMIT") {
      res.status(429).json({ error: "Batas pendaftaran tercapai. Coba beberapa saat lagi." });
      return;
    }
    if (error instanceof Error && error.message === "USERNAME_EXISTS") {
      res.status(409).json({ error: "Username atau email sudah terdaftar. Silakan pilih username lain atau login." });
      return;
    }
    console.error("Gagal registrasi user:", error);
    res.status(500).json({ error: "Terjadi kesalahan saat mendaftarkan akun." });
  }
});

authRouter.post("/login", async (req: Request, res: Response) => {
  const ip = clientIp(req);
  const sekarang = Date.now();
  const riwayat = (gagal.get(ip) ?? []).filter((t) => sekarang - t < 600_000);
  if (riwayat.length >= 5) {
    res.status(429).json({ error: "Terlalu banyak percobaan gagal. Coba lagi 10 menit lagi." });
    return;
  }

  const username = String(req.body?.username ?? "").trim();
  const password = String(req.body?.password ?? "");

  if (!username || !password) {
    res.status(400).json({ error: "Username dan password wajib diisi." });
    return;
  }

  // 1. Cek login Admin
  if (usernameBenar(username) && passwordBenar(password)) {
    gagal.delete(ip);
    const sesi = buatToken({
      sub: config.adminUsername,
      role: "admin",
      nama: "Admin",
    });

    res.cookie(SESSION_COOKIE_NAME, sesi.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: cookieSecure(req),
      path: "/",
      maxAge: DURASI_MS,
    });
    res.cookie(COOKIE_NAME, sesi.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: cookieSecure(req),
      path: "/",
      maxAge: DURASI_MS,
    });

    res.json(sesi);
    return;
  }

  // 2. Cek login User / Pelanggan
  let user;
  try {
    user = await masukPembeli(username, password);
  } catch {
    res.status(503).json({ error: "Layanan login sedang tidak tersedia." });
    return;
  }
  if (user) {
    gagal.delete(ip);
    const sesi = buatToken({
      sub: user.username,
      role: "user",
      userId: user.id,
      nama: user.nama,
    });

    res.cookie(SESSION_COOKIE_NAME, sesi.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: cookieSecure(req),
      path: "/",
      maxAge: DURASI_MS,
    });

    res.json({
      token: sesi.token,
      expiresAt: sesi.expiresAt,
      maxAgeDetik: sesi.maxAgeDetik,
      user,
    });
    return;
  }

  riwayat.push(sekarang);
  gagal.set(ip, riwayat);
  if (gagal.size > 1000) gagal.clear();
  await new Promise((r) => setTimeout(r, 600));
  res.status(401).json({ error: "Username atau password salah." });
});

authRouter.post("/logout", (_req: Request, res: Response) => {
  res.clearCookie(SESSION_COOKIE_NAME, { path: "/" });
  res.clearCookie(COOKIE_NAME, { path: "/" });
  res.json({ ok: true });
});

authRouter.get("/session", async (req: Request, res: Response) => {
  const token = ambilTokenDariRequest(req);
  const payload = verifikasiToken(token);
  if (!payload) {
    res.status(401).json({ authenticated: false });
    return;
  }

  if (payload.role === "admin") {
    res.json({
      authenticated: true,
      user: {
        username: payload.sub,
        nama: "Admin",
        role: "admin",
      },
    });
    return;
  }

  let user;
  try {
    user = payload.userId ? await cariUserById(payload.userId) : null;
  } catch {
    res.status(503).json({ authenticated: false });
    return;
  }
  if (!user) {
    res.status(401).json({ authenticated: false });
    return;
  }

  res.json({
    authenticated: true,
    user,
  });
});
