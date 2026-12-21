"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Foto } from "@/lib/galeri";

export default function Galeri({ daftar }: { daftar: Foto[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [aktif, setAktif] = useState(0);
  const foto = daftar[aktif];

  function geser(arah: number) {
    setAktif((i) => (i + arah + daftar.length) % daftar.length);
  }

  return (
    <section id="galeri" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-16" aria-labelledby="judul-galeri">
      <p className="text-sm font-semibold uppercase tracking-widest text-gold-600">Dokumentasi</p>
      <h2 id="judul-galeri" className="mt-2 mb-7 text-3xl font-bold text-leaf-800">Suasana Pabrik</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        {daftar.map((item, i) => (
          <button
            key={item.posisi}
            aria-label={`Perbesar foto ${item.keterangan}`}
            onClick={() => {
              setAktif(i);
              dialog.current?.showModal();
            }}
            className={`group relative cursor-zoom-in overflow-hidden rounded-2xl bg-leaf-900 text-left text-white focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-leaf-600 ${
              i === 0 ? "col-span-2 aspect-video md:row-span-2 md:aspect-auto" :
              i === 5 ? "col-span-2 aspect-video md:col-span-1" : "aspect-[4/3] md:aspect-video"
            }`}
          >
            <Image
              fill src={item.gambar} alt={item.keterangan}
              unoptimized={!item.gambar.startsWith("/pabrik/")}
              sizes={i === 0 ? "(min-width: 768px) 66vw, 100vw" : "(min-width: 768px) 33vw, 100vw"}
              className="object-cover motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-105"
            />
            <span className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent" />
            <span className={`absolute inset-x-0 bottom-0 line-clamp-2 px-3 pb-3 font-semibold wrap-anywhere md:px-5 md:pb-4 ${i === 0 ? "text-lg md:text-2xl" : "text-xs md:text-base"}`}>
              {item.keterangan}
            </span>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-label="Galeri suasana pabrik"
        className="m-auto w-[94vw] max-w-5xl overflow-hidden rounded-2xl bg-leaf-900 text-white backdrop:bg-black/80"
        onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") geser(1);
          if (e.key === "ArrowLeft") geser(-1);
        }}
      >
        <div className="relative h-[min(65dvh,56vw)] bg-black">
          <Image src={foto.gambar} alt={foto.keterangan} fill unoptimized className="object-contain" />
          <button aria-label="Tutup galeri" className="absolute top-3 right-3 size-11 rounded-full bg-black/70 text-2xl" onClick={() => dialog.current?.close()}>×</button>
        </div>
        <div className="flex items-center gap-3 p-3 md:px-6">
          <p aria-live="polite" className="min-w-0 flex-1 text-sm font-semibold wrap-anywhere md:text-base">
            <span className="mr-3 text-gold-400">{aktif + 1} / {daftar.length}</span>
            {foto.keterangan}
          </p>
          <button aria-label="Foto sebelumnya" onClick={() => geser(-1)} className="size-11 rounded-full bg-white/15 text-xl hover:bg-white/25">←</button>
          <button aria-label="Foto berikutnya" onClick={() => geser(1)} className="size-11 rounded-full bg-white/15 text-xl hover:bg-white/25">→</button>
        </div>
      </dialog>
    </section>
  );
}
