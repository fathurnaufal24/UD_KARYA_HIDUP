"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";
import { login } from "../actions";

export default function Login() {
  const [state, aksi, pending] = useActionState(login, null);

  return (
    <div className="flex min-h-screen items-center justify-center bg-leaf-900 px-4">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-xl">
        <div className="mb-6 text-center">
          <Image src="/logo.png" alt="Logo UD Karya Hidup" width={64} height={64} className="mx-auto h-16 w-16 rounded-full" />
          <h1 className="mt-3 text-2xl font-bold text-leaf-800">Panel Admin</h1>
          <p className="text-sm text-gray-500">UD Karya Hidup</p>
        </div>
        <form action={aksi} className="space-y-4">
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-gray-700">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoFocus
              autoComplete="current-password"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-leaf-600 focus:ring-2 focus:ring-leaf-200"
            />
          </div>
          {state?.error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
          <button disabled={pending} className="w-full rounded-full bg-leaf-700 py-3 font-semibold text-white transition hover:bg-leaf-800 disabled:opacity-60">
            {pending ? "Masuk…" : "Masuk"}
          </button>
        </form>
        <Link href="/" className="mt-5 block text-center text-sm text-gray-500 hover:text-leaf-700">← Kembali ke website</Link>
      </div>
    </div>
  );
}
