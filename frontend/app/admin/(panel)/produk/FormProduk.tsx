"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { simpanProduk } from "@/app/admin/actions";
import { FOTO_BAWAAN, type Produk } from "@/lib/produk";

const field =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-leaf-600 focus:ring-2 focus:ring-leaf-200";
const label = "mb-1.5 block text-sm font-semibold text-gray-700";

type VarianRow = {
  ukuran: string;
  harga: string;
};

export default function FormProduk({ produk }: { produk?: Produk }) {
  const [state, aksi, pending] = useActionState(simpanProduk, null);
  const [nama, setNama] = useState(produk?.nama ?? "");
  const [deskripsi, setDeskripsi] = useState(produk?.deskripsi ?? "");
  const [gambar, setGambar] = useState(produk?.gambar ?? FOTO_BAWAAN[0].url);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [varian, setVarian] = useState<VarianRow[]>(
    produk?.varian.length
      ? produk.varian.map((v) => ({ ukuran: v.ukuran, harga: String(v.harga) }))
      : [{ ukuran: "5 kg", harga: "67500" }],
  );

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (process.env.NEXT_PUBLIC_SUPABASE_AUTH === "true" && file.size > 4 * 1024 * 1024) {
      setUploadError("Pilih foto maksimal 4 MB untuk upload online.");
      e.target.value = "";
      return;
    }
    setUploadError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const body = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !body.url) {
        setUploadError(body.error || "Gagal mengunggah foto produk.");
        return;
      }
      setGambar(body.url);
    } catch {
      setUploadError("Tidak dapat terhubung ke server backend untuk mengunggah foto.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function updateVarian(idx: number, key: keyof VarianRow, value: string) {
    setVarian((rows) =>
      rows.map((row, i) =>
        i === idx
          ? {
              ...row,
              [key]: key === "harga" ? value.replace(/\D/g, "").slice(0, 9) : value,
            }
          : row,
      ),
    );
  }

  function tambahBaris() {
    setVarian((rows) => [...rows, { ukuran: "", harga: "" }]);
  }

  function hapusBaris(idx: number) {
    setVarian((rows) => (rows.length > 1 ? rows.filter((_, i) => i !== idx) : rows));
  }

  const varianPayload = JSON.stringify(
    varian.map((v) => ({
      ukuran: v.ukuran.trim(),
      harga: v.harga ? Number(v.harga) : -1,
    })),
  );

  return (
    <form action={aksi} className="space-y-6">
      {produk && <input type="hidden" name="id" value={produk.id} />}
      <input type="hidden" name="gambar" value={gambar} />
      <input type="hidden" name="varian" value={varianPayload} />

      <div className="grid gap-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-leaf-100 md:grid-cols-5">
        <div className="space-y-3 md:col-span-2">
          <span className={label}>Foto Produk</span>
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-leaf-100 bg-gray-100">
            {gambar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={gambar} alt={nama || "Preview foto produk"} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-gray-400">
                Belum ada foto
              </div>
            )}
          </div>

          <label className="block cursor-pointer rounded-xl border border-dashed border-leaf-300 bg-leaf-50/50 px-4 py-3 text-center text-sm font-semibold text-leaf-800 transition hover:bg-leaf-50">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              disabled={uploading}
              className="sr-only"
            />
            {uploading ? "Mengunggah foto…" : "Upload Foto Baru (JPG/PNG/WEBP)"}
          </label>

          {uploadError && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
              {uploadError}
            </p>
          )}

          <div>
            <p className="mb-1.5 text-xs font-medium text-gray-500">Atau pilih foto bawaan:</p>
            <div className="flex flex-wrap gap-1.5">
              {FOTO_BAWAAN.map((f) => (
                <button
                  key={f.url}
                  type="button"
                  onClick={() => setGambar(f.url)}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                    gambar === f.url
                      ? "bg-leaf-700 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-leaf-50"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4 md:col-span-3">
          <div>
            <label htmlFor="nama" className={label}>Nama Produk</label>
            <input
              id="nama"
              name="nama"
              type="text"
              required
              maxLength={100}
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="mis. Beras Premium"
              className={field}
            />
          </div>

          <div>
            <label htmlFor="deskripsi" className={label}>Deskripsi</label>
            <textarea
              id="deskripsi"
              name="deskripsi"
              required
              rows={4}
              maxLength={500}
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Jelaskan kualitas, kegunaan, atau keunggulan produk..."
              className={field}
            />
          </div>

          <div>
            <label htmlFor="gambarManual" className="mb-1 block text-xs font-medium text-gray-500">
              Path / URL Gambar (otomatis terisi saat upload)
            </label>
            <input
              id="gambarManual"
              type="text"
              value={gambar}
              onChange={(e) => setGambar(e.target.value)}
              placeholder="/produk/beras.jpeg atau /uploads/produk/..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2 text-xs text-gray-700 outline-none focus:border-leaf-600 focus:bg-white"
            />
          </div>
        </div>
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-leaf-100">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-leaf-800">Varian Ukuran & Harga</h2>
            <p className="text-xs text-gray-500">Atur pilihan kemasan dan harga jual per kemasan.</p>
          </div>
          <button
            type="button"
            onClick={tambahBaris}
            className="rounded-full border border-leaf-300 bg-leaf-50 px-4 py-1.5 text-xs font-semibold text-leaf-800 transition hover:bg-leaf-100"
          >
            + Tambah Varian
          </button>
        </div>

        <div className="space-y-3">
          {varian.map((v, idx) => (
            <div key={idx} className="grid items-center gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-500">Ukuran / Kemasan</label>
                <input
                  type="text"
                  required
                  value={v.ukuran}
                  onChange={(e) => updateVarian(idx, "ukuran", e.target.value)}
                  placeholder="mis. 5 kg, 10 kg, Karung Besar"
                  className={field}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-500">Harga (Rp)</label>
                <input
                  type="text"
                  required
                  inputMode="numeric"
                  value={v.harga ? Number(v.harga).toLocaleString("id-ID") : ""}
                  onChange={(e) => updateVarian(idx, "harga", e.target.value)}
                  placeholder="mis. 67.500"
                  className={field}
                />
              </div>
              <div className="sm:pt-5">
                <button
                  type="button"
                  onClick={() => hapusBaris(idx)}
                  disabled={varian.length <= 1}
                  className="w-full rounded-xl border border-red-200 px-3.5 py-3 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {state?.error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Link
          href="/admin/produk"
          className="rounded-full border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
        >
          Batal
        </Link>
        <button
          type="submit"
          disabled={pending || uploading}
          className="rounded-full bg-leaf-700 px-8 py-3 text-sm font-semibold text-white transition hover:bg-leaf-800 disabled:opacity-50"
        >
          {pending ? "Menyimpan…" : produk ? "Simpan Perubahan" : "Simpan Produk"}
        </button>
      </div>
    </form>
  );
}
