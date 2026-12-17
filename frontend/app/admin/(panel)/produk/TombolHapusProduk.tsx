"use client";

import { hapusProdukAction } from "@/app/admin/actions";

export default function TombolHapusProduk({ id, nama }: { id: string; nama: string }) {
  return (
    <form
      action={hapusProdukAction}
      onSubmit={(e) => {
        if (!window.confirm(`Yakin ingin menghapus produk "${nama}"?`)) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="rounded-full border border-red-200 px-4 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50"
      >
        Hapus
      </button>
    </form>
  );
}
