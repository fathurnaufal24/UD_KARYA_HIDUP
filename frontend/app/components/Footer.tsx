import Link from "next/link";
import Image from "next/image";
import { navLinks, site, waLink } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="bg-leaf-900 text-leaf-100">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <Image src="/logo.png" alt="" width={48} height={48} className="h-12 w-12 rounded-full bg-white" />
            <span className="font-serif text-xl font-bold text-white">{site.nama}</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-leaf-200">{site.deskripsi}</p>
        </div>

        <div>
          <h3 className="font-sans text-sm font-semibold uppercase tracking-widest text-gold-400">Menu</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-white">{l.label}</Link>
              </li>
            ))}
            <li>
              <Link href="/login" className="text-gold-400 hover:text-white">Masuk / Daftar</Link>
            </li>
            <li>
              <Link href="/admin/login" className="text-leaf-200 hover:text-white">Panel Admin</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-sm font-semibold uppercase tracking-widest text-gold-400">Hubungi Kami</h3>
          <ul className="mt-4 space-y-2 text-sm text-leaf-200">
            <li>{site.alamat}</li>
            <li>{site.jam}</li>
            <li>
              <a href={waLink("Halo UD Karya Hidup, saya mau tanya soal beras.")} target="_blank" rel="noopener noreferrer" className="font-semibold text-white hover:underline">
                WhatsApp {site.telepon}
              </a>
            </li>
          </ul>
          <div className="mt-4 flex gap-3 text-sm">
            <a href={site.shopee} target="_blank" rel="noopener noreferrer" className="rounded-full border border-leaf-700 px-4 py-1.5 hover:bg-leaf-800">Shopee</a>
            <a href={site.tokopedia} target="_blank" rel="noopener noreferrer" className="rounded-full border border-leaf-700 px-4 py-1.5 hover:bg-leaf-800">Tokopedia</a>
          </div>
        </div>
      </div>
      <div className="border-t border-leaf-800 py-5 text-center text-xs text-leaf-200">
        © {new Date().getFullYear()} {site.nama}. Hak cipta dilindungi.
      </div>
    </footer>
  );
}
