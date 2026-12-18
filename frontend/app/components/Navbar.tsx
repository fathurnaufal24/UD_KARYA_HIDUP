"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { navLinks } from "@/lib/site";

type NavUser = {
  username: string;
  nama: string;
  role: "admin" | "user";
};

export default function Navbar() {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<NavUser | null>(null);
  const [sudahCek, setSudahCek] = useState(false);

  const aktif = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  useEffect(() => {
    let aktifEfek = true;
    fetch("/api/auth/session", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((body) => {
        if (!aktifEfek) return;
        setUser(body?.authenticated && body?.user ? body.user : null);
        setSudahCek(true);
      })
      .catch(() => {
        if (!aktifEfek) return;
        setUser(null);
        setSudahCek(true);
      });
    return () => {
      aktifEfek = false;
    };
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
    setOpen(false);
    router.refresh();
  }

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

          {sudahCek && user ? (
            <div className="ml-1.5 flex items-center gap-1.5">
              {user.role === "admin" ? (
                <Link
                  href="/admin"
                  className="rounded-full border border-leaf-200 bg-leaf-50 px-3.5 py-2 text-sm font-semibold text-leaf-800 transition hover:bg-leaf-100"
                >
                  Panel Admin
                </Link>
              ) : (
                <span className="rounded-full border border-leaf-200 bg-leaf-50 px-3.5 py-2 text-sm font-semibold text-leaf-800">
                  {user.nama.split(" ")[0]}
                </span>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-gray-200 px-3.5 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
              >
                Keluar
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="ml-1.5 inline-flex items-center gap-1.5 rounded-full border border-leaf-200 px-4 py-2 text-sm font-semibold text-leaf-800 transition hover:bg-leaf-50"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              Masuk
            </Link>
          )}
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

          {sudahCek && user ? (
            <div className="mt-2 flex flex-col gap-2 border-t border-leaf-100 pt-2">
              {user.role === "admin" ? (
                <Link
                  href="/admin"
                  onClick={() => setOpen(false)}
                  className="rounded-xl bg-leaf-50 px-3 py-3 text-center font-semibold text-leaf-800 ring-1 ring-leaf-200"
                >
                  Panel Admin (@{user.username})
                </Link>
              ) : (
                <div className="rounded-xl bg-leaf-50 px-3 py-2.5 text-center text-sm font-semibold text-leaf-800">
                  Masuk sebagai {user.nama}
                </div>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl border border-gray-300 px-3 py-3 font-medium text-gray-700 hover:bg-gray-50"
              >
                Keluar
              </button>
            </div>
          ) : (
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-leaf-100 pt-2">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="rounded-xl border border-leaf-200 px-3 py-3 text-center font-semibold text-leaf-800 hover:bg-leaf-50"
              >
                Masuk
              </Link>
              <Link
                href="/daftar"
                onClick={() => setOpen(false)}
                className="rounded-xl bg-leaf-700 px-3 py-3 text-center font-semibold text-white hover:bg-leaf-800"
              >
                Daftar
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
