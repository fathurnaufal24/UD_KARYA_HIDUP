"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menu = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/produk", label: "Produk" },
  { href: "/admin/galeri", label: "Galeri" },
  { href: "/admin/transaksi", label: "Riwayat" },
  { href: "/admin/transaksi/baru", label: "+ Catat Penjualan" },
];

export default function AdminNav() {
  const path = usePathname() ?? "";
  const aktif = (href: string) => {
    if (href === "/admin" || href === "/admin/transaksi/baru") return path === href;
    if (href === "/admin/transaksi") return path.startsWith(href) && path !== "/admin/transaksi/baru";
    return path.startsWith(href);
  };
  return (
    <nav className="-mx-1 flex gap-1 overflow-x-auto">
      {menu.map((m) => (
        <Link
          key={m.href}
          href={m.href}
          aria-current={aktif(m.href) ? "page" : undefined}
          className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
            aktif(m.href) ? "bg-leaf-700 text-white" : "text-gray-600 hover:bg-leaf-50 hover:text-leaf-800"
          }`}
        >
          {m.label}
        </Link>
      ))}
    </nav>
  );
}
