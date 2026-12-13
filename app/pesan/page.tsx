"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { kategoriList, rupiah, waLink } from "@/lib/site";

const pilihan = kategoriList.flatMap((k) =>
  k.varian.map((v) => ({ nilai: `${k.nama.split(" (")[0]} ${v.ukuran}`, grup: k.nama, id: k.id, harga: v.harga })),
);

const field =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-leaf-600 focus:ring-2 focus:ring-leaf-200";

function Form() {
  const params = useSearchParams();
  const awal = pilihan.find((p) => p.id === params.get("produk")) ?? pilihan[0];

  const [form, setForm] = useState({ nama: "", telepon: "", produk: awal.nilai, jumlah: "1", alamat: "", catatan: "" });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const item = pilihan.find((p) => p.nilai === form.produk)!;
  const jumlah = Math.max(1, Number(form.jumlah) || 1);
  const total = item.harga * jumlah;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pesan = [
      "Halo UD Karya Hidup, saya mau pesan:",
      `Nama: ${form.nama}`,
      `No. HP: ${form.telepon}`,
      `Produk: ${form.produk} × ${jumlah}`,
      `Perkiraan total: ${rupiah(total)}`,
      `Alamat: ${form.alamat}`,
      form.catatan && `Catatan: ${form.catatan}`,
    ].filter(Boolean).join("\n");
    window.open(waLink(pesan), "_blank", "noopener,noreferrer");
  };

  const grup = [...new Set(pilihan.map((p) => p.grup))];

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-3xl bg-white p-6 shadow-md ring-1 ring-leaf-100 md:p-8">
      <div>
        <label htmlFor="nama" className="mb-1.5 block text-sm font-semibold text-gray-700">Nama Lengkap</label>
        <input id="nama" required autoComplete="name" value={form.nama} onChange={set("nama")} className={field} />
      </div>
      <div>
        <label htmlFor="telepon" className="mb-1.5 block text-sm font-semibold text-gray-700">No. HP / WhatsApp</label>
        <input id="telepon" type="tel" required autoComplete="tel" inputMode="tel" placeholder="08xx-xxxx-xxxx" value={form.telepon} onChange={set("telepon")} className={field} />
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label htmlFor="produk" className="mb-1.5 block text-sm font-semibold text-gray-700">Produk</label>
          <select id="produk" value={form.produk} onChange={set("produk")} className={field}>
            {grup.map((g) => (
              <optgroup key={g} label={g}>
                {pilihan.filter((p) => p.grup === g).map((p) => (
                  <option key={p.nilai} value={p.nilai}>{p.nilai} — {rupiah(p.harga)}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="jumlah" className="mb-1.5 block text-sm font-semibold text-gray-700">Jumlah</label>
          <input id="jumlah" type="number" min={1} required value={form.jumlah} onChange={set("jumlah")} className={field} />
        </div>
      </div>
      <div>
        <label htmlFor="alamat" className="mb-1.5 block text-sm font-semibold text-gray-700">Alamat Pengiriman</label>
        <textarea id="alamat" required rows={3} autoComplete="street-address" value={form.alamat} onChange={set("alamat")} className={field} />
      </div>
      <div>
        <label htmlFor="catatan" className="mb-1.5 block text-sm font-semibold text-gray-700">Catatan <span className="font-normal text-gray-400">(opsional)</span></label>
        <input id="catatan" value={form.catatan} onChange={set("catatan")} className={field} />
      </div>

      <div className="flex items-center justify-between rounded-xl bg-leaf-50 px-4 py-3">
        <span className="text-sm text-gray-600">Perkiraan total</span>
        <span className="font-serif text-xl font-bold text-leaf-700">{rupiah(total)}</span>
      </div>

      <button type="submit" className="w-full rounded-full bg-[#25D366] py-3.5 font-semibold text-white transition hover:bg-[#1ebe5b]">
        Kirim Pesanan via WhatsApp
      </button>
      <p className="text-center text-xs text-gray-500">Belum termasuk ongkos kirim. Harga final dikonfirmasi oleh admin via WhatsApp.</p>
    </form>
  );
}

export default function Pesan() {
  return (
    <div className="mx-auto max-w-xl px-4 py-14">
      <h1 className="text-center text-3xl font-bold text-leaf-800 md:text-4xl">Form Pemesanan</h1>
      <p className="mb-8 mt-3 text-center text-gray-600">Isi data di bawah, pesanan akan dikirim langsung ke WhatsApp kami.</p>
      <Suspense>
        <Form />
      </Suspense>
    </div>
  );
}
