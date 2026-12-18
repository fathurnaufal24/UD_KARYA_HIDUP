# UD Karya Hidup

Untuk publikasi, ikuti [panduan Netlify dan Supabase](DEPLOY.md). Gunakan Node.js 24 untuk pengembangan lokal. Konfigurasi Supabase yang kosong memakai file JSON lokal.

Website profil usaha penggilingan beras, katalog produk, chatbot asisten AI (Gemini), dan panel admin pencatatan penjualan **UD Karya Hidup** (Ponorogo, Jawa Timur).

Proyek ini dipisahkan menjadi dua folder utama: **`backend/`** dan **`frontend/`**.

## Struktur Folder

```text
ud-karya-hidup/
├── backend/       # Server REST API (Express + TypeScript, berjalan di port 4000)
│   ├── src/       # Endpoint /api/chat, /api/admin/*, autentikasi, & penyimpanan JSON
│   ├── data/      # Penyimpanan lokal data transaksi (transaksi.json)
│   └── .env       # Konfigurasi environment backend (GEMINI_API_KEY, ADMIN_PASSWORD, dll.)
│
└── frontend/      # Aplikasi Web UI (Next.js 16 + React 19 + Tailwind CSS v4, berjalan di port 3000)
    ├── app/       # Halaman publik & antarmuka Panel Admin
    ├── lib/       # Konfigurasi situs, utilitas format data, & HTTP client ke backend
    ├── public/    # Gambar produk, logo, & video pabrik
    └── .env.local # Konfigurasi URL backend (BACKEND_URL & NEXT_PUBLIC_API_URL)
```

## Cara Menjalankan Proyek

### 1. Jalankan Terpisah (2 Terminal)

**Terminal 1 — Backend (`http://localhost:4000`):**

```bash
cd backend
npm install
npm run dev
```

**Terminal 2 — Frontend (`http://localhost:3000`):**

```bash
cd frontend
npm install
npm run dev
```

### 2. Jalankan Sekaligus dari Root Folder

Dari folder utama (`ud-karya-hidup/`):

```bash
npm run dev
```

Lalu buka:
- **Website Publik**: http://localhost:3000
- **Panel Admin**: http://localhost:3000/admin
- **Health Check Backend**: http://localhost:4000/api/health

## Konfigurasi Environment

- **Backend**: Salin `backend/.env.example` menjadi `backend/.env`, lalu sesuaikan `GEMINI_API_KEY`, `ADMIN_PASSWORD` (minimal 8 karakter), dan `ADMIN_SECRET`.
- **Frontend**: Salin `frontend/.env.example` menjadi `frontend/.env.local` (default mengarah ke `http://localhost:4000`).
