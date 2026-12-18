import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { config } from "./config.js";
import { hashPassword, verifikasiPassword } from "./auth.js";
import { db, buyerAuth } from "./supabase.js";

export type User = {
  id: string;
  username: string;
  nama: string;
  telepon: string;
  alamat: string;
  passwordHash: string;
  dibuat: string;
};

export type PublicUser = Omit<User, "passwordHash"> & { role: "user" };

const DIR = config.adminDataDir;
const FILE = path.join(DIR, "users.json");

let antrean: Promise<unknown> = Promise.resolve();
const serial = <T,>(fn: () => Promise<T>): Promise<T> => {
  const next = antrean.then(fn, fn);
  antrean = next.catch(() => {});
  return next;
};

async function baca(): Promise<User[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}

async function tulis(data: User[]) {
  await fs.mkdir(DIR, { recursive: true });
  const tmp = FILE + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(data, null, 2));
  await fs.rename(tmp, FILE);
}

export function kePublicUser(u: User): PublicUser {
  return {
    id: u.id,
    username: u.username,
    nama: u.nama,
    telepon: u.telepon,
    alamat: u.alamat,
    dibuat: u.dibuat,
    role: "user",
  };
}

async function profil(field: "username" | "id", value: string): Promise<PublicUser | null> {
  if (!db) throw new Error("Supabase belum diatur.");
  const { data, error } = await db.from("kh_pembeli")
    .select("id,username,nama,telepon,alamat,dibuat").eq(field, value).maybeSingle();
  if (error) throw error;
  return data ? { ...data, role: "user" } : null;
}

export async function masukPembeli(username: string, password: string): Promise<PublicUser | null> {
  const target = username.trim().toLowerCase();
  if (db) {
    const user = await profil("username", target);
    if (!user) return null;
    const account = await db.auth.admin.getUserById(user.id);
    if (account.error || !account.data.user.email) return null;
    const { data, error } = await buyerAuth().signInWithPassword({
      email: account.data.user.email, password,
    });
    if (error || data.user?.id !== user.id) return null;
    return user;
  }
  const user = (await baca()).find((u) => u.username.toLowerCase() === target);
  return user && verifikasiPassword(password, user.passwordHash) ? kePublicUser(user) : null;
}

export async function cariUserById(id: string): Promise<PublicUser | null> {
  if (db) return profil("id", id);
  const user = (await baca()).find((u) => u.id === id);
  return user ? kePublicUser(user) : null;
}

export async function daftarUser(input: {
  email: string;
  username: string;
  nama: string;
  telepon: string;
  alamat: string;
  password: string;
}): Promise<PublicUser> {
  if (db) {
    const { email, password, ...metadata } = input;
    if (await profil("username", input.username)) throw new Error("USERNAME_EXISTS");
    const { data, error } = await buyerAuth().signUp({ email, password, options: { data: metadata } });
    if (error) {
      if (error.code === "user_already_exists") throw new Error("USERNAME_EXISTS");
      if (error.status === 429) throw new Error("SIGNUP_LIMIT");
      throw error;
    }
    if (!data.session) throw new Error("CONFIRM_EMAIL");
    const user = await profil("id", data.session.user.id);
    if (!user) throw new Error("Profil pembeli belum tersimpan.");
    return user;
  }
  return serial(async () => {
    const data = await baca();
    const uname = input.username.trim().toLowerCase();
    if (data.some((u) => u.username.toLowerCase() === uname)) {
      throw new Error("USERNAME_EXISTS");
    }
    const user: User = {
      id: randomUUID(),
      username: uname,
      nama: input.nama.trim(),
      telepon: input.telepon.trim(),
      alamat: input.alamat.trim(),
      passwordHash: hashPassword(input.password),
      dibuat: new Date().toISOString(),
    };
    data.push(user);
    await tulis(data);
    return kePublicUser(user);
  });
}
