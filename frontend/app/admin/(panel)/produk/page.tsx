import Link from "next/link";
import { semuaProdukAdmin } from "@/lib/admin/api";
import { rupiah } from "@/lib/site";
import TombolHapusProduk from "./TombolHapusProduk";

export default async function AdminProdukPage() {
  const produkList = await semuaProdukAdmin();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-leaf-800">Kelola Produk</h1>
          <p className="text-gray-600">
            Tambah produk baru, ubah foto, atau perbarui harga produk yang tampil di website.
          </p>
        </div>
        <Link
          href="/admin/produk/baru"
          className="rounded-full bg-leaf-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-leaf-800"
        >
          + Tambah Produk
        </Link>
      </div>

      {produkList.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center text-gray-500 ring-1 ring-leaf-100">
          Belum ada produk di katalog.{" "}
          <Link href="/admin/produk/baru" className="font-semibold text-leaf-700 underline">
            Tambah produk pertama
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {produkList.map((p) => (
            <article
              key={p.id}
              className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-leaf-100"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-gray-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.gambar} alt={p.nama} className="h-full w-full object-cover" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-xl font-bold text-leaf-800">{p.nama}</h2>
                <p className="mt-1 line-clamp-2 text-sm text-gray-600">{p.deskripsi}</p>

                <ul className="mt-4 divide-y divide-gray-100 text-sm">
                  {p.varian.map((v, idx) => (
                    <li key={`${v.ukuran}-${idx}`} className="flex justify-between py-1.5">
                      <span className="text-gray-600">{v.ukuran}</span>
                      <span className="font-semibold text-leaf-700">{rupiah(v.harga)}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-gray-100 pt-4">
                  <Link
                    href={`/admin/produk/${encodeURIComponent(p.id)}`}
                    className="rounded-full bg-leaf-50 px-4 py-1.5 text-xs font-semibold text-leaf-800 ring-1 ring-leaf-200 transition hover:bg-leaf-100"
                  >
                    Edit Produk
                  </Link>
                  <TombolHapusProduk id={p.id} nama={p.nama} />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
