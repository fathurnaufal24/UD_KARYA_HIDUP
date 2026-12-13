import type { Metadata } from "next";
import { site, waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Kontak & Lokasi",
  description: `Alamat, jam operasional, dan kontak WhatsApp ${site.nama} di Ponorogo.`,
};

const info = [
  { judul: "Alamat", isi: site.alamat },
  { judul: "Jam Operasional", isi: site.jam },
  { judul: "Telepon / WhatsApp", isi: site.telepon },
];

export default function Kontak() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14">
      <h1 className="text-center text-3xl font-bold text-leaf-800 md:text-4xl">Kontak & Lokasi</h1>
      <p className="mb-10 mt-3 text-center text-gray-600">Kunjungi pabrik kami atau hubungi langsung via WhatsApp.</p>

      <div className="grid gap-4 md:grid-cols-3">
        {info.map((i) => (
          <div key={i.judul} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-leaf-100">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-widest text-gold-600">{i.judul}</h2>
            <p className="mt-2 font-medium text-gray-800">{i.isi}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 text-center">
        <a
          href={waLink("Halo UD Karya Hidup, saya mau tanya soal beras.")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block rounded-full bg-[#25D366] px-8 py-3.5 font-semibold text-white transition hover:bg-[#1ebe5b]"
        >
          Chat via WhatsApp
        </a>
      </div>

      <div className="mt-10 overflow-hidden rounded-3xl shadow-lg ring-1 ring-leaf-100">
        <iframe
          src={site.mapsEmbed}
          width="100%"
          height="420"
          style={{ border: 0 }}
          loading="lazy"
          title="Lokasi UD Karya Hidup"
        />
      </div>
      <div className="mt-4 text-center">
        <a href={site.maps} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-leaf-700 hover:underline">
          Buka di Google Maps ↗
        </a>
      </div>
    </div>
  );
}
