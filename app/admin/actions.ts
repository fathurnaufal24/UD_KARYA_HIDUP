"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { akhiriSesi, mulaiSesi, passwordBenar, wajibLogin } from "@/lib/admin/auth";
import { hapusTransaksi, tambahTransaksi } from "@/lib/admin/store";
import { kanalList, produkList, type Kanal, type ProdukId } from "@/lib/admin/data";

export type FormState = { error?: string } | null;

// Pembatas percobaan login (in-memory): 5 kali gagal per 10 menit per IP.
const gagal = new Map<string, number[]>();

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() || "lokal";
  const sekarang = Date.now();
  const riwayat = (gagal.get(ip) ?? []).filter((t) => sekarang - t < 600_000);
  if (riwayat.length >= 5) return { error: "Terlalu banyak percobaan. Coba lagi 10 menit lagi." };

  if (!passwordBenar(String(formData.get("password") ?? ""))) {
    riwayat.push(sekarang);
    gagal.set(ip, riwayat);
    if (gagal.size > 1000) gagal.clear();
    await new Promise((r) => setTimeout(r, 600));
    return { error: "Password salah." };
  }
  gagal.delete(ip);
  await mulaiSesi();
  redirect("/admin");
}

export async function logout() {
  await akhiriSesi();
  redirect("/admin/login");
}

export async function simpanTransaksi(_: FormState, formData: FormData): Promise<FormState> {
  await wajibLogin();

  const tanggal = String(formData.get("tanggal") ?? "");
  const kanal = String(formData.get("kanal") ?? "") as Kanal;
  const produk = String(formData.get("produk") ?? "") as ProdukId;
  const pembeli = String(formData.get("pembeli") ?? "").trim().slice(0, 100);
  const catatan = String(formData.get("catatan") ?? "").trim().slice(0, 300);
  const harga = Number(formData.get("harga"));

  let berat: unknown;
  try {
    berat = JSON.parse(String(formData.get("berat") ?? "[]"));
  } catch {
    berat = null;
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal) || Number.isNaN(Date.parse(tanggal))) return { error: "Tanggal tidak valid." };
  if (!kanalList.some((k) => k.id === kanal)) return { error: "Pilih kanal penjualan." };
  if (!produkList.some((p) => p.id === produk)) return { error: "Pilih produk." };
  if (!Number.isInteger(harga) || harga < 1 || harga > 10_000_000) return { error: "Harga per kg tidak valid." };
  if (
    !Array.isArray(berat) ||
    berat.length < 1 ||
    berat.length > 500 ||
    !berat.every((w) => typeof w === "number" && w > 0 && w <= 100000)
  )
    return { error: "Isi minimal satu berat timbangan." };

  const t = await tambahTransaksi({ tanggal, kanal, produk, pembeli, harga, catatan, berat: berat as number[] });
  revalidatePath("/admin", "layout");
  redirect(`/admin/transaksi/${t.id}`);
}

export async function hapus(formData: FormData) {
  await wajibLogin();
  const id = String(formData.get("id") ?? "");
  if (id) await hapusTransaksi(id);
  revalidatePath("/admin", "layout");
  redirect("/admin/transaksi");
}
