export type Kanal = "web" | "shopee" | "offline";
export type ProdukId = "beras" | "katul" | "merang";

export const kanalIds: readonly Kanal[] = ["web", "shopee", "offline"];
export const produkIds: readonly ProdukId[] = ["beras", "katul", "merang"];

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
