import { redirect } from "next/navigation";
import { sesiSaatIni } from "@/lib/auth";
import { ambilSemuaProduk } from "@/lib/produk";
import FormPesan from "./FormPesan";

export const dynamic = "force-dynamic";

export default async function Pesan({
  searchParams,
}: {
  searchParams: Promise<{ produk?: string }>;
}) {
  const sp = await searchParams;
  const sesi = await sesiSaatIni();

  if (!sesi) {
    const tujuan = sp.produk ? `/pesan?produk=${encodeURIComponent(sp.produk)}` : "/pesan";
    redirect(`/login?next=${encodeURIComponent(tujuan)}`);
  }

  const produkList = await ambilSemuaProduk();

  return (
    <div className="mx-auto max-w-xl px-4 py-14">
      <h1 className="text-center text-3xl font-bold text-leaf-800 md:text-4xl">Form Pemesanan</h1>
      <p className="mb-8 mt-3 text-center text-gray-600">
        Isi data di bawah, pesanan akan dikirim langsung ke WhatsApp kami.
      </p>
      {produkList.length ? (
        <FormPesan produkList={produkList} user={sesi} produkAwalId={sp.produk} />
      ) : (
        <p>Katalog belum tersedia. Silakan pesan langsung lewat tombol WhatsApp.</p>
      )}
    </div>
  );
}
