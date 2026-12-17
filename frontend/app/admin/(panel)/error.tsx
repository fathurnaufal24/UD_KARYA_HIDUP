"use client";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-red-100">
      <h2 className="text-xl font-bold text-red-700">Terjadi Kendala Koneksi</h2>
      <p className="mt-2 text-sm text-gray-600">
        {error.message || "Gagal memuat data dari server backend."}
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-5 rounded-full bg-leaf-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-leaf-800"
      >
        Coba Lagi
      </button>
    </div>
  );
}
