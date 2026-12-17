"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import {
  hapusProdukAdmin,
  hapusTransaksi,
  loginAdmin,
  logoutAdmin,
  tambahProdukAdmin,
  tambahTransaksi,
  ubahProdukAdmin,
  wajibLogin,
} from "@/lib/admin/api";
import { kanalList, produkList, type Kanal, type ProdukId } from "@/lib/admin/data";
import type { VarianProduk } from "@/lib/produk";

export type FormState = { error?: string } | null;

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!username || !password) {
    return { error: "Username dan password wajib diisi." };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() || "lokal";
  const hasil = await loginAdmin(username, password, ip);
  if (!hasil.ok) {
    return { error: hasil.error };
  }
  redirect("/admin");
}

export async function logout() {
  await logoutAdmin();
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

  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal) || Number.isNaN(Date.parse(tanggal)))
    return { error: "Tanggal tidak valid." };
  if (!kanalList.some((k) => k.id === kanal)) return { error: "Pilih kanal penjualan." };
  if (!produkList.some((p) => p.id === produk)) return { error: "Pilih produk." };
  if (!Number.isInteger(harga) || harga < 1 || harga > 10_000_000)
    return { error: "Harga per kg tidak valid." };
  if (
    !Array.isArray(berat) ||
    berat.length < 1 ||
    berat.length > 500 ||
    !berat.every((w) => typeof w === "number" && w > 0 && w <= 100000)
  )
    return { error: "Isi minimal satu berat timbangan." };

  const hasil = await tambahTransaksi({
    tanggal,
    kanal,
    produk,
    pembeli,
    harga,
    catatan,
    berat: berat as number[],
  });

  if (hasil.error || !hasil.data) {
    return { error: hasil.error || "Gagal menyimpan transaksi." };
  }

  revalidatePath("/admin", "layout");
  redirect(`/admin/transaksi/${hasil.data.id}`);
}

export async function hapus(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (id) await hapusTransaksi(id);
  revalidatePath("/admin", "layout");
  redirect("/admin/transaksi");
}

export async function simpanProduk(_: FormState, formData: FormData): Promise<FormState> {
  await wajibLogin();

  const id = String(formData.get("id") ?? "").trim();
  const nama = String(formData.get("nama") ?? "").trim();
  const deskripsi = String(formData.get("deskripsi") ?? "").trim();
  const gambar = String(formData.get("gambar") ?? "").trim();

  let varianRaw: unknown;
  try {
    varianRaw = JSON.parse(String(formData.get("varian") ?? "[]"));
  } catch {
    varianRaw = null;
  }

  if (nama.length < 2) return { error: "Nama produk wajib diisi (minimal 2 karakter)." };
  if (deskripsi.length < 5) return { error: "Deskripsi produk wajib diisi (minimal 5 karakter)." };
  if (!gambar) return { error: "Foto produk wajib dipilih atau diunggah." };

  if (!Array.isArray(varianRaw) || varianRaw.length < 1) {
    return { error: "Tambahkan minimal satu varian ukuran dan harga." };
  }

  const varian: VarianProduk[] = [];
  for (const item of varianRaw) {
    const ukuran = String((item as { ukuran?: unknown })?.ukuran ?? "").trim();
    const harga = Number((item as { harga?: unknown })?.harga);
    if (!ukuran || !Number.isInteger(harga) || harga < 0) {
      return { error: "Pastikan semua ukuran terisi dan harga berupa angka yang valid." };
    }
    varian.push({ ukuran, harga });
  }

  const hasil = id
    ? await ubahProdukAdmin(id, { nama, deskripsi, gambar, varian })
    : await tambahProdukAdmin({ nama, deskripsi, gambar, varian });

  if (hasil.error || !hasil.data) {
    return { error: hasil.error || "Gagal menyimpan produk." };
  }

  revalidatePath("/", "layout");
  revalidatePath("/produk");
  revalidatePath("/pesan");
  revalidatePath("/admin/produk");
  redirect("/admin/produk");
}

export async function hapusProdukAction(formData: FormData) {
  const id = String(formData.get("id") ?? "").trim();
  if (id) await hapusProdukAdmin(id);
  revalidatePath("/", "layout");
  revalidatePath("/produk");
  revalidatePath("/pesan");
  revalidatePath("/admin/produk");
  redirect("/admin/produk");
}
