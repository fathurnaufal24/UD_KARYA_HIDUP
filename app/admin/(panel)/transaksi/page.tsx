import Link from "next/link";
import { semuaTransaksi } from "@/lib/admin/store";
import {
  kanalList, produkList, fmtKg, fmtTanggal, labelKanal, labelProduk, totalKg, totalRupiah, ringkas,
  type Kanal, type ProdukId,
} from "@/lib/admin/data";
import { rupiah } from "@/lib/site";

type SP = { kanal?: string; produk?: string };

export default async function Riwayat({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const kanal = kanalList.find((k) => k.id === sp.kanal)?.id as Kanal | undefined;
  const produk = produkList.find((p) => p.id === sp.produk)?.id as ProdukId | undefined;

  const data = (await semuaTransaksi()).filter((t) => (!kanal || t.kanal === kanal) && (!produk || t.produk === produk));
  const r = ringkas(data);
  const href = (k?: string, p?: string) => {
    const q = new URLSearchParams();
    if (k) q.set("kanal", k);
    if (p) q.set("produk", p);
    return `/admin/transaksi${q.size ? `?${q}` : ""}`;
  };
  const chip = (aktif: boolean) =>
    `rounded-full px-3.5 py-1.5 text-sm font-medium transition ${aktif ? "bg-leaf-700 text-white" : "bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-leaf-50"}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-leaf-800">Riwayat Transaksi</h1>
          <p className="text-gray-600">{data.length} nota · {fmtKg(r.kg)} · {rupiah(r.rupiah)}</p>
        </div>
        <Link href="/admin/transaksi/baru" className="rounded-full bg-leaf-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-leaf-800">+ Catat Penjualan</Link>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Link href={href(undefined, produk)} className={chip(!kanal)}>Semua kanal</Link>
          {kanalList.map((k) => <Link key={k.id} href={href(k.id, produk)} className={chip(kanal === k.id)}>{k.label}</Link>)}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Link href={href(kanal)} className={chip(!produk)}>Semua produk</Link>
          {produkList.map((p) => <Link key={p.id} href={href(kanal, p.id)} className={chip(produk === p.id)}>{p.label}</Link>)}
        </div>
      </div>

      {data.length === 0 ? (
        <p className="rounded-2xl bg-white p-8 text-center text-gray-500 ring-1 ring-leaf-100">Belum ada transaksi.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-leaf-100">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-leaf-50 text-left text-gray-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Tanggal</th>
                <th className="px-4 py-3 font-semibold">Pembeli</th>
                <th className="px-4 py-3 font-semibold">Produk</th>
                <th className="px-4 py-3 font-semibold">Kanal</th>
                <th className="px-4 py-3 text-right font-semibold">Karung</th>
                <th className="px-4 py-3 text-right font-semibold">Berat</th>
                <th className="px-4 py-3 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.map((t) => (
                <tr key={t.id} className="hover:bg-leaf-50/50">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <Link href={`/admin/transaksi/${t.id}`} className="font-medium text-leaf-700 hover:underline">{fmtTanggal(t.tanggal)}</Link>
                    <div className="text-xs text-gray-400">{t.nomor}</div>
                  </td>
                  <td className="px-4 py-3">{t.pembeli || <span className="text-gray-400">—</span>}</td>
                  <td className="px-4 py-3">{labelProduk(t.produk)}</td>
                  <td className="px-4 py-3">{labelKanal(t.kanal)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{t.berat.length}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{fmtKg(totalKg(t.berat))}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">{rupiah(totalRupiah(t.berat, t.harga))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
