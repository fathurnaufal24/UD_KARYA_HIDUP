import { kategoriList, type Kategori } from "./site";

export type VarianProduk = {
  ukuran: string;
  harga: number;
};

export type Produk = Kategori & {
  dibuat?: string;
  diperbarui?: string;
};

export const FOTO_BAWAAN: { label: string; url: string }[] = [
  { label: "Beras", url: "/produk/beras.jpeg" },
  { label: "Beras Medium", url: "/produk/medium.jpeg" },
  { label: "Beras Premium", url: "/produk/premium.jpeg" },
  { label: "Beras Organik", url: "/produk/organik.jpeg" },
  { label: "Bekatul / Katul", url: "/produk/katul.jpeg" },
  { label: "Merang / Sekam", url: "/produk/merang.jpeg" },
];

const backendUrl = () =>
  (process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(
    /\/+$/,
    "",
  );

export async function ambilSemuaProduk(): Promise<Produk[]> {
  // Jangan tampilkan harga bawaan ketika katalog produksi tidak bisa diakses.
  const fallback = process.env.NEXT_PUBLIC_SUPABASE_AUTH === "true" ? [] : kategoriList;
  try {
    const res = await fetch(`${backendUrl()}/api/produk`, { cache: "no-store" });
    if (!res.ok) return fallback;
    const body = (await res.json()) as { data?: Produk[] };
    return Array.isArray(body.data) ? body.data : fallback;
  } catch {
    return fallback;
  }
}

export const isGambarEksternalAtauUpload = (src: string) =>
  src.startsWith("/uploads/") || src.startsWith("http://") || src.startsWith("https://");
