"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useState } from "react";
import { daftar } from "@/app/actions/auth";

const field =
  "w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-leaf-600 focus:ring-2 focus:ring-leaf-200";
const label = "mb-1 block text-xs font-semibold text-gray-700";

export default function DaftarForm({ next }: { next?: string | null }) {
  const [state, aksi, pending] = useActionState(daftar, null);
  const [tampilPassword, setTampilPassword] = useState(false);

  const loginHref = next ? `/login?next=${encodeURIComponent(next)}` : "/login";

  return (
    <div className="flex min-h-screen items-center justify-center bg-leaf-900 px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <Image
            src="/logo.png"
            alt="Logo UD Karya Hidup"
            width={56}
            height={56}
            className="mx-auto h-14 w-14 rounded-full"
          />
          <h1 className="mt-3 text-2xl font-bold text-leaf-800">Daftar Akun Pembeli</h1>
          <p className="text-sm text-gray-500">Buat akun agar pemesanan lebih cepat & mudah</p>
        </div>

        <form action={aksi} className="space-y-3.5">
          {next && <input type="hidden" name="next" value={next} />}

          <div>
            <label htmlFor="nama" className={label}>Nama Lengkap</label>
            <input id="nama" name="nama" type="text" required autoComplete="name" placeholder="mis. Budi Santoso" className={field} />
          </div>

          {process.env.NEXT_PUBLIC_SUPABASE_AUTH === "true" && (
            <div>
              <label htmlFor="email" className={label}>Email</label>
              <input id="email" name="email" type="email" required autoComplete="email" className={field} />
            </div>
          )}

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="username" className={label}>Username</label>
              <input id="username" name="username" type="text" required autoComplete="username" placeholder="budi123" className={field} />
            </div>
            <div>
              <label htmlFor="telepon" className={label}>No. HP / WhatsApp</label>
              <input id="telepon" name="telepon" type="tel" required autoComplete="tel" inputMode="tel" placeholder="08xx-xxxx-xxxx" className={field} />
            </div>
          </div>

          <div>
            <label htmlFor="alamat" className={label}>Alamat Pengiriman</label>
            <textarea id="alamat" name="alamat" required rows={2} autoComplete="street-address" placeholder="Alamat lengkap untuk pengiriman" className={field} />
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="password" className={label}>Password</label>
              <input
                id="password"
                name="password"
                type={tampilPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="Min. 6 karakter"
                className={field}
              />
            </div>
            <div>
              <label htmlFor="konfirmasi" className={label}>Ulangi Password</label>
              <input
                id="konfirmasi"
                name="konfirmasi"
                type={tampilPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="Ulangi password"
                className={field}
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-gray-600">
            <input
              type="checkbox"
              checked={tampilPassword}
              onChange={(e) => setTampilPassword(e.target.checked)}
              className="rounded border-gray-300 text-leaf-700"
            />
            Tampilkan password
          </label>

          {state?.message && (
            <p role="status" className="rounded-xl bg-leaf-50 px-3.5 py-2.5 text-sm text-leaf-800">
              {state.message}
            </p>
          )}
          {state?.error && (
            <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-full bg-leaf-700 py-3 font-semibold text-white transition hover:bg-leaf-800 disabled:opacity-60"
          >
            {pending ? "Mendaftarkan…" : "Daftar & Masuk"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-gray-600">
          Sudah punya akun?{" "}
          <Link href={loginHref} className="font-semibold text-leaf-700 hover:underline">
            Masuk di sini
          </Link>
        </p>

        <Link href="/" className="mt-3 block text-center text-sm text-gray-500 hover:text-leaf-700">
          ← Kembali ke website
        </Link>
      </div>
    </div>
  );
}
