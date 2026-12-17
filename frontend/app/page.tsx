import Link from "next/link";
import Image from "next/image";
import Reveal from "./components/Reveal";
import { rupiah } from "@/lib/site";
import { ambilSemuaProduk, isGambarEksternalAtauUpload } from "@/lib/produk";

export const dynamic = "force-dynamic";

const keunggulan = [
  {
    judul: "Beras Berkualitas",
    desc: "Beras pilihan dari petani lokal terbaik di Ponorogo, digiling bersih dan terjaga mutunya.",
    icon: <path d="M12 3c-3 4-5 7-5 10a5 5 0 0010 0c0-3-2-6-5-10zM12 21v-8" />,
  },
  {
    judul: "Produk Sampingan",
    desc: "Tersedia katul dan merang untuk pakan ternak, pupuk, media tanam, dan bahan bakar.",
    icon: <path d="M4 20c0-9 6-15 16-16 0 10-6 16-16 16zM4 20l9-9" />,
  },
  {
    judul: "Pengiriman Cepat",
    desc: "Melayani pengiriman grosir maupun eceran ke berbagai area dengan harga yang jelas.",
    icon: <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7zM7 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM17 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />,
  },
];

const langkah = [
  { no: "1", judul: "Pilih produk", desc: "Lihat katalog beras, katul, dan merang beserta harganya." },
  { no: "2", judul: "Isi form pemesanan", desc: "Cukup isi nama, produk, jumlah, dan alamat pengiriman." },
  { no: "3", judul: "Konfirmasi via WhatsApp", desc: "Pesanan terkirim otomatis ke WhatsApp kami untuk diproses." },
];

export default async function Home() {
  const produkList = await ambilSemuaProduk();
  return (
    <main>
      {/* HERO */}
      <section className="relative isolate flex min-h-[88vh] items-center overflow-hidden">
        <Image src="/hero.jpeg" alt="Persawahan dan area pabrik UD Karya Hidup di Ponorogo" fill priority sizes="100vw" className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-leaf-900/90 via-leaf-900/70 to-leaf-900/20" />

        <div className="mx-auto w-full max-w-6xl px-4 py-24">
          <Reveal className="max-w-2xl">
            <span className="inline-block rounded-full border border-gold-400/60 bg-gold-400/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-gold-400">
              Pabrik Beras • Ponorogo, Jawa Timur
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-[1.1] text-white md:text-6xl">
              Beras Berkualitas Medium dari Hati Ponorogo
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-leaf-100">
              Melayani grosir dan eceran sejak 2009. Beras bersih, katul, dan merang langsung dari pabrik kami dengan harga terbaik.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/produk" className="rounded-full bg-gold-500 px-8 py-3.5 text-center font-semibold text-leaf-900 shadow-lg transition hover:bg-gold-400">
                Lihat Produk
              </Link>
              <Link href="/pesan" className="rounded-full border border-white/70 px-8 py-3.5 text-center font-semibold text-white transition hover:bg-white hover:text-leaf-800">
                Pesan Sekarang
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* STATS */}
      <section className="border-b border-leaf-100 bg-white">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 text-center md:grid-cols-4">
          {[
            ["2009", "Berdiri sejak"],
            ["3", "Kategori produk"],
            ["Grosir & Eceran", "Melayani semua kebutuhan"],
            ["Setiap Hari", "07.00–16.30 WIB"],
          ].map(([a, b]) => (
            <div key={b}>
              <dt className="font-serif text-2xl font-bold text-leaf-700">{a}</dt>
              <dd className="mt-1 text-sm text-gray-500">{b}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* KEUNGGULAN */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-gold-600">Keunggulan</p>
            <h2 className="mt-2 text-3xl font-bold text-leaf-800 md:text-4xl">Kenapa Pilih Kami?</h2>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {keunggulan.map((k, i) => (
              <Reveal key={k.judul} delay={i * 0.1}>
                <div className="h-full rounded-2xl border border-leaf-100 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-leaf-100 text-leaf-700">
                    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{k.icon}</svg>
                  </div>
                  <h3 className="mt-5 text-xl font-bold text-leaf-800">{k.judul}</h3>
                  <p className="mt-2 leading-relaxed text-gray-600">{k.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUK */}
      <section className="bg-leaf-50 px-4 py-20">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-gold-600">Produk</p>
            <h2 className="mt-2 text-3xl font-bold text-leaf-800 md:text-4xl">Pilihan Produk Kami</h2>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {produkList.map((k, i) => (
              <Reveal key={k.id} delay={i * 0.1}>
                <Link href="/produk" className="group block overflow-hidden rounded-2xl bg-white shadow-sm transition hover:shadow-xl">
                  <div className="relative h-56 overflow-hidden">
                    <Image
                      src={k.gambar}
                      alt={k.nama}
                      fill
                      unoptimized={isGambarEksternalAtauUpload(k.gambar)}
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-leaf-800">{k.nama}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-gray-600">{k.deskripsi}</p>
                    <p className="mt-4 text-sm font-semibold text-leaf-700">
                      Mulai {rupiah(k.varian.length ? Math.min(...k.varian.map((v) => v.harga)) : 0)} →
                    </p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* VIDEO */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-4xl">
          <Reveal className="text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-gold-600">Di Balik Pabrik</p>
            <h2 className="mt-2 text-3xl font-bold text-leaf-800 md:text-4xl">Sekilas UD Karya Hidup</h2>
            <p className="mt-3 text-gray-600">Lihat langsung suasana dan proses produksi beras kami.</p>
          </Reveal>
          <Reveal delay={0.1} className="mt-10 overflow-hidden rounded-3xl bg-black shadow-2xl ring-1 ring-leaf-100">
            <video className="aspect-video w-full" controls playsInline preload="none" poster="/hero.jpeg">
              <source src="/video_suasana_pabrik.mp4" type="video/mp4" />
              Browser Anda tidak mendukung pemutaran video.
            </video>
          </Reveal>
        </div>
      </section>

      {/* CARA PESAN */}
      <section className="bg-leaf-50 px-4 py-20">
        <div className="mx-auto max-w-5xl">
          <Reveal className="text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-gold-600">Mudah</p>
            <h2 className="mt-2 text-3xl font-bold text-leaf-800 md:text-4xl">Cara Memesan</h2>
          </Reveal>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {langkah.map((l, i) => (
              <Reveal key={l.no} delay={i * 0.1} className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-leaf-700 font-serif text-2xl font-bold text-white ring-4 ring-gold-400/40">{l.no}</div>
                <h3 className="mt-4 text-lg font-bold text-leaf-800">{l.judul}</h3>
                <p className="mt-1 text-sm leading-relaxed text-gray-600">{l.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-leaf-800 px-4 py-20 text-white">
        <Reveal className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold md:text-4xl">Siap Pesan Beras Berkualitas?</h2>
          <p className="mt-3 text-leaf-100">Hubungi kami sekarang untuk pemesanan grosir maupun eceran.</p>
          <Link href="/pesan" className="mt-8 inline-block rounded-full bg-gold-500 px-10 py-4 font-bold text-leaf-900 shadow-lg transition hover:bg-gold-400">
            Pesan Sekarang →
          </Link>
        </Reveal>
      </section>
    </main>
  );
}
