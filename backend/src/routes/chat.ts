import { Router, type Request, type Response } from "express";
import { config } from "../config.js";
import { semuaProduk, type Produk } from "../produkStore.js";

function formatRupiah(n: number) {
  return "Rp " + n.toLocaleString("id-ID");
}

function ringkasProdukTeks(daftar: Produk[]): string {
  return daftar
    .map((p, i) => {
      const varian = p.varian.map((v) => `${v.ukuran} (${formatRupiah(v.harga)})`).join(", ");
      return `${i + 1}. ${p.nama}: ${varian}.`;
    })
    .join("\n");
}

function buatSystemPrompt(daftar: Produk[]): string {
  return `Kamu adalah asisten website UD Karya Hidup, sebuah usaha penggilingan padi/beras di Genting, Menang, Jambon, Kabupaten Ponorogo, Jawa Timur (berdiri sejak 2009).
Jawab dengan bahasa Indonesia yang sopan, ramah, singkat, dan jelas.
Produk yang tersedia (melayani grosir dan eceran):
${ringkasProdukTeks(daftar)}
Jam operasional: Senin–Sabtu, 08.00–17.00 WIB. WhatsApp/Telepon: 0857-9122-1771.
Fitur website: Beranda (profil usaha), Produk (katalog & daftar harga), Tentang (sejarah & suasana pabrik), Pesan (formulir pesan via WhatsApp, pembeli perlu login/daftar akun terlebih dahulu), dan Kontak (alamat, peta Google Maps, & kontak).
Selalu ingatkan bahwa harga atau stok dapat berubah sewaktu-waktu dan arahkan ke halaman Pesan atau WhatsApp untuk pemesanan dan konfirmasi terbaru.`;
}

// Pembatas sederhana per IP (in-memory): 10 pesan per menit.
const hits = new Map<string, number[]>();
function terbatasi(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 10;
}

function hasValidGeminiKey(apiKey: string): boolean {
  if (!apiKey) return false;
  const lower = apiKey.toLowerCase();
  return (
    !lower.startsWith("buat ngisi") &&
    !lower.startsWith("isi_gemini") &&
    !lower.includes("api_key_di_sini")
  );
}

function jawabLokal(pesan: string, daftar: Produk[]): string {
  const q = pesan.toLowerCase().trim();

  if (/(simpan|menyimpan|awet|tahan lama|kutu|lembab|bau)/.test(q)) {
    return (
      "Tips menyimpan beras agar tetap pulen dan bebas kutu:\n" +
      "1. Simpan dalam wadah tertutup rapat atau kedap udara.\n" +
      "2. Letakkan di tempat kering, sejuk, dan tidak menempel langsung di lantai lembab.\n" +
      "3. Habiskan stok beras lama terlebih dahulu sebelum menuang beras baru.\n" +
      "4. Bisa tambahkan beberapa lembar daun salam kering atau bawang putih utuh sebagai pengusir kutu alami."
    );
  }

  const tanyaKontak = /\b(jam|jadwal|operasional|kontak|telepon|telp|hubungi|nomor wa|nomor whatsapp)\b/.test(q);
  const tanyaPesanan = /(pesan|order|beli|checkout|kirim|shopee|tokopedia|\bwa\b|whatsapp)/.test(q);
  const tanyaLokasi = /\b(alamat|lokasi|dimana|di mana|maps|peta|buka|tutup)\b/.test(q);
  if (tanyaKontak || (tanyaLokasi && !tanyaPesanan)) {
    return (
      "Informasi lokasi & kontak UD Karya Hidup:\n" +
      "• Alamat: Genting, Menang, Jambon, Kabupaten Ponorogo, Jawa Timur 63456\n" +
      "• Jam Operasional: Senin–Sabtu, 08.00–17.00 WIB\n" +
      "• Telepon / WhatsApp: 0857-9122-1771\n" +
      "Anda juga dapat melihat peta lokasi lengkapnya di halaman Kontak."
    );
  }

  if (tanyaPesanan) {
    return (
      "Cara memesan di UD Karya Hidup sangat mudah:\n" +
      "1. Masuk atau daftar akun terlebih dahulu melalui tombol Masuk di menu atas.\n" +
      "2. Buka menu Pesan, lalu isi data pesanan & alamat — pesanan akan otomatis diteruskan ke WhatsApp kami (0857-9122-1771).\n" +
      "3. Anda juga bisa memesan lewat toko resmi kami di Shopee atau Tokopedia melalui tombol marketplace yang tersedia.\n" +
      "Kami melayani pembelian eceran maupun grosir."
    );
  }

  if (/(produk|beras|katul|dedak|merang|sekam|harga|katalog|ukuran|karung|\bkg\b|grosir|eceran)/.test(q)) {
    const baris = daftar
      .map((p) => `• ${p.nama}: ${p.varian.map((v) => `${v.ukuran} (${formatRupiah(v.harga)})`).join(", ")}`)
      .join("\n");
    return (
      "Berikut daftar produk UD Karya Hidup saat ini:\n" +
      baris +
      "\nCatatan: harga dapat berubah sewaktu-waktu. Cek menu Produk atau konfirmasi lewat WhatsApp 0857-9122-1771."
    );
  }

  if (/(tentang|website|fitur|profil|sejarah|karya hidup|menu)/.test(q)) {
    return (
      "UD Karya Hidup adalah pabrik penggilingan beras di Ponorogo yang melayani grosir & eceran sejak 2009.\n" +
      "Navigasi website ini:\n" +
      "• Beranda: Profil singkat & keunggulan pabrik\n" +
      "• Produk: Katalog produk & harga terbaru\n" +
      "• Tentang: Sejarah usaha & video suasana pabrik\n" +
      "• Pesan: Form pemesanan langsung ke WhatsApp (wajib login akun)\n" +
      "• Kontak: Alamat lengkap & peta lokasi"
    );
  }

  if (/^(halo|hai|hi|hello|assalamualaikum|selamat (pagi|siang|sore|malam)|permisi)/.test(q)) {
    return "Halo! Selamat datang di UD Karya Hidup. Ada yang bisa saya bantu seputar produk beras, katul, merang, cara pesan, atau info lokasi pabrik?";
  }

  if (/(terima kasih|makasih|thanks|tq|oke|ok|siap)/.test(q)) {
    return "Sama-sama! Jika butuh bantuan lain atau ingin langsung memesan, silakan buka menu Pesan atau hubungi WhatsApp kami di 0857-9122-1771.";
  }

  return (
    "Terima kasih sudah menghubungi UD Karya Hidup! Saya bisa membantu informasi mengenai:\n" +
    "• Daftar Produk beras, katul & merang\n" +
    "• Cara menyimpan beras agar awet\n" +
    "• Cara pesan grosir/eceran\n" +
    "• Alamat, jam buka & Tentang website\n\n" +
    "Atau hubungi langsung WhatsApp kami di 0857-9122-1771 untuk respon cepat dari admin."
  );
}

type InteractionStep = {
  type?: string;
  content?: { type?: string; text?: string }[];
};

type InteractionResponse = {
  id?: string;
  output_text?: string;
  steps?: InteractionStep[];
};

function ekstrakTeksInteraction(data: InteractionResponse): string {
  if (typeof data.output_text === "string" && data.output_text.trim()) {
    return data.output_text.trim();
  }
  const bagian: string[] = [];
  for (const step of data.steps ?? []) {
    if (step.type !== "model_output") continue;
    for (const item of step.content ?? []) {
      if (item.type === "text" && typeof item.text === "string" && item.text.trim()) {
        bagian.push(item.text.trim());
      }
    }
  }
  return bagian.join("\n\n").trim();
}

export const chatRouter = Router();

chatRouter.get("/status", (_req: Request, res: Response) => {
  const geminiReady = hasValidGeminiKey(config.geminiApiKey);
  res.json({
    active: true,
    mode: geminiReady ? "gemini" : "assistant",
    model: geminiReady ? config.geminiModel : "built-in",
  });
});

chatRouter.post("/", async (req: Request, res: Response) => {
  try {
    const xf = req.headers["x-forwarded-for"];
    const ip =
      (Array.isArray(xf) ? xf[0] : xf)?.split(",")[0].trim() ||
      req.ip ||
      "unknown";

    if (terbatasi(ip)) {
      res.status(429).json({ error: "Terlalu banyak pesan. Coba lagi sebentar lagi." });
      return;
    }

    const { message, history, previousInteractionId } = req.body ?? {};

    if (!message || typeof message !== "string" || message.length > 500) {
      res.status(400).json({ error: "Pesan wajib diisi (maksimal 500 karakter)." });
      return;
    }

    const daftarProduk = await semuaProduk();
    const apiKey = config.geminiApiKey;
    if (!hasValidGeminiKey(apiKey)) {
      res.json({ answer: jawabLokal(message, daftarProduk), mode: "assistant" });
      return;
    }

    const body: Record<string, unknown> = {
      model: config.geminiModel,
      system_instruction: buatSystemPrompt(daftarProduk),
      generation_config: { temperature: 0.4 },
    };

    if (typeof previousInteractionId === "string" && previousInteractionId.trim()) {
      body.previous_interaction_id = previousInteractionId.trim();
      body.input = message;
    } else {
      const recentHistory = (Array.isArray(history) ? history : [])
        .filter((item) => item?.role === "user" || item?.role === "model")
        .slice(-8)
        .map((item) => {
          const label = item.role === "user" ? "Pengguna" : "Asisten";
          return `${label}: ${String(item.text ?? "").slice(0, 500)}`;
        });

      body.input = recentHistory.length
        ? `Riwayat percakapan sebelumnya:\n${recentHistory.join("\n")}\n\nPertanyaan terbaru pengguna: ${message}`
        : message;
    }

    let response: globalThis.Response;
    try {
      response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
          "Api-Revision": "2026-05-20",
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(15_000),
      });
    } catch (err) {
      const kode =
        err instanceof Error && "cause" in err && err.cause && typeof err.cause === "object"
          ? (err.cause as { code?: string }).code || err.message
          : String(err);
      console.warn("Koneksi ke Gemini gagal/timeout, memakai mode asisten lokal:", kode);
      res.json({ answer: jawabLokal(message, daftarProduk), mode: "assistant" });
      return;
    }

    if (!response.ok) {
      const detail = await response.text();
      console.error("Gemini API error:", response.status, detail);
      res.json({ answer: jawabLokal(message, daftarProduk), mode: "assistant" });
      return;
    }

    const data = (await response.json()) as InteractionResponse;
    const answer = ekstrakTeksInteraction(data);

    if (!answer) {
      res.json({ answer: jawabLokal(message, daftarProduk), mode: "assistant" });
      return;
    }

    res.json({
      answer,
      mode: "gemini",
      interactionId: data.id ?? null,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Terjadi kesalahan pada server." });
  }
});
