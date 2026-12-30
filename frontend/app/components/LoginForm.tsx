"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useState } from "react";
import { login as loginUmum } from "@/app/actions/auth";
import { login as loginAdmin } from "@/app/admin/actions";

export default function LoginForm({
  next,
  pesanInfo,
  modeAdmin = false,
}: {
  next?: string | null;
  pesanInfo?: string;
  modeAdmin?: boolean;
}) {
  const [state, aksi, pending] = useActionState(modeAdmin ? loginAdmin : loginUmum, null);
  const [tampilPassword, setTampilPassword] = useState(false);

  const daftarHref = next ? `/daftar?next=${encodeURIComponent(next)}` : "/daftar";

  return (
  <div className="relative flex min-h-screen items-start justify-center overflow-hidden bg-leaf-900 px-4 pt-56 pb-10 lg:items-center lg:justify-end lg:px-[8%] lg:py-12">

    {/* Background foto Reog Ponorogo */}
    <div className="absolute top-0 left-0 h-80 w-full lg:h-full lg:w-[72%]">
      <Image
        src="/background-login.jpg"
        alt=""
        fill
        preload
        sizes="(min-width: 1024px) 72vw, 100vw"
        className="object-cover object-center"
      />

      {/* Gradasi untuk tampilan laptop */}
      <div
        className="absolute inset-0 hidden lg:block"
        style={{
          background:
            "linear-gradient(90deg, rgba(13,50,26,0.12) 0%, rgba(13,50,26,0.20) 45%, rgba(13,50,26,0.65) 75%, #0D321A 100%)",
        }}
      />

      {/* Gradasi untuk tampilan HP */}
      <div
        className="absolute inset-0 lg:hidden"
        style={{
          background:
            "linear-gradient(180deg, rgba(13,50,26,0.10) 0%, rgba(13,50,26,0.20) 50%, #0D321A 100%)",
        }}
      />
    </div>

    {/* Card login */}
    <div className="relative z-10 w-full max-w-sm rounded-3xl border border-white/40 bg-white/95 p-7 shadow-2xl backdrop-blur-xl sm:p-8">
      <div className="mb-6 text-center">
          <Image
            src="/logo.png"
            alt="Logo UD Karya Hidup"
            width={64}
            height={64}
            className="mx-auto h-20 w-20 rounded-full bg-white p-1 shadow-lg ring-2 ring-gold-400/60"
          />
          <h1 className="mt-3 text-2xl font-bold text-leaf-800">
            {modeAdmin ? "Login Admin" : "Masuk Akun"}
          </h1>
          <p className="text-sm text-gray-500">
            {modeAdmin ? "Panel Pengelola UD Karya Hidup" : "UD Karya Hidup — Pembeli & Admin"}
          </p>
        </div>

        {pesanInfo && (
          <p className="mb-4 rounded-xl bg-amber-50 px-3.5 py-2.5 text-center text-sm font-medium text-amber-800 ring-1 ring-amber-200">
            {pesanInfo}
          </p>
        )}

        <form action={aksi} className="space-y-4">
          {next && <input type="hidden" name="next" value={next} />}

          <div>
            <label htmlFor="username" className="mb-1.5 block text-sm font-semibold text-gray-700">
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              required
              autoFocus
              autoComplete="username"
              placeholder={modeAdmin ? "admin" : "Masukkan username"}
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-leaf-600 focus:ring-2 focus:ring-leaf-200"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-gray-700">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={tampilPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full rounded-xl border border-gray-300 py-3 pl-4 pr-12 outline-none transition focus:border-leaf-600 focus:ring-2 focus:ring-leaf-200"
              />
              <button
                type="button"
                onClick={() => setTampilPassword((v) => !v)}
                aria-label={tampilPassword ? "Sembunyikan password" : "Lihat password"}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-leaf-700"
              >
                {tampilPassword ? (
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.8 21.8 0 0 1 5.06-6.94M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-3.17 4.5M1 1l22 22" />
                    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {state?.error && (
            <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-xl bg-linear-to-r from-leaf-700 to-leaf-800 py-3.5 font-semibold text-white shadow-lg shadow-leaf-900/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.98] disabled:opacity-60"
          >
            {pending ? "Memproses…" : "Masuk"}
          </button>
        </form>

        {!modeAdmin && (
          <p className="mt-5 text-center text-sm text-gray-600">
            Belum punya akun?{" "}
            <Link href={daftarHref} className="font-semibold text-leaf-700 hover:underline">
              Daftar di sini
            </Link>
          </p>
        )}

        <Link href="/" className="mt-4 block text-center text-sm text-gray-500 hover:text-leaf-700">
          ← Kembali ke website
        </Link>
      </div>
    </div>
  );
}
