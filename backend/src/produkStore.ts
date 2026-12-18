import { randomUUID } from "node:crypto";
import { db, listRows } from "./supabase.js";
import { promises as fs } from "node:fs";
import path from "node:path";
import { config } from "./config.js";

export type VarianProduk = {
  ukuran: string;
  harga: number;
};

export type Produk = {
  id: string;
  nama: string;
  deskripsi: string;
  gambar: string;
  varian: VarianProduk[];
  dibuat: string;
  diperbarui: string;
};

const SEED_PRODUK: Omit<Produk, "dibuat" | "diperbarui">[] = [
  {
    id: "beras",
    nama: "Beras(Medium)",
    deskripsi: "Beras kualitas Medium, satu jenis dengan berbagai pilihan ukuran karung.",
    gambar: "/produk/beras.jpeg",
    varian: [
      { ukuran: "5 kg", harga: 67500 },
      { ukuran: "10 kg", harga: 135000 },
      { ukuran: "25 kg", harga: 337500 },
      { ukuran: "50 kg", harga: 675000 },
    ],
  },
  {
    id: "katul",
    nama: "Bekatul (Dedak)",
    deskripsi: "Dedak halus hasil penggilingan padi. Cocok untuk pakan ternak dan pupuk organik.",
    gambar: "/produk/katul.jpeg",
    varian: [
      { ukuran: "10 kg", harga: 60000 },
      { ukuran: "25 kg", harga: 125000 },
      { ukuran: "50 kg", harga: 300000 },
    ],
  },
  {
    id: "merang",
    nama: "Merang (Sekam)",
    deskripsi: "Kulit padi kering. Cocok untuk media tanam, bahan bakar, dan campuran pakan.",
    gambar: "/produk/merang.jpeg",
    varian: [
      { ukuran: "Karung Besar", harga: 30000 },
      { ukuran: "Pick Up", harga: 250000 },
      { ukuran: "Truk", harga: 1000000 },
    ],
  },
];

const DIR = config.adminDataDir;
const FILE = path.join(DIR, "produk.json");

let antrean: Promise<unknown> = Promise.resolve();
const serial = <T,>(fn: () => Promise<T>): Promise<T> => {
  const next = antrean.then(fn, fn);
  antrean = next.catch(() => {});
  return next;
};

async function tulis(data: Produk[]) {
  await fs.mkdir(DIR, { recursive: true });
  const tmp = FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(data, null, 2));
  await fs.rename(tmp, FILE);
}

async function bacaAtauSeed(): Promise<Produk[]> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
  }
  const now = new Date().toISOString();
  const seeded: Produk[] = SEED_PRODUK.map((p) => ({
    ...p,
    dibuat: now,
    diperbarui: now,
  }));
  await tulis(seeded);
  return seeded;
}

function buatSlug(nama: string, existingIds: Set<string>): string {
  const base =
    nama
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "produk";

  if (!existingIds.has(base)) return base;
  let i = 2;
  while (existingIds.has(`${base}-${i}`)) i++;
  return `${base}-${i}`;
}

export async function semuaProduk(): Promise<Produk[]> {
  if (db) return listRows<Produk>("kh_produk", "dibuat");
  return bacaAtauSeed();
}

export async function cariProduk(id: string): Promise<Produk | null> {
  if (db) {
    const { data, error } = await db.from("kh_produk").select().eq("id", id).maybeSingle<Produk>();
    if (error) throw error;
    return data;
  }
  return (await bacaAtauSeed()).find((p) => p.id === id) ?? null;
}

export async function tambahProduk(input: {
  nama: string;
  deskripsi: string;
  gambar: string;
  varian: VarianProduk[];
}): Promise<Produk> {
  if (db) {
    const id = buatSlug(input.nama, new Set()) + "-" + randomUUID();
    const { data, error } = await db.from("kh_produk").insert({ ...input, id }).select().single<Produk>();
    if (error) throw error;
    return data;
  }
  return serial(async () => {
    const data = await bacaAtauSeed();
    const existingIds = new Set(data.map((p) => p.id));
    const now = new Date().toISOString();
    const baru: Produk = {
      id: buatSlug(input.nama, existingIds),
      nama: input.nama.trim(),
      deskripsi: input.deskripsi.trim(),
      gambar: input.gambar.trim(),
      varian: input.varian,
      dibuat: now,
      diperbarui: now,
    };
    data.push(baru);
    await tulis(data);
    return baru;
  });
}

export async function ubahProduk(
  id: string,
  input: {
    nama: string;
    deskripsi: string;
    gambar: string;
    varian: VarianProduk[];
  },
): Promise<Produk | null> {
  if (db) {
    const { data, error } = await db.from("kh_produk")
      .update({ ...input, diperbarui: new Date().toISOString() }).eq("id", id).select().maybeSingle<Produk>();
    if (error) throw error;
    return data;
  }
  return serial(async () => {
    const data = await bacaAtauSeed();
    const idx = data.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    const lama = data[idx];
    const baru: Produk = {
      ...lama,
      nama: input.nama.trim(),
      deskripsi: input.deskripsi.trim(),
      gambar: input.gambar.trim(),
      varian: input.varian,
      diperbarui: new Date().toISOString(),
    };
    data[idx] = baru;
    await tulis(data);
    return baru;
  });
}

export async function hapusProduk(id: string): Promise<boolean> {
  if (db) {
    const { data, error } = await db.from("kh_produk").delete().eq("id", id).select("id");
    if (error) throw error;
    return data.length > 0;
  }
  return serial(async () => {
    const data = await bacaAtauSeed();
    const filtered = data.filter((p) => p.id !== id);
    if (filtered.length === data.length) return false;
    await tulis(filtered);
    return true;
  });
}
