import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { config } from "./config.js";
import type { Transaksi } from "./data.js";
import { db, listRows } from "./supabase.js";

const DIR = config.adminDataDir;
const FILE = path.join(DIR, "transaksi.json");

let antrean: Promise<unknown> = Promise.resolve();
const serial = <T>(fn: () => Promise<T>): Promise<T> => {
  const next = antrean.then(fn, fn);
  antrean = next.catch(() => {});
  return next;
};

async function baca(): Promise<Transaksi[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}

async function tulis(data: Transaksi[]) {
  await fs.mkdir(DIR, { recursive: true });
  const tmp = FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(data, null, 2));
  await fs.rename(tmp, FILE);
}

export async function semuaTransaksi(): Promise<Transaksi[]> {
  if (db) return listRows<Transaksi>("kh_transaksi", "tanggal", false);
  const data = await baca();
  return data.sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.dibuat.localeCompare(a.dibuat));
}

export async function cariTransaksi(id: string): Promise<Transaksi | null> {
  if (db) {
    const { data, error } = await db.from("kh_transaksi").select().eq("id", id).maybeSingle<Transaksi>();
    if (error) throw error;
    return data;
  }
  return (await baca()).find((t) => t.id === id) ?? null;
}

export async function tambahTransaksi(input: Omit<Transaksi, "id" | "nomor" | "dibuat">): Promise<Transaksi> {
  if (db) {
    const { data, error } = await db.from("kh_transaksi").insert(input).select().single<Transaksi>();
    if (error) throw error;
    return data;
  }
  return serial(async () => {
    const data = await baca();
    const prefix = `KH-${input.tanggal.replaceAll("-", "")}-`;
    const urut = data
      .filter((t) => t.nomor.startsWith(prefix))
      .map((t) => Number(t.nomor.slice(prefix.length)));
    const t: Transaksi = {
      ...input,
      id: randomUUID(),
      nomor: prefix + String((urut.length ? Math.max(...urut) : 0) + 1).padStart(3, "0"),
      dibuat: new Date().toISOString(),
    };
    data.push(t);
    await tulis(data);
    return t;
  });
}

export async function hapusTransaksi(id: string): Promise<void> {
  if (db) {
    const { error } = await db.from("kh_transaksi").delete().eq("id", id);
    if (error) throw error;
    return;
  }
  return serial(async () => {
    await tulis((await baca()).filter((t) => t.id !== id));
  });
}
