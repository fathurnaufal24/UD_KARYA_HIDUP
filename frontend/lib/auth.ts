import "server-only";
import { cookies, headers } from "next/headers";

export const SESSION_COOKIE = "kh_session";
export const ADMIN_COOKIE = "kh_admin";
const DURASI_DETIK_DEFAULT = 60 * 60 * 12; // 12 jam

async function isSecureCookie(): Promise<boolean> {
  if (process.env.COOKIE_SECURE === "true") return true;
  if (process.env.COOKIE_SECURE === "false") return false;
  const proto = (await headers()).get("x-forwarded-proto");
  return proto === "https";
}

export type SessionUser = {
  id?: string;
  username: string;
  nama: string;
  telepon?: string;
  alamat?: string;
  role: "admin" | "user";
};

const backendUrl = () =>
  (process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(
    /\/+$/,
    "",
  );

export function safeNextPath(raw?: string | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  return raw;
}

export async function ambilTokenSesi(): Promise<string | null> {
  const jar = await cookies();
  return jar.get(SESSION_COOKIE)?.value ?? jar.get(ADMIN_COOKIE)?.value ?? null;
}

export async function sesiSaatIni(): Promise<SessionUser | null> {
  const token = await ambilTokenSesi();
  if (!token) return null;

  try {
    const res = await fetch(`${backendUrl()}/api/auth/session`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const body = (await res.json()) as {
      authenticated?: boolean;
      user?: SessionUser;
    };
    if (!body.authenticated || !body.user) return null;
    return body.user;
  } catch {
    return null;
  }
}

export async function loginAkun(
  username: string,
  password: string,
  clientIp: string,
): Promise<{ ok: true; user: SessionUser } | { ok: false; error: string }> {
  let res: Response;
  try {
    res = await fetch(`${backendUrl()}/api/auth/login`, {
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
    user?: SessionUser;
    error?: string;
  };

  if (!res.ok || !body.token || !body.user) {
    return { ok: false, error: body.error || "Username atau password salah." };
  }

  const jar = await cookies();
  const maxAge = body.maxAgeDetik ?? DURASI_DETIK_DEFAULT;
  const opts = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: await isSecureCookie(),
    path: "/",
    maxAge,
  };

  jar.set(SESSION_COOKIE, body.token, opts);
  if (body.user.role === "admin") {
    jar.set(ADMIN_COOKIE, body.token, opts);
  } else {
    jar.delete(ADMIN_COOKIE);
  }

  return { ok: true, user: body.user };
}

export async function daftarAkun(input: {
  email: string;
  nama: string;
  username: string;
  telepon: string;
  alamat: string;
  password: string;
}): Promise<{ ok: true; user: SessionUser } | { ok: false; error: string } | { ok: false; message: string }> {
  let res: Response;
  try {
    res = await fetch(`${backendUrl()}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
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
    user?: SessionUser;
    error?: string;
    message?: string;
  };

  if (res.status === 202 && body.message) return { ok: false, message: body.message };
  if (!res.ok || !body.token || !body.user) {
    return { ok: false, error: body.error || "Gagal mendaftarkan akun." };
  }

  const jar = await cookies();
  jar.set(SESSION_COOKIE, body.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: await isSecureCookie(),
    path: "/",
    maxAge: body.maxAgeDetik ?? DURASI_DETIK_DEFAULT,
  });
  jar.delete(ADMIN_COOKIE);

  return { ok: true, user: body.user };
}

export async function logoutAkun() {
  const token = await ambilTokenSesi();
  if (token) {
    await fetch(`${backendUrl()}/api/auth/logout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }).catch(() => {});
  }
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  jar.delete(ADMIN_COOKIE);
}
