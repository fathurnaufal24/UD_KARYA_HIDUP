import Link from "next/link";
import { notFound } from "next/navigation";
import { cariProdukAdmin } from "@/lib/admin/api";
import FormProduk from "../FormProduk";

export default async function EditProdukPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const produk = await cariProdukAdmin(id);
  if (!produk) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link href="/admin/produk" className="text-sm font-medium text-leaf-700 hover:underline">
          ← Kembali ke daftar produk
        </Link>
        <h1 className="mt-2 text-3xl font-bold text-leaf-800">Edit Produk: {produk.nama}</h1>
        <p className="mt-1 text-gray-600">
          Ubah nama, deskripsi, ganti foto produk, atau sesuaikan harga tiap varian ukuran.
        </p>
      </div>
      <FormProduk produk={produk} />
    </div>
  );
}
