"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { daftarAkun, loginAkun, logoutAkun, safeNextPath } from "@/lib/auth";

export type AuthFormState = { error?: string; message?: string } | null;

export async function login(_: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = safeNextPath(String(formData.get("next") ?? ""));

  if (!username || !password) {
    return { error: "Username dan password wajib diisi." };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() || "lokal";
  const hasil = await loginAkun(username, password, ip);
  if (!hasil.ok) {
    return { error: hasil.error };
  }

  if (hasil.user.role === "admin") {
    redirect(next && next.startsWith("/admin") ? next : "/admin");
  }

  redirect(next && !next.startsWith("/admin") ? next : "/");
}

export async function daftar(_: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim();
  const nama = String(formData.get("nama") ?? "").trim();
  const username = String(formData.get("username") ?? "").trim();
  const telepon = String(formData.get("telepon") ?? "").trim();
  const alamat = String(formData.get("alamat") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const konfirmasi = String(formData.get("konfirmasi") ?? "");
  const next = safeNextPath(String(formData.get("next") ?? ""));

  if (!nama || !username || !telepon || !alamat || !password) {
    return { error: "Semua kolom wajib diisi." };
  }
  if (password !== konfirmasi) {
    return { error: "Konfirmasi password tidak cocok." };
  }

  const hasil = await daftarAkun({ email, nama, username, telepon, alamat, password });
  if ("message" in hasil) return { message: hasil.message };
  if (!hasil.ok) {
    return { error: hasil.error };
  }

  redirect(next && !next.startsWith("/admin") ? next : "/");
}

export async function logoutUser() {
  await logoutAkun();
  redirect("/");
}
