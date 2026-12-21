import "server-only";

export type Foto = {
  posisi: number;
  gambar: string;
  keterangan: string;
};

const bawaan: Foto[] = [
  { posisi: 1, gambar: "/pabrik/penggilingan.webp", keterangan: "Proses penggilingan padi" },
  { posisi: 2, gambar: "/pabrik/area-produksi.webp", keterangan: "Area produksi" },
  { posisi: 3, gambar: "/pabrik/penampungan.webp", keterangan: "Penampungan gabah" },
  { posisi: 4, gambar: "/pabrik/mesin.webp", keterangan: "Mesin penggilingan" },
  { posisi: 5, gambar: "/pabrik/pengayakan.webp", keterangan: "Pengayakan beras" },
  { posisi: 6, gambar: "/pabrik/pintu-masuk.webp", keterangan: "Pintu masuk pabrik" },
];

export async function ambilGaleri() {
  const url = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
  try {
    const res = await fetch(url.replace(/\/+$/, "") + "/api/galeri", {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error("Gagal memuat galeri");
    const { data }: { data: Foto[] } = await res.json();
    const daftar = bawaan.map((foto) => data.find((item) => item.posisi === foto.posisi) ?? foto);
    return { daftar, tersedia: true };
  } catch {
    return { daftar: bawaan, tersedia: false };
  }
}
