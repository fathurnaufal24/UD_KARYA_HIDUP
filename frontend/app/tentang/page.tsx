import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Reveal from "../components/Reveal";
import { site } from "@/lib/site";
import { ambilGaleri } from "@/lib/galeri";
import Galeri from "./Galeri";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description: `Profil ${site.nama}, pabrik beras di Ponorogo yang melayani grosir dan eceran sejak 2010.`,
};

const nilai = [
  { judul: "Mutu Terjaga", desc: "Beras dipilih dari petani lokal dan digiling bersih agar layak di meja makan keluarga." },
  { judul: "Harga Jelas", desc: "Daftar harga per ukuran tersedia terbuka, tanpa tebak-tebakan." },
  { judul: "Manfaat Penuh", desc: "Katul dan merang hasil penggilingan dimanfaatkan untuk pakan, pupuk, dan media tanam." },
];

export default async function Tentang() {
  const { daftar } = await ambilGaleri();
  return (
    <div>
      <header className="bg-leaf-800 px-4 py-16 text-center text-white">
        <h1 className="text-4xl font-bold md:text-5xl">Tentang Kami</h1>
        <p className="mx-auto mt-4 max-w-2xl text-leaf-100">Pabrik beras dari Ponorogo untuk keluarga Indonesia.</p>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2">
        <Reveal>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-lg ring-1 ring-leaf-100">
            <Image src="/hero.jpeg" alt="Lingkungan pabrik UD Karya Hidup" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="text-sm font-semibold uppercase tracking-widest text-gold-600">Profil</p>
          <h2 className="mt-2 text-3xl font-bold text-leaf-800">{site.nama}</h2>
          <p className="mt-4 leading-relaxed text-gray-600">
            {site.nama} adalah usaha penggilingan padi dan penjualan beras yang berdiri sejak 2010 di Jambon, Ponorogo, Jawa Timur.
            Kami melayani pembelian grosir maupun eceran, serta menyediakan produk sampingan berupa katul dan merang.
          </p>
          <p className="mt-3 leading-relaxed text-gray-600">
            Kami percaya beras yang baik berawal dari padi yang baik, karena itu kami bekerja dekat dengan petani sekitar.
          </p>
          <Link href="/kontak" className="mt-6 inline-block rounded-full bg-leaf-700 px-7 py-3 font-semibold text-white transition hover:bg-leaf-800">
            Kunjungi Pabrik Kami
          </Link>
        </Reveal>
      </section>

      <div className="bg-white">
        <Galeri daftar={daftar} />
      </div>

      <section className="bg-leaf-50 px-4 py-16">
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-3">
          {nilai.map((n, i) => (
            <Reveal key={n.judul} delay={i * 0.1}>
              <div className="h-full rounded-2xl bg-white p-7 shadow-sm ring-1 ring-leaf-100">
                <h3 className="text-xl font-bold text-leaf-800">{n.judul}</h3>
                <p className="mt-2 leading-relaxed text-gray-600">{n.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
