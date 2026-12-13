"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { navLinks } from "@/lib/site";

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const aktif = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-50 border-b border-leaf-100 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5">
        <Link href="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <Image src="/logo.png" alt="Logo UD Karya Hidup" width={44} height={44} className="h-11 w-11 rounded-full" />
          <span className="leading-tight">
            <span className="block font-serif text-lg font-bold text-leaf-800">UD Karya Hidup</span>
            <span className="block text-[11px] font-medium uppercase tracking-widest text-gold-600">Pabrik Beras</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={aktif(l.href) ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                aktif(l.href) ? "bg-leaf-100 text-leaf-800" : "text-gray-600 hover:bg-leaf-50 hover:text-leaf-800"
              }`}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/pesan"
            className="ml-2 rounded-full bg-leaf-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-leaf-800"
          >
            Pesan Sekarang
          </Link>
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-leaf-800 hover:bg-leaf-50 md:hidden"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          aria-expanded={open}
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </nav>

      {open && (
        <div className="flex flex-col gap-1 border-t border-leaf-100 bg-white px-4 py-3 md:hidden">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`rounded-lg px-3 py-3 font-medium ${aktif(l.href) ? "bg-leaf-100 text-leaf-800" : "text-gray-700"}`}
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
