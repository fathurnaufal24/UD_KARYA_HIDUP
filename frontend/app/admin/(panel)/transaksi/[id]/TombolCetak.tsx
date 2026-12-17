"use client";

export default function TombolCetak() {
  return (
    <button onClick={() => window.print()} className="rounded-full bg-leaf-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-leaf-800">
      Cetak Nota
    </button>
  );
}
