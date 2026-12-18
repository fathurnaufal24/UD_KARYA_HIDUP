import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { config } from "./config.js";

export const COOKIE_NAME = "kh_admin";
export const SESSION_COOKIE_NAME = "kh_session";
export const DURASI_MS = 1000 * 60 * 60 * 12; // 12 jam

export function cookieSecure(req: Request): boolean {
  if (process.env.COOKIE_SECURE === "true") return true;
  if (process.env.COOKIE_SECURE === "false") return false;
  return req.secure;
}

export type Role = "admin" | "user";

export type TokenPayload = {
  sub: string;
  role: Role;
  userId?: string;
  nama?: string;
  exp: number;
};

const tandatangani = (payload: string) =>
  createHmac("sha256", config.adminSecret).update(payload).digest("hex");

function samaAman(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifikasiPassword(password: string, stored: string): boolean {
  const [salt, expectedHex] = stored.split(":");
  if (!salt || !expectedHex) return false;
  const actual = scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export const adminSiap = () =>
  config.adminUsername.length >= 1 && config.adminPassword.length >= 8;

export const usernameBenar = (input: string) =>
  adminSiap() &&
  samaAman(input.trim().toLowerCase(), config.adminUsername.toLowerCase());

export const passwordBenar = (input: string) =>
  adminSiap() && samaAman(input, config.adminPassword);

export function buatToken(data?: {
  sub?: string;
  role?: Role;
  userId?: string;
  nama?: string;
}) {
  const role: Role = data?.role ?? "admin";
  const sub = data?.sub ?? config.adminUsername;
  const exp = Date.now() + DURASI_MS;
  const payloadObj: TokenPayload = {
    sub,
    role,
    exp,
    ...(data?.userId ? { userId: data.userId } : {}),
    ...(data?.nama ? { nama: data.nama } : {}),
  };
  const payload = Buffer.from(JSON.stringify(payloadObj)).toString("base64url");
  const token = `${payload}.${tandatangani(payload)}`;
  return {
    token,
    expiresAt: exp,
    maxAgeDetik: DURASI_MS / 1000,
    user: {
      ...(data?.userId ? { id: data.userId } : {}),
      username: sub,
      nama: data?.nama ?? (role === "admin" ? "Admin" : sub),
      role,
    },
  };
}

export function verifikasiToken(nilai?: string | null): TokenPayload | null {
  if (!config.adminSecret || !nilai) return null;
  const [payloadB64, sig] = nilai.split(".");
  if (!payloadB64 || !sig) return null;
  if (!samaAman(sig, tandatangani(payloadB64))) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8"),
    ) as Partial<TokenPayload>;
    if (
      typeof parsed.sub !== "string" ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Date.now()
    ) {
      return null;
    }
    const role: Role = parsed.role === "user" ? "user" : "admin";
    if (role === "admin" && !usernameBenar(parsed.sub)) {
      return null;
    }
    if (role === "user" && typeof parsed.userId !== "string") {
      return null;
    }
    return {
      sub: parsed.sub,
      role,
      userId: parsed.userId,
      nama: parsed.nama,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

function bacaCookie(cookieHeader: string | undefined, nama: string): string | null {
  if (!cookieHeader) return null;
  for (const bagian of cookieHeader.split(";")) {
    const idx = bagian.indexOf("=");
    if (idx === -1) continue;
    const k = bagian.slice(0, idx).trim();
    if (k === nama) return decodeURIComponent(bagian.slice(idx + 1).trim());
  }
  return null;
}

export function ambilTokenDariRequest(req: Request): string | null {
  const auth = req.headers.authorization;
  if (auth?.startsWith("Bearer ")) {
    const token = auth.slice(7).trim();
    if (token) return token;
  }
  return (
    bacaCookie(req.headers.cookie, SESSION_COOKIE_NAME) ??
    bacaCookie(req.headers.cookie, COOKIE_NAME)
  );
}

export function wajibLogin(req: Request, res: Response, next: NextFunction) {
  const token = ambilTokenDariRequest(req);
  const payload = verifikasiToken(token);
  if (!payload) {
    res.status(401).json({ error: "Sesi tidak valid atau telah berakhir. Silakan login kembali." });
    return;
  }
  res.locals.session = payload;
  next();
}

export function wajibAdmin(req: Request, res: Response, next: NextFunction) {
  const token = ambilTokenDariRequest(req);
  const payload = verifikasiToken(token);
  if (!payload) {
    res.status(401).json({ error: "Sesi tidak valid atau telah berakhir. Silakan login kembali." });
    return;
  }
  if (payload.role !== "admin") {
    res.status(403).json({ error: "Akses ditolak. Halaman ini khusus untuk admin." });
    return;
  }
  res.locals.session = payload;
  res.locals.admin = { username: payload.sub };
  next();
}
