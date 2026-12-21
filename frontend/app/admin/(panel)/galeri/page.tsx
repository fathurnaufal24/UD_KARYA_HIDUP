import Link from "next/link";
import { ambilGaleri } from "@/lib/galeri";
import KartuFoto from "./KartuFoto";

export default async function AdminGaleri() {
  const { daftar, tersedia } = await ambilGaleri();
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-leaf-800">Galeri Pabrik</h1>
          <p className="mt-2 text-gray-600">Gunakan foto horizontal JPG, PNG, atau WebP hingga 4 MB. Foto pertama tampil paling besar.</p>
        </div>
        <Link href="/tentang#galeri" target="_blank" className="font-semibold text-leaf-700 hover:underline">
          Lihat galeri ↗
        </Link>
      </div>
      {tersedia ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {daftar.map((foto) => <KartuFoto key={foto.gambar} foto={foto} />)}
        </div>
      ) : (
        <p role="alert" className="rounded-xl bg-amber-50 p-5 text-amber-900">
          Galeri belum bisa dimuat. Muat ulang halaman untuk mencoba lagi.
        </p>
      )}
    </div>
  );
}
