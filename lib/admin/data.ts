// Tipe & hitung-hitungan murni (aman dipakai di server maupun client).

export type Kanal = "web" | "shopee" | "offline";
export type ProdukId = "beras" | "katul" | "merang";

export const kanalList: { id: Kanal; label: string; bar: string; chip: string }[] = [
  { id: "web", label: "Website", bar: "bg-leaf-600", chip: "bg-leaf-100 text-leaf-800" },
  { id: "shopee", label: "Shopee", bar: "bg-orange-500", chip: "bg-orange-100 text-orange-800" },
  { id: "offline", label: "Offline", bar: "bg-gold-500", chip: "bg-amber-100 text-amber-800" },
];

export const produkList: { id: ProdukId; label: string; hargaDefault: number }[] = [
  { id: "beras", label: "Beras Medium", hargaDefault: 13500 },
  { id: "katul", label: "Katul (Dedak)", hargaDefault: 6400 },
  { id: "merang", label: "Merang", hargaDefault: 0 }, // harga belum diketahui, diisi manual
];

export type Transaksi = {
  id: string;
  nomor: string; // KH-20261130-001
  tanggal: string; // YYYY-MM-DD
  kanal: Kanal;
  produk: ProdukId;
  pembeli: string;
  berat: number[]; // kg per karung, sesuai timbangan
  harga: number; // Rp per kg
  catatan: string;
  dibuat: string; // ISO
};

export const labelKanal = (k: Kanal) => kanalList.find((x) => x.id === k)!.label;
export const labelProduk = (p: ProdukId) => produkList.find((x) => x.id === p)!.label;

/** Jumlahkan kg tanpa error floating point (presisi gram). */
export function totalKg(berat: number[]) {
  return berat.reduce((s, w) => s + Math.round(w * 1000), 0) / 1000;
}

export const totalRupiah = (berat: number[], harga: number) => Math.round(totalKg(berat) * harga);

export const fmtKg = (n: number) =>
  n.toLocaleString("id-ID", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + " kg";

export const fmtTanggal = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

export const fmtBulan = (ym: string) =>
  new Date(ym + "-01T00:00:00").toLocaleDateString("id-ID", { month: "long", year: "numeric" });

/**
 * Baca input timbangan. Contoh: "48,5 50 51.2" atau "50x10" (10 karung @50 kg).
 * Pemisah antar angka: spasi / titik koma. Koma = desimal.
 */
export function parseBerat(teks: string): number[] | null {
  const hasil: number[] = [];
  for (const bagian of teks.trim().split(/[\s;]+/).filter(Boolean)) {
    const m = bagian.toLowerCase().match(/^(\d+(?:[.,]\d+)?)(?:[x×*](\d{1,3}))?$/);
    if (!m) return null;
    const w = Number(m[1].replace(",", "."));
    const n = m[2] ? Number(m[2]) : 1;
    if (!(w > 0) || w > 100000 || n < 1) return null;
    for (let i = 0; i < n; i++) hasil.push(w);
  }
  return hasil.length ? hasil : null;
}

export type Ringkasan = {
  kg: number;
  rupiah: number;
  nota: number;
  perKanal: Record<Kanal, { kg: number; rupiah: number; nota: number }>;
  perProduk: Record<ProdukId, Record<Kanal, number> & { total: number; rupiah: number }>;
};

export function ringkas(data: Transaksi[]): Ringkasan {
  const kosongKanal = () => ({ kg: 0, rupiah: 0, nota: 0 });
  const r: Ringkasan = {
    kg: 0,
    rupiah: 0,
    nota: data.length,
    perKanal: { web: kosongKanal(), shopee: kosongKanal(), offline: kosongKanal() },
    perProduk: {
      beras: { web: 0, shopee: 0, offline: 0, total: 0, rupiah: 0 },
      katul: { web: 0, shopee: 0, offline: 0, total: 0, rupiah: 0 },
      merang: { web: 0, shopee: 0, offline: 0, total: 0, rupiah: 0 },
    },
  };
  let gram = 0;
  const gramKanal: Record<Kanal, number> = { web: 0, shopee: 0, offline: 0 };
  const gramProduk: Record<string, number> = {};
  for (const t of data) {
    const g = Math.round(totalKg(t.berat) * 1000);
    const rp = totalRupiah(t.berat, t.harga);
    gram += g;
    r.rupiah += rp;
    gramKanal[t.kanal] += g;
    r.perKanal[t.kanal].rupiah += rp;
    r.perKanal[t.kanal].nota += 1;
    r.perProduk[t.produk].rupiah += rp;
    const key = `${t.produk}:${t.kanal}`;
    gramProduk[key] = (gramProduk[key] ?? 0) + g;
  }
  r.kg = gram / 1000;
  for (const k of kanalList) r.perKanal[k.id].kg = gramKanal[k.id] / 1000;
  for (const p of produkList)
    for (const k of kanalList) {
      const kg = (gramProduk[`${p.id}:${k.id}`] ?? 0) / 1000;
      r.perProduk[p.id][k.id] = kg;
      r.perProduk[p.id].total += kg;
    }
  return r;
}
