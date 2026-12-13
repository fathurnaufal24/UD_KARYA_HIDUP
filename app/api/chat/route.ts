const SYSTEM_PROMPT = `Kamu adalah asisten website UD Karya Hidup, sebuah usaha penggilingan beras dan penjual beras serta produk sampingan seperti katul dan merang.
Jawab dengan bahasa Indonesia yang sopan, singkat, dan jelas.
Produk yang tersedia: Beras 5 kg, 10 kg, 25 kg, 50 kg; Katul 10 kg, 25 kg, 50 kg; dan Merang Karung Besar, Merang Pick Up, serta Merang Truk.
Fitur website: halaman Beranda berisi profil perusahaan, Produk menampilkan katalog, Pesan digunakan untuk membuat pesanan via WhatsApp, dan Kontak berisi informasi alamat serta kontak.
Untuk informasi harga atau alamat lengkap, arahkan pengguna ke halaman Kontak atau WhatsApp karena informasi tersebut dapat berubah.`;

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

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    if (terbatasi(ip)) {
      return Response.json({ error: "Terlalu banyak pesan. Coba lagi sebentar lagi." }, { status: 429 });
    }

    const { message, history } = await request.json();

    if (!message || typeof message !== "string" || message.length > 500) {
      return Response.json({ error: "Pesan wajib diisi (maksimal 500 karakter)." }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return Response.json(
        { error: "GEMINI_API_KEY belum diatur. Tambahkan API key ke .env.local." },
        { status: 500 },
      );
    }

    const contents = (Array.isArray(history) ? history : [])
      .filter((item) => item?.role === "user" || item?.role === "model")
      .map((item) => ({ role: item.role, parts: [{ text: String(item.text ?? "").slice(0, 500) }] }))
      .slice(-20);

    contents.push({ role: "user", parts: [{ text: message }] });

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents,
          generationConfig: { temperature: 0.4 },
        }),
      },
    );

    if (!response.ok) {
      const detail = await response.text();
      console.error("Gemini API error:", response.status, detail);
      return Response.json({ error: "Gemini gagal memproses pertanyaan." }, { status: 502 });
    }

    const data = await response.json();
    const answer = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!answer) {
      return Response.json({ error: "Gemini tidak memberikan jawaban." }, { status: 502 });
    }

    return Response.json({ answer });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Terjadi kesalahan pada server." }, { status: 500 });
  }
}
