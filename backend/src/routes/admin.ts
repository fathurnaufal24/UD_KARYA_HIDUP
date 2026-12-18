import { db } from "../supabase.js";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Router, type NextFunction, type Request, type Response } from "express";
import multer from "multer";
import {
  COOKIE_NAME,
  DURASI_MS,
  SESSION_COOKIE_NAME,
  adminSiap,
  buatToken,
  cookieSecure,
  passwordBenar,
  usernameBenar,
  wajibAdmin,
} from "../auth.js";
import { config } from "../config.js";
import { kanalIds, produkIds, type Kanal, type ProdukId } from "../data.js";
import {
  cariProduk,
  hapusProduk,
  semuaProduk,
  tambahProduk,
  ubahProduk,
  type VarianProduk,
} from "../produkStore.js";
import { cariTransaksi, hapusTransaksi, semuaTransaksi, tambahTransaksi } from "../store.js";

export const adminRouter = Router();

// Pembatas percobaan login (in-memory): 5 kali gagal per 10 menit per IP.
const gagal = new Map<string, number[]>();

function clientIp(req: Request): string {
  const xf = req.headers["x-forwarded-for"];
  return (
    (Array.isArray(xf) ? xf[0] : xf)?.split(",")[0].trim() ||
    req.ip ||
    "lokal"
  );
}

const produkUploadDir = path.join(config.uploadsDir, "produk");
const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const uploadMiddleware = multer({
  storage: db ? multer.memoryStorage() : multer.diskStorage({
    destination: (_req, _file, cb) => {
      fs.mkdirSync(produkUploadDir, { recursive: true });
      cb(null, produkUploadDir);
    },
    filename: (_req, file, cb) => {
      const ext = ALLOWED_MIME[file.mimetype] || ".jpg";
      cb(null, `${randomUUID()}${ext}`);
    },
  }),
  limits: { fileSize: (db ? 4 : 5) * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error("Format gambar harus JPG, PNG, atau WEBP."));
    }
  },
});

function parseVarian(raw: unknown): VarianProduk[] | null {
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > 20) return null;
  const hasil: VarianProduk[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") return null;
    const ukuran = String((item as { ukuran?: unknown }).ukuran ?? "").trim().slice(0, 60);
    const harga = Number((item as { harga?: unknown }).harga);
    if (!ukuran || !Number.isInteger(harga) || harga < 0 || harga > 100_000_000) {
      return null;
    }
    hasil.push({ ukuran, harga });
  }
  return hasil;
}

function validasiGambar(raw: unknown): string | null {
  const g = String(raw ?? "").trim();
  if (!g || g.length > 500) return null;
  if (g.startsWith("/produk/") || g.startsWith("/uploads/") || /^https?:\/\//i.test(g)) {
    return g;
  }
  return null;
}

adminRouter.post("/login", async (req: Request, res: Response) => {
  if (!adminSiap()) {
    res.status(503).json({
      error: "ADMIN_PASSWORD belum diatur (minimal 8 karakter) di backend/.env.",
    });
    return;
  }

  const ip = clientIp(req);
  const sekarang = Date.now();
  const riwayat = (gagal.get(ip) ?? []).filter((t) => sekarang - t < 600_000);
  if (riwayat.length >= 5) {
    res.status(429).json({ error: "Terlalu banyak percobaan. Coba lagi 10 menit lagi." });
    return;
  }

  const username = String(req.body?.username ?? "");
  const password = String(req.body?.password ?? "");
  if (!usernameBenar(username) || !passwordBenar(password)) {
    riwayat.push(sekarang);
    gagal.set(ip, riwayat);
    if (gagal.size > 1000) gagal.clear();
    await new Promise((r) => setTimeout(r, 600));
    res.status(401).json({ error: "Username atau password salah." });
    return;
  }

  gagal.delete(ip);
  const sesi = buatToken({
    sub: config.adminUsername,
    role: "admin",
    nama: "Admin",
  });

  const cookieOpts = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: cookieSecure(req),
    path: "/",
    maxAge: DURASI_MS,
  };
  res.cookie(COOKIE_NAME, sesi.token, cookieOpts);
  res.cookie(SESSION_COOKIE_NAME, sesi.token, cookieOpts);

  res.json(sesi);
});

adminRouter.post("/logout", (_req: Request, res: Response) => {
  res.clearCookie(COOKIE_NAME, { path: "/" });
  res.clearCookie(SESSION_COOKIE_NAME, { path: "/" });
  res.json({ ok: true });
});

adminRouter.get("/session", wajibAdmin, (_req: Request, res: Response) => {
  res.json({
    authenticated: true,
    user: res.locals.admin ?? { username: config.adminUsername },
  });
});

// Upload foto produk
adminRouter.post(
  "/upload",
  wajibAdmin,
  (req: Request, res: Response, next: NextFunction) => {
    uploadMiddleware.single("file")(req, res, (err) => {
      if (err) {
        const msg =
          err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE"
            ? `Ukuran gambar maksimal ${db ? 4 : 5} MB.`
            : err instanceof Error
              ? err.message
              : "Gagal mengunggah gambar.";
        res.status(400).json({ error: msg });
        return;
      }
      next();
    });
  },
  async (req: Request, res: Response) => {
    if (!req.file) {
      res.status(400).json({ error: "Pilih file gambar terlebih dahulu." });
      return;
    }
    if (db) {
      try {
        const bucket = db.storage.from("kh-produk");
        const file = req.file;
        const key = randomUUID() + ALLOWED_MIME[file.mimetype];
        const { error } = await bucket.upload(key, file.buffer, { contentType: file.mimetype });
        if (error) throw error;
        res.status(201).json({ url: bucket.getPublicUrl(key).data.publicUrl });
      } catch {
        res.status(502).json({ error: "Gagal mengunggah ke Supabase Storage." });
      }
      return;
    }
    res.status(201).json({ url: `/uploads/produk/${req.file.filename}` });
  },
);

// CRUD Katalog Produk
adminRouter.get("/produk", wajibAdmin, async (_req: Request, res: Response) => {
  try {
    res.json({ data: await semuaProduk() });
  } catch (error) {
    console.error("Gagal membaca produk:", error);
    res.status(500).json({ error: "Gagal mengambil daftar produk." });
  }
});

adminRouter.get("/produk/:id", wajibAdmin, async (req: Request, res: Response) => {
  try {
    const data = await cariProduk(String(req.params.id ?? ""));
    if (!data) {
      res.status(404).json({ error: "Produk tidak ditemukan." });
      return;
    }
    res.json({ data });
  } catch (error) {
    console.error("Gagal membaca produk:", error);
    res.status(500).json({ error: "Gagal mengambil detail produk." });
  }
});

adminRouter.post("/produk", wajibAdmin, async (req: Request, res: Response) => {
  try {
    const body = req.body ?? {};
    const nama = String(body.nama ?? "").trim().slice(0, 100);
    const deskripsi = String(body.deskripsi ?? "").trim().slice(0, 500);
    const gambar = validasiGambar(body.gambar);
    const varian = parseVarian(body.varian);

    if (nama.length < 2) {
      res.status(400).json({ error: "Nama produk wajib diisi (minimal 2 karakter)." });
      return;
    }
    if (deskripsi.length < 5) {
      res.status(400).json({ error: "Deskripsi produk wajib diisi (minimal 5 karakter)." });
      return;
    }
    if (!gambar) {
      res.status(400).json({ error: "Foto produk wajib dipilih atau diunggah." });
      return;
    }
    if (!varian) {
      res.status(400).json({ error: "Minimal isi satu varian ukuran dan harga yang valid." });
      return;
    }

    const data = await tambahProduk({ nama, deskripsi, gambar, varian });
    res.status(201).json({ data });
  } catch (error) {
    console.error("Gagal menambah produk:", error);
    res.status(500).json({ error: "Gagal menyimpan produk baru." });
  }
});

adminRouter.put("/produk/:id", wajibAdmin, async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id ?? "");
    const body = req.body ?? {};
    const nama = String(body.nama ?? "").trim().slice(0, 100);
    const deskripsi = String(body.deskripsi ?? "").trim().slice(0, 500);
    const gambar = validasiGambar(body.gambar);
    const varian = parseVarian(body.varian);

    if (nama.length < 2) {
      res.status(400).json({ error: "Nama produk wajib diisi (minimal 2 karakter)." });
      return;
    }
    if (deskripsi.length < 5) {
      res.status(400).json({ error: "Deskripsi produk wajib diisi (minimal 5 karakter)." });
      return;
    }
    if (!gambar) {
      res.status(400).json({ error: "Foto produk tidak valid." });
      return;
    }
    if (!varian) {
      res.status(400).json({ error: "Minimal isi satu varian ukuran dan harga yang valid." });
      return;
    }

    const data = await ubahProduk(id, { nama, deskripsi, gambar, varian });
    if (!data) {
      res.status(404).json({ error: "Produk tidak ditemukan." });
      return;
    }
    res.json({ data });
  } catch (error) {
    console.error("Gagal memperbarui produk:", error);
    res.status(500).json({ error: "Gagal menyimpan perubahan produk." });
  }
});

adminRouter.delete("/produk/:id", wajibAdmin, async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id ?? "");
    const ok = await hapusProduk(id);
    if (!ok) {
      res.status(404).json({ error: "Produk tidak ditemukan." });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    console.error("Gagal menghapus produk:", error);
    res.status(500).json({ error: "Gagal menghapus produk." });
  }
});

// Transaksi penjualan
adminRouter.get("/transaksi", wajibAdmin, async (req: Request, res: Response) => {
  try {
    const { kanal, produk, bulan } = req.query;
    let data = await semuaTransaksi();

    if (typeof kanal === "string" && (kanalIds as readonly string[]).includes(kanal)) {
      data = data.filter((t) => t.kanal === kanal);
    }
    if (typeof produk === "string" && (produkIds as readonly string[]).includes(produk)) {
      data = data.filter((t) => t.produk === produk);
    }
    if (typeof bulan === "string" && /^\d{4}-\d{2}$/.test(bulan)) {
      data = data.filter((t) => t.tanggal.startsWith(bulan));
    }

    res.json({ data });
  } catch (error) {
    console.error("Gagal membaca transaksi:", error);
    res.status(500).json({ error: "Gagal mengambil data transaksi." });
  }
});

adminRouter.get("/transaksi/:id", wajibAdmin, async (req: Request, res: Response) => {
  try {
    const data = await cariTransaksi(String(req.params.id));
    if (!data) {
      res.status(404).json({ error: "Transaksi tidak ditemukan." });
      return;
    }
    res.json({ data });
  } catch (error) {
    console.error("Gagal mencari transaksi:", error);
    res.status(500).json({ error: "Gagal mengambil detail transaksi." });
  }
});

adminRouter.post("/transaksi", wajibAdmin, async (req: Request, res: Response) => {
  try {
    const body = req.body ?? {};
    const tanggal = String(body.tanggal ?? "");
    const kanal = String(body.kanal ?? "") as Kanal;
    const produk = String(body.produk ?? "") as ProdukId;
    const pembeli = String(body.pembeli ?? "").trim().slice(0, 100);
    const catatan = String(body.catatan ?? "").trim().slice(0, 300);
    const harga = Number(body.harga);
    const berat = body.berat;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal) || Number.isNaN(Date.parse(tanggal))) {
      res.status(400).json({ error: "Tanggal tidak valid." });
      return;
    }
    if (!kanalIds.includes(kanal)) {
      res.status(400).json({ error: "Pilih kanal penjualan." });
      return;
    }
    if (!produkIds.includes(produk)) {
      res.status(400).json({ error: "Pilih produk." });
      return;
    }
    if (!Number.isInteger(harga) || harga < 1 || harga > 10_000_000) {
      res.status(400).json({ error: "Harga per kg tidak valid." });
      return;
    }
    if (
      !Array.isArray(berat) ||
      berat.length < 1 ||
      berat.length > 500 ||
      !berat.every((w) => typeof w === "number" && w > 0 && w <= 100000)
    ) {
      res.status(400).json({ error: "Isi minimal satu berat timbangan." });
      return;
    }

    const data = await tambahTransaksi({
      tanggal,
      kanal,
      produk,
      pembeli,
      harga,
      catatan,
      berat: berat as number[],
    });

    res.status(201).json({ data });
  } catch (error) {
    console.error("Gagal menyimpan transaksi:", error);
    res.status(500).json({ error: "Gagal menyimpan transaksi." });
  }
});

adminRouter.delete("/transaksi/:id", wajibAdmin, async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id ?? "");
    if (id) await hapusTransaksi(id);
    res.json({ ok: true });
  } catch (error) {
    console.error("Gagal menghapus transaksi:", error);
    res.status(500).json({ error: "Gagal menghapus transaksi." });
  }
});
