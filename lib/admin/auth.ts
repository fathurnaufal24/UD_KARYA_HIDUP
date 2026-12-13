import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "kh_admin";
const DURASI_MS = 1000 * 60 * 60 * 12; // 12 jam

const password = () => process.env.ADMIN_PASSWORD ?? "";
const secret = () => process.env.ADMIN_SECRET || password();

const tandatangani = (exp: string) => createHmac("sha256", secret()).update(exp).digest("hex");

function samaAman(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export const adminSiap = () => password().length >= 8;

export const passwordBenar = (input: string) => adminSiap() && samaAman(input, password());

export async function mulaiSesi() {
  const exp = String(Date.now() + DURASI_MS);
  (await cookies()).set(COOKIE, `${exp}.${tandatangani(exp)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DURASI_MS / 1000,
  });
}

export async function akhiriSesi() {
  (await cookies()).delete(COOKIE);
}

export async function sudahLogin() {
  if (!adminSiap()) return false;
  const nilai = (await cookies()).get(COOKIE)?.value;
  if (!nilai) return false;
  const [exp, sig] = nilai.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return samaAman(sig, tandatangani(exp));
}

/** Panggil di setiap halaman & server action admin. */
export async function wajibLogin() {
  if (!(await sudahLogin())) redirect("/admin/login");
}
