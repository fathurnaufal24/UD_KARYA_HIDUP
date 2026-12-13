import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { cariTransaksi } from "@/lib/admin/store";
import { fmtKg, fmtTanggal, labelKanal, labelProduk, totalKg, totalRupiah } from "@/lib/admin/data";
import { rupiah, site } from "@/lib/site";
import { hapus } from "../../../actions";
import TombolCetak from "./TombolCetak";

export default async function Nota({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await cariTransaksi(id);
  if (!t) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/transaksi" className="text-sm font-medium text-leaf-700 hover:underline">← Riwayat</Link>
        <div className="flex gap-2">
          <TombolCetak />
          <form action={hapus}>
            <input type="hidden" name="id" value={t.id} />
            <button className="rounded-full border border-red-200 px-5 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50">Hapus</button>
          </form>
        </div>
      </div>

      <article className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-leaf-100 md:p-8 print:rounded-none print:p-0 print:shadow-none print:ring-0">
        <header className="flex items-start justify-between gap-4 border-b-2 border-leaf-800 pb-4">
          <div className="flex items-center gap-3">
            <Image src="/logo.png" alt="" width={52} height={52} className="h-13 w-13 rounded-full" />
            <div>
              <p className="font-serif text-xl font-bold text-leaf-800">{site.nama}</p>
              <p className="text-xs text-gray-500">{site.alamat}</p>
              <p className="text-xs text-gray-500">Telp/WA {site.telepon}</p>
            </div>
          </div>
          <div className="text-right text-sm">
            <p className="font-bold tracking-widest text-gold-600">NOTA</p>
            <p className="font-semibold">{t.nomor}</p>
            <p className="text-gray-500">{fmtTanggal(t.tanggal)}</p>
          </div>
        </header>

        <dl className="grid grid-cols-2 gap-3 py-4 text-sm">
          <div><dt className="text-gray-500">Pembeli</dt><dd className="font-semibold">{t.pembeli || "—"}</dd></div>
          <div><dt className="text-gray-500">Kanal</dt><dd className="font-semibold">{labelKanal(t.kanal)}</dd></div>
          <div><dt className="text-gray-500">Produk</dt><dd className="font-semibold">{labelProduk(t.produk)}</dd></div>
          <div><dt className="text-gray-500">Harga per kg</dt><dd className="font-semibold">{rupiah(t.harga)}</dd></div>
        </dl>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-y border-gray-300 text-left text-gray-600">
              <th className="py-2 font-semibold">Karung</th>
              <th className="py-2 text-right font-semibold">Berat</th>
              <th className="py-2 text-right font-semibold">Harga</th>
            </tr>
          </thead>
          <tbody>
            {t.berat.map((w, i) => (
              <tr key={i} className="border-b border-gray-100">
                <td className="py-1.5">{i + 1}</td>
                <td className="py-1.5 text-right tabular-nums">{fmtKg(w)}</td>
                <td className="py-1.5 text-right tabular-nums">{rupiah(Math.round(w * t.harga))}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-semibold">
              <td className="pt-3">{t.berat.length} karung</td>
              <td className="pt-3 text-right tabular-nums">{fmtKg(totalKg(t.berat))}</td>
              <td className="pt-3" />
            </tr>
            <tr>
              <td colSpan={2} className="pt-2 text-right font-bold text-leaf-800">TOTAL</td>
              <td className="pt-2 text-right font-serif text-xl font-bold tabular-nums text-leaf-800">{rupiah(totalRupiah(t.berat, t.harga))}</td>
            </tr>
          </tfoot>
        </table>

        {t.catatan && <p className="mt-4 text-sm text-gray-600"><span className="font-semibold">Catatan:</span> {t.catatan}</p>}
        <p className="mt-8 text-center text-xs text-gray-400">Terima kasih telah berbelanja di {site.nama}</p>
      </article>
    </div>
  );
}
