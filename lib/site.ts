export const site = {
  nama: "UD Karya Hidup",
  tagline: "Pabrik Beras Ponorogo",
  deskripsi:
    "Pabrik beras di Ponorogo, Jawa Timur. Melayani grosir dan eceran beras berkualitas, katul, dan merang dengan harga terbaik.",
  wa: "6285791221771",
  telepon: "0857-9122-1771",
  alamat: "Genting, Menang, Jambon, Kabupaten Ponorogo, Jawa Timur 63456",
  jam: "Senin–Sabtu, 08.00–17.00 WIB",
  maps: "https://maps.app.goo.gl/c9kp5J7UAujTkoU96",
  mapsEmbed: "https://www.google.com/maps?q=-7.8681268,111.3860346&z=17&output=embed",
  shopee: "https://id.shp.ee/FMkhkTjR",
  tokopedia: "https://www.tokopedia.com/udkarya-hidup/beras-berkualiatas-medium-ud-karya-hidup-3kg-5kg-10kg-15kg-1738851839453005205",
};

export function waLink(teks: string) {
  return `https://wa.me/${site.wa}?text=${encodeURIComponent(teks)}`;
}

export const navLinks = [
  { href: "/", label: "Beranda" },
  { href: "/produk", label: "Produk" },
  { href: "/tentang", label: "Tentang" },
  { href: "/pesan", label: "Pesan" },
  { href: "/kontak", label: "Kontak" },
];

export type Kategori = {
  id: string;
  nama: string;
  deskripsi: string;
  gambar: string;
  varian: { ukuran: string; harga: number }[];
};

export const kategoriList: Kategori[] = [
  {
    id: "beras",
    nama: "Beras(Medium)",
    deskripsi: "Beras kualitas Medium, satu jenis dengan berbagai pilihan ukuran karung.",
    gambar: "/produk/beras.jpeg",
    varian: [
      { ukuran: "5 kg", harga: 67500 },
      { ukuran: "10 kg", harga: 135000 },
      { ukuran: "25 kg", harga: 337500 },
      { ukuran: "50 kg", harga: 675000 },
    ],
  },
  {
    id: "katul",
    nama: "Bekatul (Dedak)",
    deskripsi: "Dedak halus hasil penggilingan padi. Cocok untuk pakan ternak dan pupuk organik.",
    gambar: "/produk/katul.jpeg",
    varian: [
      { ukuran: "10 kg", harga: 60000 },
      { ukuran: "25 kg", harga: 125000 },
      { ukuran: "50 kg", harga: 300000 },
    ],
  },
  {
    id: "merang",
    nama: "Merang (Sekam)",
    deskripsi: "Kulit padi kering. Cocok untuk media tanam, bahan bakar, dan campuran pakan.",
    gambar: "/produk/merang.jpeg",
    varian: [
      { ukuran: "Karung Besar", harga: 30000 },
      { ukuran: "Pick Up", harga: 250000 },
      { ukuran: "Truk", harga: 1000000 },
    ],
  },
];

export const rupiah = (n: number) => "Rp " + n.toLocaleString("id-ID");
