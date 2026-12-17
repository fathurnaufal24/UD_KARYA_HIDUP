import Link from "next/link";
import FormProduk from "../FormProduk";

export default function TambahProdukPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link href="/admin/produk" className="text-sm font-medium text-leaf-700 hover:underline">
          ← Kembali ke daftar produk
        </Link>
        <h1 className="mt-2 text-3xl font-bold text-leaf-800">Tambah Produk Baru</h1>
        <p className="mt-1 text-gray-600">
          Masukkan nama, foto, deskripsi, serta daftar ukuran dan harga produk.
        </p>
      </div>
      <FormProduk />
    </div>
  );
}
