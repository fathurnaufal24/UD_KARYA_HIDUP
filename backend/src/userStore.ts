import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { config } from "./config.js";
import { hashPassword } from "./auth.js";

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

export async function cariUserByUsername(username: string): Promise<User | null> {
  const target = username.trim().toLowerCase();
  return (await baca()).find((u) => u.username.toLowerCase() === target) ?? null;
}

export async function cariUserById(id: string): Promise<User | null> {
  return (await baca()).find((u) => u.id === id) ?? null;
}

export function daftarUser(input: {
  username: string;
  nama: string;
  telepon: string;
  alamat: string;
  password: string;
}): Promise<PublicUser> {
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
