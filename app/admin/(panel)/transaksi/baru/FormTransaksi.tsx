"use client";

import { useActionState, useState } from "react";
import { simpanTransaksi } from "../../../actions";
import { fmtKg, kanalList, parseBerat, produkList, totalKg, totalRupiah, type Kanal, type ProdukId } from "@/lib/admin/data";
import { rupiah } from "@/lib/site";

const field =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-leaf-600 focus:ring-2 focus:ring-leaf-200";
const label = "mb-1.5 block text-sm font-semibold text-gray-700";

const titik = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const hariIni = () => new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD zona lokal

export default function FormTransaksi() {
  const [state, aksi, pending] = useActionState(simpanTransaksi, null);
  const [kanal, setKanal] = useState<Kanal>("offline");
  const [produk, setProduk] = useState<ProdukId>("katul");
  const [harga, setHarga] = useState(String(produkList.find((p) => p.id === "katul")!.hargaDefault));
  const [berat, setBerat] = useState<number[]>([]);
  const [input, setInput] = useState("");
  const [salahInput, setSalahInput] = useState(false);

  const kg = totalKg(berat);
  const total = totalRupiah(berat, Number(harga) || 0);

  const gantiProduk = (id: ProdukId) => {
    setProduk(id);
    const h = produkList.find((p) => p.id === id)!.hargaDefault;
    setHarga(h ? String(h) : "");
  };

  const tambah = () => {
    if (!input.trim()) return;
    const hasil = parseBerat(input);
    if (!hasil) return setSalahInput(true);
    setBerat((b) => [...b, ...hasil]);
    setInput("");
    setSalahInput(false);
  };

  return (
    <form action={aksi} className="space-y-6">
      <input type="hidden" name="berat" value={JSON.stringify(berat)} />

      <div className="grid gap-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-leaf-100 sm:grid-cols-2">
        <div>
          <label htmlFor="tanggal" className={label}>Tanggal</label>
          <input id="tanggal" name="tanggal" type="date" required defaultValue={hariIni()} className={field} />
        </div>
        <div>
          <label htmlFor="pembeli" className={label}>Nama pembeli <span className="font-normal text-gray-400">(opsional)</span></label>
          <input id="pembeli" name="pembeli" maxLength={100} className={field} />
        </div>

        <fieldset className="sm:col-span-2">
          <legend className={label}>Dijual lewat</legend>
          <div className="grid grid-cols-3 gap-2">
            {kanalList.map((k) => (
              <label key={k.id} className={`cursor-pointer rounded-xl border px-3 py-3 text-center text-sm font-semibold transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-leaf-200 ${kanal === k.id ? "border-leaf-600 bg-leaf-50 text-leaf-800" : "border-gray-300 text-gray-600 hover:bg-gray-50"}`}>
                <input type="radio" name="kanal" value={k.id} checked={kanal === k.id} onChange={() => setKanal(k.id)} className="sr-only" />
                {k.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="produk" className={label}>Produk</label>
          <select id="produk" name="produk" value={produk} onChange={(e) => gantiProduk(e.target.value as ProdukId)} className={field}>
            {produkList.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="harga" className={label}>Harga per kg (Rp)</label>
          <input type="hidden" name="harga" value={harga} />
          <input id="harga" type="text" required inputMode="numeric" autoComplete="off" value={titik(harga)} onChange={(e) => setHarga(e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 8))} placeholder={produk === "merang" ? "Isi harga merang, mis. 1.000" : "mis. 6.400"} className={field} />
        </div>
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-leaf-100">
        <label htmlFor="timbang" className={label}>Hasil timbangan per karung (kg)</label>
        <div className="flex gap-2">
          <input
            id="timbang"
            value={input}
            onChange={(e) => { setInput(e.target.value); setSalahInput(false); }}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); tambah(); } }}
            inputMode="decimal"
            placeholder="mis. 48,5  lalu Enter"
            aria-invalid={salahInput}
            aria-describedby="bantu-timbang"
            className={field}
          />
          <button type="button" onClick={tambah} className="shrink-0 rounded-xl bg-leaf-700 px-5 font-semibold text-white transition hover:bg-leaf-800">Tambah</button>
        </div>
        <p id="bantu-timbang" className={`mt-2 text-xs ${salahInput ? "text-red-600" : "text-gray-500"}`}>
          {salahInput
            ? "Format tidak dikenali. Contoh: 48,5 atau 50x10."
            : "Ketik satu berat lalu Enter. Bisa banyak sekaligus dipisah spasi (48,5 50 51), atau pakai 50x10 untuk 10 karung @50 kg."}
        </p>

        {berat.length > 0 && (
          <ol className="mt-4 flex flex-wrap gap-2">
            {berat.map((w, i) => (
              <li key={i} className="flex items-center gap-1.5 rounded-full bg-leaf-50 py-1 pl-3 pr-1 text-sm ring-1 ring-leaf-100">
                <span className="text-xs text-gray-400">{i + 1}.</span>
                <span className="font-semibold tabular-nums">{w.toLocaleString("id-ID")} kg</span>
                <button type="button" aria-label={`Hapus karung ${i + 1}`} onClick={() => setBerat(berat.filter((_, j) => j !== i))} className="flex h-6 w-6 items-center justify-center rounded-full text-gray-500 hover:bg-red-100 hover:text-red-700">×</button>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="rounded-3xl bg-leaf-800 p-6 text-white">
        <div className="grid gap-4 sm:grid-cols-3">
          <div><p className="text-sm text-leaf-200">Jumlah karung</p><p className="font-serif text-2xl font-bold">{berat.length}</p></div>
          <div><p className="text-sm text-leaf-200">Total berat</p><p className="font-serif text-2xl font-bold">{fmtKg(kg)}</p></div>
          <div><p className="text-sm text-leaf-200">Total bayar</p><p className="font-serif text-2xl font-bold text-gold-400">{rupiah(total)}</p></div>
        </div>
      </div>

      <div>
        <label htmlFor="catatan" className={label}>Catatan <span className="font-normal text-gray-400">(opsional)</span></label>
        <input id="catatan" name="catatan" maxLength={300} className={field} />
      </div>

      {state?.error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>}

      <button disabled={pending || berat.length === 0} className="w-full rounded-full bg-leaf-700 py-3.5 font-semibold text-white transition hover:bg-leaf-800 disabled:cursor-not-allowed disabled:opacity-50">
        {pending ? "Menyimpan…" : "Simpan & Buat Nota"}
      </button>
    </form>
  );
}
