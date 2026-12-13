import Link from "next/link";
import { semuaTransaksi } from "@/lib/admin/store";
import {
  fmtBulan, fmtKg, fmtTanggal, kanalList, labelKanal, labelProduk, produkList, ringkas, totalKg, totalRupiah,
} from "@/lib/admin/data";
import { rupiah } from "@/lib/site";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ bulan?: string }> }) {
  const { bulan } = await searchParams;
  const semua = await semuaTransaksi();

  const bulanIni = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" }).slice(0, 7);
  const daftarBulan = [...new Set([bulanIni, ...semua.map((t) => t.tanggal.slice(0, 7))])].sort().reverse();
  const pilih = bulan === "semua" ? "semua" : bulan && daftarBulan.includes(bulan) ? bulan : bulanIni;

  const data = pilih === "semua" ? semua : semua.filter((t) => t.tanggal.startsWith(pilih));
  const r = ringkas(data);
  const maks = Math.max(1, ...kanalList.map((k) => r.perKanal[k.id].kg));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-leaf-800">Rekap Penjualan</h1>
          <p className="text-gray-600">{pilih === "semua" ? "Seluruh waktu" : fmtBulan(pilih)}</p>
        </div>
        <div className="flex flex-wrap gap-1.5" aria-label="Pilih periode">
          {[...daftarBulan, "semua"].map((b) => (
            <Link
              key={b}
              href={b === bulanIni ? "/admin" : `/admin?bulan=${b}`}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                b === pilih ? "bg-leaf-700 text-white" : "bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-leaf-50"
              }`}
            >
              {b === "semua" ? "Semua" : fmtBulan(b)}
            </Link>
          ))}
        </div>
      </div>

      <section className="grid gap-4 rounded-3xl bg-leaf-800 p-6 text-white sm:grid-cols-3 md:p-8">
        <Angka label="Total terjual" nilai={fmtKg(r.kg)} />
        <Angka label="Total pendapatan" nilai={rupiah(r.rupiah)} />
        <Angka label="Jumlah nota" nilai={String(r.nota)} />
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold text-leaf-800">Per Kanal Penjualan</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {kanalList.map((k) => {
            const x = r.perKanal[k.id];
            return (
              <div key={k.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-leaf-100">
                <div className="flex items-center justify-between">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${k.chip}`}>{k.label}</span>
                  <span className="text-xs text-gray-500">{x.nota} nota</span>
                </div>
                <p className="mt-3 font-serif text-3xl font-bold text-gray-900">{fmtKg(x.kg)}</p>
                <p className="text-sm font-semibold text-leaf-700">{rupiah(x.rupiah)}</p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100" role="img" aria-label={`${k.label}: ${fmtKg(x.kg)}`}>
                  <div className={`h-full rounded-full ${k.bar}`} style={{ width: `${(x.kg / maks) * 100}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold text-leaf-800">Per Produk (kg)</h2>
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-leaf-100">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-leaf-50 text-left text-gray-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Produk</th>
                {kanalList.map((k) => <th key={k.id} className="px-4 py-3 text-right font-semibold">{k.label}</th>)}
                <th className="px-4 py-3 text-right font-semibold">Total</th>
                <th className="px-4 py-3 text-right font-semibold">Pendapatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {produkList.map((p) => {
                const x = r.perProduk[p.id];
                return (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium">{p.label}</td>
                    {kanalList.map((k) => <td key={k.id} className="px-4 py-3 text-right tabular-nums">{fmtKg(x[k.id])}</td>)}
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">{fmtKg(x.total)}</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums text-leaf-700">{rupiah(x.rupiah)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-bold text-leaf-800">Transaksi Terbaru</h2>
          <Link href="/admin/transaksi" className="text-sm font-medium text-leaf-700 hover:underline">Lihat semua →</Link>
        </div>
        {data.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center text-gray-500 ring-1 ring-leaf-100">
            Belum ada transaksi di periode ini.{" "}
            <Link href="/admin/transaksi/baru" className="font-semibold text-leaf-700 underline">Catat penjualan pertama</Link>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-leaf-100">
            {data.slice(0, 6).map((t) => (
              <li key={t.id}>
                <Link href={`/admin/transaksi/${t.id}`} className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-leaf-50/60">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{t.pembeli || "Tanpa nama"} · {labelProduk(t.produk)}</p>
                    <p className="text-xs text-gray-500">{fmtTanggal(t.tanggal)} · {labelKanal(t.kanal)} · {t.nomor}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-semibold tabular-nums">{fmtKg(totalKg(t.berat))}</p>
                    <p className="text-xs tabular-nums text-leaf-700">{rupiah(totalRupiah(t.berat, t.harga))}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Angka({ label, nilai }: { label: string; nilai: string }) {
  return (
    <div>
      <p className="text-sm text-leaf-200">{label}</p>
      <p className="mt-1 font-serif text-3xl font-bold md:text-4xl">{nilai}</p>
    </div>
  );
}
