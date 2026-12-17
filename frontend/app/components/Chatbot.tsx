"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const pesanAwal = {
  dari: "bot" as const,
  teks: "Halo! Saya asisten UD Karya Hidup. Mau tanya tentang beras, produk, atau cara menggunakan website ini?",
};

type Pesan = {
  dari: "bot" | "user";
  teks: string;
};

export default function Chatbot() {
  const pathname = usePathname();
  const [buka, setBuka] = useState(false);
  const [pesan, setPesan] = useState<Pesan[]>([pesanAwal]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [interactionId, setInteractionId] = useState<string | null>(null);
  const akhirPesanRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (buka) {
      akhirPesanRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [buka, pesan, loading]);

  // Tampilkan chatbot hanya di halaman Beranda (/).
  if (pathname !== "/") return null;

  async function kirim(teks = input) {
    const pertanyaan = teks.trim();
    if (!pertanyaan || loading) return;

    const riwayat = pesan.slice(-8).map((item) => ({
      role: item.dari === "user" ? "user" : "model",
      text: item.teks,
    }));

    setPesan((sebelumnya) => [...sebelumnya, { dari: "user", teks: pertanyaan }]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: pertanyaan,
          history: riwayat,
          previousInteractionId: interactionId,
        }),
      });
      const data = await response.json();
      if (typeof data.interactionId === "string" && data.interactionId) {
        setInteractionId(data.interactionId);
      }

      setPesan((sebelumnya) => [
        ...sebelumnya,
        { dari: "bot", teks: data.answer || data.error || "Maaf, jawaban belum tersedia." },
      ]);
    } catch {
      setPesan((sebelumnya) => [
        ...sebelumnya,
        { dari: "bot", teks: "Maaf, chatbot tidak dapat terhubung ke server." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-24 right-5 z-50 flex flex-col items-end">
      {buka && (
        <section className="mb-3 w-[calc(100vw-2.5rem)] sm:w-80 overflow-hidden rounded-2xl border border-leaf-200 bg-white shadow-2xl">
          <header className="flex items-center justify-between bg-leaf-800 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <Image
                src="/chatbot-mascot.png"
                alt="Asisten UD Karya Hidup"
                width={40}
                height={40}
                className="h-10 w-10 rounded-full bg-white object-cover object-top ring-2 ring-gold-400/70"
              />
              <div>
                <h2 className="font-bold">Asisten UD Karya Hidup</h2>
                <p className="text-xs text-leaf-100">Tanya tentang beras & website</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setBuka(false)}
              className="rounded-full px-2 py-1 text-xl leading-none hover:bg-leaf-600"
              aria-label="Tutup chatbot"
            >
              ×
            </button>
          </header>

          <div className="h-72 space-y-3 overflow-y-auto bg-gray-50 p-4">
            {pesan.map((item, index) => (
              <div
                key={`${item.dari}-${index}`}
                className={`max-w-[85%] whitespace-pre-line rounded-xl px-3 py-2 text-sm leading-relaxed ${
                  item.dari === "bot"
                    ? "mr-auto bg-white text-gray-700 shadow-sm"
                    : "ml-auto bg-leaf-600 text-white"
                }`}
              >
                {item.teks}
              </div>
            ))}
            {loading && (
              <div className="mr-auto rounded-xl bg-white px-3 py-2 text-sm text-gray-500 shadow-sm">
                Menyusun jawaban...
              </div>
            )}
            <div ref={akhirPesanRef} />
          </div>

          <div className="flex gap-2 overflow-x-auto border-y border-gray-100 bg-white px-3 py-2">
            {["Produk beras", "Cara menyimpan beras", "Cara pesan", "Tentang website"].map((topik) => (
              <button
                key={topik}
                type="button"
                disabled={loading}
                onClick={() => kirim(topik)}
                className="whitespace-nowrap rounded-full border border-leaf-300 px-3 py-1 text-xs text-leaf-700 hover:bg-leaf-50 disabled:opacity-50"
              >
                {topik}
              </button>
            ))}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              kirim();
            }}
            className="flex gap-2 bg-white p-3"
          >
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Tulis pertanyaan..."
              className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-leaf-600"
              aria-label="Pesan chatbot"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-lg bg-leaf-700 px-3 py-2 text-sm font-semibold text-white hover:bg-leaf-800 disabled:opacity-50"
            >
              Kirim
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setBuka(!buka)}
        className="group flex flex-col items-center transition-transform hover:scale-105"
        aria-label={buka ? "Tutup chatbot" : "Buka chatbot"}
      >
        <Image
          src="/chatbot-mascot.png"
          alt="Asisten Chatbot UD Karya Hidup"
          width={68}
          height={102}
          className="h-24 w-auto object-contain drop-shadow-[0_8px_16px_rgba(19,74,38,0.35)]"
        />
        <span className="-mt-2 rounded-full bg-leaf-700 px-3 py-0.5 text-[11px] font-semibold text-white shadow-md ring-2 ring-white group-hover:bg-leaf-800">
          {buka ? "Tutup" : "Tanya Asisten"}
        </span>
      </button>
    </div>
  );
}
