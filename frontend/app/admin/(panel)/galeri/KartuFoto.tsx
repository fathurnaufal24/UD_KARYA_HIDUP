"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Foto } from "@/lib/galeri";

export default function KartuFoto({ foto }: { foto: Foto }) {
  const router = useRouter();
  const [preview, setPreview] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const [error, setError] = useState("");
  const [selesai, setSelesai] = useState(false);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function pilih(file?: File) {
    setError("");
    setPreview("");
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 4 * 1024 * 1024) {
      setError("Pilih foto JPG, PNG, atau WebP maksimal 4 MB.");
      return;
    }
    setPreview(URL.createObjectURL(file));
  }

  async function simpan(body?: FormData) {
    if (!body && !confirm("Hapus unggahan ini dan kembalikan foto bawaan?")) return;
    setSibuk(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/galeri/${foto.posisi}`, { method: body ? "POST" : "DELETE", body });
      if (!res.ok) {
        const hasil = await res.json().catch(() => ({}));
        setError(hasil.error || "Perubahan gagal disimpan.");
        return;
      }
      setSelesai(true);
      router.refresh();
    } catch {
      setError("Koneksi gagal. Silakan coba lagi.");
    } finally {
      setSibuk(false);
    }
  }

  return (
    <form
      className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-leaf-100"
      onSubmit={(e) => {
        e.preventDefault();
        if (preview) void simpan(new FormData(e.currentTarget));
      }}
      onReset={() => pilih()}
    >
      <div className="relative aspect-video bg-gray-100">
        <Image fill unoptimized src={preview || foto.gambar} alt={preview ? "Pratinjau foto baru" : foto.keterangan} className="object-cover" />
        <span className="absolute top-3 left-3 rounded-full bg-black/70 px-3 py-1 text-xs font-semibold text-white">
          {foto.posisi === 1 ? "Foto utama" : "Foto " + foto.posisi}
        </span>
      </div>
      <fieldset disabled={sibuk || selesai} className="min-w-0 space-y-3 p-5 text-sm">
        {preview ? (
          <label className="block font-semibold text-gray-700">
            Keterangan foto
            <input name="keterangan" defaultValue={foto.keterangan} maxLength={60} required pattern=".*\S.*"
              className="mt-1.5 w-full rounded-xl border border-gray-300 px-3 py-2 font-normal" />
          </label>
        ) : <h2 className="text-lg font-bold wrap-anywhere text-leaf-800">{foto.keterangan}</h2>}
        <div className="flex flex-wrap items-center gap-3">
          <label className="cursor-pointer rounded-full bg-leaf-50 px-4 py-2 font-semibold text-leaf-700 ring-1 ring-leaf-200 hover:bg-leaf-100 focus-within:outline-2">
            {preview ? "Pilih ulang" : "Ganti foto"}
            <input className="sr-only" type="file" name="file" accept="image/jpeg,image/png,image/webp"
              onChange={(e) => pilih(e.target.files?.[0])} />
          </label>
          {preview ? (
            <>
              <button type="submit" className="rounded-full bg-leaf-700 px-4 py-2 font-semibold text-white hover:bg-leaf-800">Simpan</button>
              <button type="reset" className="text-gray-600 hover:underline">Batal</button>
            </>
          ) : !foto.gambar.startsWith("/pabrik/") && (
            <button type="button" onClick={() => simpan()} className="text-gray-600 hover:underline">Pulihkan bawaan</button>
          )}
        </div>
        {error && <p role="alert" className="text-red-700">{error}</p>}
        {(sibuk || selesai) && <p role="status" className="text-leaf-700">{selesai ? "Tersimpan." : "Menyimpan…"}</p>}
      </fieldset>
    </form>
  );
}
