import { randomUUID } from "node:crypto";
import { mkdir, readdir, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { Router } from "express";
import multer from "multer";
import { wajibAdmin } from "../auth.js";
import { config } from "../config.js";
import { db } from "../supabase.js";

export const galeriRouter = Router();
const bucket = db?.storage.from("kh-produk");
const folder = "galeri";
const dir = path.join(config.uploadsDir, folder);
const unggah = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 1, fields: 1, fieldSize: 512 },
}).single("file");

function formatFoto(file: Express.Multer.File) {
  const b = file.buffer;
  if (file.mimetype === "image/jpeg" && b.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) return "jpg";
  if (file.mimetype === "image/png" && b.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) return "png";
  if (file.mimetype === "image/webp" && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}

// Setiap versi punya URL baru. Simpan keterangan bersama foto agar satu unggahan
// memperbarui keduanya sekaligus, tanpa tabel tambahan di Supabase.
function foto(nama: string) {
  const key = folder + "/" + nama;
  return {
    posisi: Number(nama[0]),
    keterangan: Buffer.from(nama.split(".")[1], "base64url").toString(),
    gambar: bucket ? bucket.getPublicUrl(key).data.publicUrl : "/uploads/" + key,
  };
}

async function daftarFile() {
  let files: string[];
  if (bucket) {
    const { data, error } = await bucket.list(folder);
    if (error) throw error;
    files = data.map((item) => item.name);
  } else {
    try {
      files = await readdir(dir);
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
      files = [];
    }
  }
  return files.filter((name) => /^[1-6]-\d{13}-[a-f0-9-]{36}\.[\w-]+\.(jpg|png|webp)$/.test(name));
}

async function hapusFile(files: string[]) {
  if (!files.length) return;
  if (bucket) {
    const { error } = await bucket.remove(files.map((name) => folder + "/" + name));
    if (error) throw error;
  } else {
    await Promise.all(files.map((name) => unlink(path.join(dir, name))));
  }
}

galeriRouter.get("/galeri", async (_req, res) => {
  try {
    // Urutan nama mengikuti posisi dan waktu unggah. Versi terakhir menang.
    const terbaru = new Map<string, string>();
    for (const name of (await daftarFile()).sort()) terbaru.set(name[0], name);
    res.json({ data: Array.from(terbaru.values(), foto) });
  } catch (error) {
    console.error("Gagal membaca galeri", error);
    res.status(502).json({ error: "Galeri belum bisa dimuat." });
  }
});

galeriRouter.post("/admin/galeri/:posisi", wajibAdmin, (req, res, next) => {
  unggah(req, res, (err) => {
    if (err) {
      res.status(400).json({ error: "Pilih satu foto JPG, PNG, atau WebP maksimal 4 MB." });
      return;
    }
    next();
  });
}, async (req, res) => {
  const posisi = req.params.posisi;
  const ext = req.file && formatFoto(req.file);
  const teks = typeof req.body?.keterangan === "string" ? req.body.keterangan.trim() : "";
  if (!/^[1-6]$/.test(posisi) || !req.file || !ext || !teks || Buffer.byteLength(teks) > 120) {
    res.status(400).json({ error: "Pilih foto JPG, PNG, atau WebP dan isi keterangan singkat." });
    return;
  }
  try {
    const lama = (await daftarFile()).filter((name) => name[0] === posisi);
    const keterangan = Buffer.from(teks).toString("base64url");
    const nama = `${posisi}-${Date.now()}-${randomUUID()}.${keterangan}.${ext}`;
    if (bucket) {
      const { error } = await bucket.upload(folder + "/" + nama, req.file.buffer, { contentType: req.file.mimetype });
      if (error) throw error;
    } else {
      await mkdir(dir, { recursive: true });
      const file = path.join(dir, nama);
      await writeFile(file + ".tmp", req.file.buffer);
      await rename(file + ".tmp", file);
    }
    // Foto lama tetap tersedia sampai versi baru berhasil disimpan.
    await hapusFile(lama).catch((error) => console.error("Gagal membersihkan foto lama", error));
    res.status(201).json({ data: foto(nama) });
  } catch (error) {
    console.error("Gagal menyimpan foto galeri", error);
    res.status(502).json({ error: "Foto gagal disimpan. Silakan coba lagi." });
  }
});

galeriRouter.delete("/admin/galeri/:posisi", wajibAdmin, async (req, res) => {
  const posisi = req.params.posisi;
  if (!/^[1-6]$/.test(posisi)) {
    res.status(400).json({ error: "Posisi foto tidak valid." });
    return;
  }
  try {
    await hapusFile((await daftarFile()).filter((name) => name[0] === posisi));
    res.json({ ok: true });
  } catch (error) {
    console.error("Gagal mengembalikan foto galeri", error);
    res.status(502).json({ error: "Foto bawaan gagal dipulihkan." });
  }
});
