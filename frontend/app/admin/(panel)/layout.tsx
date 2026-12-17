import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { wajibSesi } from "@/lib/admin/api";
import { logout } from "../actions";
import AdminNav from "./AdminNav";

export const metadata: Metadata = { title: "Panel Admin", robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { username } = await wajibSesi();
  return (
    <div className="min-h-screen bg-leaf-50/40">
      <header className="no-print sticky top-0 z-40 border-b border-leaf-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2.5">
          <Link href="/admin" className="flex items-center gap-2.5">
            <Image src="/logo.png" alt="" width={36} height={36} className="h-9 w-9 rounded-full" />
            <span className="leading-tight">
              <span className="block font-serif text-base font-bold text-leaf-800">Panel Admin</span>
              <span className="block text-[11px] font-medium uppercase tracking-widest text-gold-600">UD Karya Hidup</span>
            </span>
          </Link>
          <div className="order-3 w-full md:order-none md:w-auto"><AdminNav /></div>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden rounded-full bg-leaf-50 px-3 py-1 text-xs font-semibold text-leaf-800 ring-1 ring-leaf-200 sm:inline-block">
              @{username}
            </span>
            <Link href="/" target="_blank" className="text-gray-500 hover:text-leaf-700">Lihat website ↗</Link>
            <form action={logout}>
              <button className="rounded-full border border-gray-300 px-4 py-1.5 font-medium text-gray-700 transition hover:bg-gray-100">Keluar</button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
