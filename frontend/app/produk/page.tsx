import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import Reveal from "../components/Reveal";
import TombolMarketplace from "../components/TombolMarketplace";
import { rupiah } from "@/lib/site";
import { ambilSemuaProduk, isGambarEksternalAtauUpload } from "@/lib/produk";

export const metadata: Metadata = {
  title: "Produk & Harga",
  description: "Daftar harga beras, katul, dan merang UD Karya Hidup Ponorogo untuk grosir dan eceran.",
};

export const dynamic = "force-dynamic";

export default async function Produk() {
  const produkList = await ambilSemuaProduk();

  return (
    <div>
      <header className="bg-leaf-800 px-4 py-16 text-center text-white">
        <h1 className="text-4xl font-bold md:text-5xl">Produk Kami</h1>
        <p className="mx-auto mt-4 max-w-2xl text-leaf-100">
          Beras berkualitas MEDIUM serta produk sampingan penggilingan padi berupa katul dan merang.
        </p>
        <div className="mt-8"><TombolMarketplace /></div>
      </header>

      <div className="mx-auto max-w-6xl space-y-16 px-4 py-16">
        {!produkList.length && (
          <p className="text-center text-gray-600">
            Katalog belum tersedia. Silakan hubungi kami lewat WhatsApp untuk cek harga dan stok.
          </p>
        )}
        {produkList.map((kat) => (
          <section key={kat.id} id={kat.id} className="scroll-mt-24">
            <Reveal>
              <h2 className="mb-6 border-l-4 border-gold-500 pl-4 text-2xl font-bold text-leaf-800 md:text-3xl">{kat.nama}</h2>
            </Reveal>
            <Reveal className="grid overflow-hidden rounded-3xl bg-white shadow-md ring-1 ring-leaf-100 md:grid-cols-5">
              <div className="md:col-span-2">
                <div className="relative h-64 md:h-full md:min-h-80">
                  <Image
                    src={kat.gambar}
                    alt={kat.nama}
                    fill
                    unoptimized={isGambarEksternalAtauUpload(kat.gambar)}
                    sizes="(min-width: 768px) 40vw, 100vw"
                    className="object-cover"
                  />
                </div>
              </div>
              <div className="p-6 md:col-span-3 md:p-8">
                <p className="text-gray-600">{kat.deskripsi}</p>
                <h3 className="mt-6 text-sm font-semibold uppercase tracking-widest text-gold-600">Ukuran & Harga</h3>
                <ul className="mt-3 divide-y divide-leaf-100">
                  {kat.varian.map((v, idx) => (
                    <li key={`${v.ukuran}-${idx}`} className="flex items-center justify-between py-3">
                      <span className="font-medium text-gray-700">{v.ukuran}</span>
                      <span className="font-bold text-leaf-700">{rupiah(v.harga)}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/pesan?produk=${encodeURIComponent(kat.id)}`}
                  className="mt-6 block rounded-full bg-leaf-700 py-3 text-center font-semibold text-white transition hover:bg-leaf-800"
                >
                  Pesan {kat.nama}
                </Link>
              </div>
            </Reveal>
          </section>
        ))}
        <p className="text-center text-sm text-gray-500">
          Harga dapat berubah sewaktu-waktu. Hubungi kami via WhatsApp untuk konfirmasi harga terbaru & harga grosir.
        </p>
      </div>
    </div>
  );
}
