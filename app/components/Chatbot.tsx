"use client";

import { useState } from "react";

const pesanAwal = {
  dari: "bot" as const,
  teks: "Halo! Saya asisten UD Karya Hidup. Mau tanya tentang beras, produk, atau cara menggunakan website ini?",
};

type Pesan = {
  dari: "bot" | "user";
  teks: string;
};

export default function Chatbot() {
  const [buka, setBuka] = useState(false);
  const [pesan, setPesan] = useState<Pesan[]>([pesanAwal]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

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
        body: JSON.stringify({ message: pertanyaan, history: riwayat }),
      });
      const data = await response.json();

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
    <div className="fixed bottom-24 right-6 z-50 flex flex-col items-end">
      {buka && (
        <section className="mb-3 w-[calc(100vw-3rem)] sm:w-80 overflow-hidden rounded-2xl border border-leaf-200 bg-white shadow-2xl">
          <header className="flex items-center justify-between bg-leaf-800 px-4 py-3 text-white">
            <div>
              <h2 className="font-bold">Asisten UD Karya Hidup</h2>
              <p className="text-xs text-leaf-100">Tanya tentang beras & website</p>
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
                className={`max-w-[85%] rounded-xl px-3 py-2 text-sm leading-relaxed ${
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
              className="rounded-lg bg-leaf-700 px-3 py-2 text-sm font-semibold text-white hover:bg-leaf-800"
            >
              Kirim
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setBuka(!buka)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-leaf-700 text-white shadow-2xl transition-transform hover:scale-110"
        aria-label={buka ? "Tutup chatbot" : "Buka chatbot"}
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7">
          <path d="M12 3C6.477 3 2 6.582 2 11c0 2.36 1.28 4.47 3.27 5.91L4.6 21l4.17-2.05C9.55 19 10.75 19 12 19c5.523 0 10-3.582 10-8s-4.477-8-10-8Zm-4 9.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5Zm4 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5Zm4 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5Z" />
        </svg>
      </button>
    </div>
  );
}
