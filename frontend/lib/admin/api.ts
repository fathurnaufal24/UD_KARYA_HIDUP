import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Transaksi } from "./data";
import type { Produk, VarianProduk } from "../produk";

const COOKIE = "kh_admin";
const SESSION_COOKIE = "kh_session";
const DURASI_DETIK_DEFAULT = 60 * 60 * 12; // 12 jam

async function isSecureCookie(): Promise<boolean> {
  if (process.env.COOKIE_SECURE === "true") return true;
  if (process.env.COOKIE_SECURE === "false") return false;
  const proto = (await headers()).get("x-forwarded-proto");
  return proto === "https";
}

const backendUrl = () =>
  (process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(
    /\/+$/,
    "",
  );

async function ambilToken(): Promise<string | null> {
  const jar = await cookies();
  return jar.get(ADMIN_COOKIE_NAME)?.value ?? jar.get(SESSION_COOKIE)?.value ?? null;
}

const ADMIN_COOKIE_NAME = COOKIE;

export async function loginAdmin(
  username: string,
  password: string,
  clientIp: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  let res: Response;
  try {
    res = await fetch(`${backendUrl()}/api/admin/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": clientIp,
      },
      body: JSON.stringify({ username, password }),
      cache: "no-store",
    });
  } catch {
    return {
      ok: false,
      error: "Tidak dapat terhubung ke server backend. Pastikan folder backend sudah dijalankan.",
    };
  }

  const body = (await res.json().catch(() => ({}))) as {
    token?: string;
    maxAgeDetik?: number;
    error?: string;
  };

  if (!res.ok || !body.token) {
    return { ok: false, error: body.error || "Gagal masuk ke panel admin." };
  }

  const jar = await cookies();
  const opts = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: await isSecureCookie(),
    path: "/",
    maxAge: body.maxAgeDetik ?? DURASI_DETIK_DEFAULT,
  };
  jar.set(COOKIE, body.token, opts);
  jar.set(SESSION_COOKIE, body.token, opts);

  return { ok: true };
}

export async function logoutAdmin() {
  const token = await ambilToken();
  if (token) {
    await fetch(`${backendUrl()}/api/admin/logout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }).catch(() => {});
  }
  const jar = await cookies();
  jar.delete(COOKIE);
  jar.delete(SESSION_COOKIE);
}

export async function sesiAdmin(): Promise<
  { authenticated: true; username: string } | { authenticated: false }
> {
  const token = await ambilToken();
  if (!token) return { authenticated: false };

  try {
    const res = await fetch(`${backendUrl()}/api/admin/session`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return { authenticated: false };
    const body = (await res.json()) as {
      authenticated?: boolean;
      user?: { username?: string };
    };
    if (!body.authenticated) return { authenticated: false };
    return { authenticated: true, username: body.user?.username || "admin" };
  } catch {
    return { authenticated: false };
  }
}

export async function wajibSesi(): Promise<{ token: string; username: string }> {
  const token = await ambilToken();
  if (!token) redirect("/admin/login");

  let res: Response;
  try {
    res = await fetch(`${backendUrl()}/api/admin/session`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
  } catch {
    throw new Error(
      "Tidak dapat terhubung ke server backend. Pastikan backend berjalan di " + backendUrl(),
    );
  }

  if (res.status === 401 || res.status === 403) {
    redirect("/admin/login");
  }
  if (!res.ok) {
    throw new Error("Gagal memeriksa sesi admin pada server backend.");
  }

  const body = (await res.json().catch(() => ({}))) as { user?: { username?: string } };
  return { token, username: body.user?.username || "admin" };
}

export async function wajibLogin(): Promise<string> {
  const { token } = await wajibSesi();
  return token;
}

// Transaksi
export async function semuaTransaksi(): Promise<Transaksi[]> {
  const token = await wajibLogin();
  const res = await fetch(`${backendUrl()}/api/admin/transaksi`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (res.status === 401 || res.status === 403) redirect("/admin/login");
  if (!res.ok) throw new Error("Gagal memuat daftar transaksi dari backend.");
  const body = (await res.json()) as { data: Transaksi[] };
  return body.data;
}

export async function cariTransaksi(id: string): Promise<Transaksi | null> {
  const token = await wajibLogin();
  const res = await fetch(`${backendUrl()}/api/admin/transaksi/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (res.status === 401 || res.status === 403) redirect("/admin/login");
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Gagal memuat detail transaksi dari backend.");
  const body = (await res.json()) as { data: Transaksi };
  return body.data;
}

export async function tambahTransaksi(
  input: Omit<Transaksi, "id" | "nomor" | "dibuat">,
): Promise<{ data?: Transaksi; error?: string }> {
  const token = await wajibLogin();
  let res: Response;
  try {
    res = await fetch(`${backendUrl()}/api/admin/transaksi`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { error: "Tidak dapat terhubung ke server backend." };
  }

  if (res.status === 401 || res.status === 403) redirect("/admin/login");

  const body = (await res.json().catch(() => ({}))) as { data?: Transaksi; error?: string };
  if (!res.ok || !body.data) {
    return { error: body.error || "Gagal menyimpan transaksi." };
  }
  return { data: body.data };
}

export async function hapusTransaksi(id: string): Promise<void> {
  const token = await wajibLogin();
  const res = await fetch(`${backendUrl()}/api/admin/transaksi/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (res.status === 401 || res.status === 403) redirect("/admin/login");
  if (!res.ok) throw new Error("Gagal menghapus transaksi di backend.");
}

// Katalog Produk Admin
export async function semuaProdukAdmin(): Promise<Produk[]> {
  const token = await wajibLogin();
  const res = await fetch(`${backendUrl()}/api/admin/produk`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (res.status === 401 || res.status === 403) redirect("/admin/login");
  if (!res.ok) throw new Error("Gagal memuat daftar produk dari backend.");
  const body = (await res.json()) as { data: Produk[] };
  return body.data;
}

export async function cariProdukAdmin(id: string): Promise<Produk | null> {
  const token = await wajibLogin();
  const res = await fetch(`${backendUrl()}/api/admin/produk/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (res.status === 401 || res.status === 403) redirect("/admin/login");
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Gagal memuat detail produk dari backend.");
  const body = (await res.json()) as { data: Produk };
  return body.data;
}

export type ProdukInput = {
  nama: string;
  deskripsi: string;
  gambar: string;
  varian: VarianProduk[];
};

export async function tambahProdukAdmin(
  input: ProdukInput,
): Promise<{ data?: Produk; error?: string }> {
  const token = await wajibLogin();
  let res: Response;
  try {
    res = await fetch(`${backendUrl()}/api/admin/produk`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { error: "Tidak dapat terhubung ke server backend." };
  }
  if (res.status === 401 || res.status === 403) redirect("/admin/login");
  const body = (await res.json().catch(() => ({}))) as { data?: Produk; error?: string };
  if (!res.ok || !body.data) {
    return { error: body.error || "Gagal menyimpan produk baru." };
  }
  return { data: body.data };
}

export async function ubahProdukAdmin(
  id: string,
  input: ProdukInput,
): Promise<{ data?: Produk; error?: string }> {
  const token = await wajibLogin();
  let res: Response;
  try {
    res = await fetch(`${backendUrl()}/api/admin/produk/${encodeURIComponent(id)}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { error: "Tidak dapat terhubung ke server backend." };
  }
  if (res.status === 401 || res.status === 403) redirect("/admin/login");
  const body = (await res.json().catch(() => ({}))) as { data?: Produk; error?: string };
  if (!res.ok || !body.data) {
    return { error: body.error || "Gagal menyimpan perubahan produk." };
  }
  return { data: body.data };
}

export async function hapusProdukAdmin(id: string): Promise<void> {
  const token = await wajibLogin();
  const res = await fetch(`${backendUrl()}/api/admin/produk/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (res.status === 401 || res.status === 403) redirect("/admin/login");
  if (!res.ok) throw new Error("Gagal menghapus produk di backend.");
}
