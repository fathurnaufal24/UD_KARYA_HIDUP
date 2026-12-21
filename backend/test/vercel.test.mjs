import { after, test } from "node:test";
import { createServer } from "node:http";
import { once } from "node:events";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

Object.assign(process.env, {
  VERCEL: "1",
  VERCEL_ENV: "production",
  VERCEL_URL: "test-unique.vercel.app",
  VERCEL_PROJECT_PRODUCTION_URL: "test.vercel.app",
  SUPABASE_URL: "https://test.supabase.co",
  SUPABASE_SECRET_KEY: "sb_secret_test",
  SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
  ADMIN_USERNAME: "admin",
  ADMIN_PASSWORD: randomUUID(),
  ADMIN_SECRET: randomUUID(),
  COOKIE_SECURE: "true",
  GEMINI_API_KEY: "",
});

const profile = {
  id: randomUUID(), username: "budi", nama: "Budi", telepon: "08123456789",
  alamat: "Ponorogo", dibuat: new Date().toISOString(),
};
const buyer = { email: "test@example.com", id: profile.id };
let registered = false;
const calls = [];
const gallery = new Set();
const produk = { id: "beras", nama: "Beras Medium", varian: [{ ukuran: "5 kg", harga: 67500 }] };
const httpFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  const request = new Request(url, init);
  const { origin, pathname } = new URL(request.url);
  assert.equal(origin, process.env.SUPABASE_URL);
  calls.push(pathname);
  if (pathname === "/auth/v1/signup" || pathname === "/auth/v1/token") {
    assert.equal(request.headers.get("apikey"), process.env.SUPABASE_PUBLISHABLE_KEY);
    const body = await request.json();
    assert.equal(body.email, buyer.email);
    if (pathname.endsWith("signup")) {
      assert.equal(body.data.username, profile.username);
      registered = true;
    }
    return Response.json({ user: buyer, access_token: "test", refresh_token: "test", expires_in: 3600, token_type: "bearer" });
  }
  assert.equal(request.headers.get("apikey"), process.env.SUPABASE_SECRET_KEY);
  if (pathname === "/auth/v1/admin/users/" + buyer.id) return Response.json(buyer);
  if (pathname === "/rest/v1/kh_pembeli") {
    return Response.json(registered ? [profile] : []);
  }
  if (pathname === "/rest/v1/kh_produk") {
    return Response.json([produk], { headers: { "content-range": "0-0/1" } });
  }
  if (pathname === "/storage/v1/object/list/kh-produk") {
    assert.equal((await request.json()).prefix, "galeri");
    return Response.json([...gallery].map((key) => ({ name: key.slice("galeri/".length) })));
  }
  if (pathname === "/storage/v1/object/kh-produk" && request.method === "DELETE") {
    for (const key of (await request.json()).prefixes) {
      assert.ok(key.startsWith("galeri/"));
      gallery.delete(key);
    }
    return Response.json([]);
  }
  if (pathname.startsWith("/storage/v1/object/kh-produk/galeri/")) {
    assert.equal(request.headers.get("content-type"), "image/webp");
    gallery.add(pathname.slice("/storage/v1/object/kh-produk/".length));
    return Response.json({ Key: pathname });
  }
  if (pathname.startsWith("/storage/v1/object/kh-produk/")) {
    assert.equal(request.headers.get("content-type"), "image/png");
    return Response.json({ Key: pathname });
  }
  throw Error("Permintaan tidak terduga " + pathname);
};

const { handleApi } = await import("../dist/handler.js");
const server = createServer(handleApi).listen(0, "127.0.0.1");
await once(server, "listening");
after(() => server.close());

async function api(path, payload, token, multipart, method) {
  const body = multipart || (payload ? JSON.stringify(payload) : undefined);
  const response = await httpFetch(`http://127.0.0.1:${server.address().port}${path}`, {
    method: method ?? (body ? "POST" : "GET"),
    headers: {
      origin: "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL,
      "content-type": multipart ? "multipart/form-data; boundary=ud-test" : "application/json",
      ...(token ? { authorization: "Bearer " + token } : {}),
    },
    body,
  });
  return { status: response.status, data: await response.json() };
}

test("Vercel menolak konfigurasi admin yang belum lengkap", async () => {
  const secret = process.env.ADMIN_SECRET;
  try {
    delete process.env.ADMIN_SECRET;
    assert.equal((await api("/api/health")).status, 503);
  } finally {
    process.env.ADMIN_SECRET = secret;
  }
});

test("API Vercel membaca katalog Supabase", async () => {
  assert.equal((await api("/api/health")).data.storage, "supabase");
  assert.deepEqual((await api("/api/produk")).data.data, [produk]);
});

test("tanpa Gemini, asisten membedakan jam buka, harga, dan cara pesan", async () => {
  assert.equal((await api("/api/chat/status")).data.mode, "assistant");
  for (const [message, expected] of [
    ["Jam berapa pabrik buka hari Sabtu?", /08\.00–17\.00 WIB/],
    ["Berapa harga beras 5 kg?", /Rp 67\.500/],
    ["Di mana saya bisa pesan beras?", /menu Pesan/],
  ]) {
    const { status, data } = await api("/api/chat", { message });
    assert.equal(status, 200);
    assert.equal(data.mode, "assistant");
    assert.match(data.answer, expected);
  }
});

test("chat mengembalikan mode Gemini saat ada jawaban dan beralih ke asisten saat kuota habis", async (t) => {
  const { config } = await import("../dist/config.js");
  const originalKey = config.geminiApiKey;
  const mockSupabase = globalThis.fetch;
  t.after(() => { config.geminiApiKey = originalKey; });
  config.geminiApiKey = "test-only";
  let quotaExceeded = false;
  t.mock.method(globalThis, "fetch", async (url, init) => {
    if (url !== "https://generativelanguage.googleapis.com/v1beta/interactions") {
      return mockSupabase(url, init);
    }
    if (quotaExceeded) return Response.json({}, { status: 429 });
    return Response.json({
      id: "test-id",
      steps: [{ type: "model_output", content: [{ type: "text", text: "Buka jam delapan." }] }],
    });
  });
  assert.equal((await api("/api/chat/status")).data.mode, "gemini");
  const payload = { message: "Jam berapa buka?" };
  assert.deepEqual((await api("/api/chat", payload)).data, {
    mode: "gemini", answer: "Buka jam delapan.", interactionId: "test-id",
  });
  quotaExceeded = true;
  t.mock.method(console, "error", () => {});
  const fallback = await api("/api/chat", payload);
  assert.equal(fallback.data.mode, "assistant");
  assert.match(fallback.data.answer, /08\.00–17\.00 WIB/);
});

test("pendaftaran, sesi aplikasi dan login username dengan Supabase Auth", async () => {
  const password = randomUUID();
  const signup = await api("/api/auth/register", { ...profile, email: buyer.email, password });
  assert.equal(signup.status, 201);
  const session = await api("/api/auth/session", null, signup.data.token);
  assert.equal(session.data.user.username, profile.username);
  const login = await api("/api/auth/login", { username: profile.username, password });
  assert.equal(login.data.user.id, profile.id);
  assert.ok(calls.includes("/auth/v1/token"));
  assert.equal((await api("/api/admin/session", null, login.data.token)).status, 403);
  assert.equal((await api("/api/admin/galeri/1", {}, login.data.token)).status, 403);
});

test("galeri menampilkan unggahan terbaru, menolak file salah dan memulihkan foto bawaan", async () => {
  const path = "/api/admin/galeri/2";
  const admin = await api("/api/admin/login", { username: "admin", password: process.env.ADMIN_PASSWORD });
  const token = admin.data.token;
  const form = (judul, foto = "RIFF0000WEBP") => Buffer.from(
    '--ud-test\r\nContent-Disposition: form-data; name="keterangan"\r\n\r\n' + judul +
    '\r\n--ud-test\r\nContent-Disposition: form-data; name="file"; filename="pabrik.webp"\r\n' +
    'Content-Type: image/webp\r\n\r\n' + foto + '\r\n--ud-test--\r\n'
  );
  const baca = async () => (await api("/api/galeri")).data.data;
  assert.deepEqual(await baca(), []);
  assert.equal((await api(path, null, null, form("Pabrik"))).status, 401);
  assert.equal((await api(path, null, null, null, "DELETE")).status, 401);
  assert.equal((await api("/api/admin/galeri/7", null, token, form("Pabrik"))).status, 400);
  assert.equal((await api(path, null, token, form("Pabrik", "teks"))).status, 400);
  assert.equal((await api(path, null, token, form("Pabrik", "a".repeat(4194305)))).status, 400);
  const awal = await api(path, null, token, form("Mesin"));
  assert.equal(awal.status, 201);
  const baru = await api(path, null, token, form("Penggilingan – Ponorogo"));
  assert.equal(baru.status, 201);
  assert.equal(baru.data.data.posisi, 2);
  assert.equal(baru.data.data.keterangan, "Penggilingan – Ponorogo");
  assert.match(baru.data.data.gambar, /\/kh-produk\/galeri\/2-.*\.webp$/);
  assert.notEqual(baru.data.data.gambar, awal.data.data.gambar);
  assert.equal(gallery.size, 1);
  assert.deepEqual(await baca(), [baru.data.data]);
  assert.equal((await api(path, null, token, null, "DELETE")).status, 200);
  assert.deepEqual(await baca(), []);
});

test("foto multipart admin masuk ke bucket produk", async () => {
  const admin = await api("/api/admin/login", { username: "admin", password: process.env.ADMIN_PASSWORD });
  assert.equal(admin.status, 200);
  const form = Buffer.from('--ud-test\r\nContent-Disposition: form-data; name="file"; filename="beras.png"\r\nContent-Type: image/png\r\n\r\nfoto\r\n--ud-test--\r\n');
  const upload = await api("/api/admin/upload", null, admin.data.token, form);
  assert.equal(upload.status, 201);
  assert.match(upload.data.url, /^https:\/\/test\.supabase\.co\/storage\/v1\/object\/public\/kh-produk\/.+\.png$/);
});
