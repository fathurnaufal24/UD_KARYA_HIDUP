# Panduan Deploy UD Karya Hidup

Proyek ini terdiri dari 2 aplikasi terpisah:
1. **`backend/`** — Express + TypeScript (port `4000`). Menyimpan data (`backend/data/*.json`) dan foto upload produk (`backend/uploads/produk/`).
2. **`frontend/`** — Next.js 16 (port `3000`). Terhubung ke `backend/` via `BACKEND_URL`.

> **Penting soal penyimpanan data:** Karena `backend/` menyimpan transaksi, akun pembeli, katalog produk, dan foto upload di folder lokal (`backend/data/` & `backend/uploads/`), pilih server dengan **penyimpanan permanen** (VPS atau Railway Volume). Hosting gratisan tanpa disk permanen (mis. Render Free) akan mereset data/foto setiap kali server tidur atau redeploy.

---

## Opsi 1 (Paling Direkomendasikan untuk Budget ~Rp 80.000): VPS Murah Indonesia + Domain `.my.id`

Dengan modal sekitar Rp 60.000 – Rp 80.000:
- **VPS Linux Ubuntu** (IDCloudHost / Biznet Gio / Rumahweb): ~Rp 50.000 – Rp 60.000 / bulan
- **Domain `.my.id`**: ~Rp 10.000 – Rp 25.000 / tahun

### Langkah 1: Beli VPS & Domain
1. Beli VPS dengan OS **Ubuntu 24.04 LTS** (atau 22.04 LTS) dan catat IP publiknya (mis. `103.xxx.xxx.xxx`).
2. Beli domain (mis. `udkaryahidup.my.id`), lalu di menu **DNS Management**, buat **A Record**:
   - `@` → arahkan ke `IP VPS`
   - `www` → arahkan ke `IP VPS`

### Langkah 2: Setup Server Ubuntu via SSH
Login ke VPS dari terminal komputer:
```bash
ssh root@IP_VPS_KAMU
```

Install Node.js 22/24, Nginx, Git, PM2, dan Certbot (SSL HTTPS gratis):
```bash
apt update && apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs git nginx certbot python3-certbot-nginx
npm install -g pm2
```

### Langkah 3: Clone Proyek & Konfigurasi Env
```bash
git clone https://github.com/fathurnaufal24/UD_KARYA_HIDUP.git /var/www/ud-karya-hidup
cd /var/www/ud-karya-hidup
```

**Konfigurasi Backend (`backend/.env`):**
```bash
cp backend/.env.example backend/.env
nano backend/.env
```
Isi seperti berikut (ganti password & secret dengan yang aman):
```env
PORT=4000
NODE_ENV=production
FRONTEND_ORIGIN=https://udkaryahidup.my.id,https://www.udkaryahidup.my.id
GEMINI_API_KEY=isi_api_key_gemini_kamu
GEMINI_MODEL=gemini-3.5-flash-lite
ADMIN_USERNAME=admin
ADMIN_PASSWORD=PasswordAdminYangKuat123
ADMIN_SECRET=acak_string_minimal_32_karakter_bebas
```

**Konfigurasi Frontend (`frontend/.env.local`):**
```bash
cp frontend/.env.example frontend/.env.local
nano frontend/.env.local
```
Isi seperti berikut:
```env
BACKEND_URL=http://127.0.0.1:4000
NEXT_PUBLIC_API_URL=https://udkaryahidup.my.id
NEXT_PUBLIC_SITE_URL=https://udkaryahidup.my.id
```

### Langkah 4: Install, Build, & Jalankan dengan PM2
```bash
cd /var/www/ud-karya-hidup
npm run install:all
npm run build

pm2 start npm --name "karya-hidup-backend" --prefix backend -- start
pm2 start npm --name "karya-hidup-frontend" --prefix frontend -- start
pm2 save
pm2 startup
```

### Langkah 5: Hubungkan Domain & Aktifkan HTTPS (Nginx + Certbot)
Buat konfigurasi Nginx:
```bash
nano /etc/nginx/sites-available/ud-karya-hidup
```
Isi file tersebut:
```nginx
server {
    listen 80;
    server_name udkaryahidup.my.id www.udkaryahidup.my.id;

    client_max_body_size 10M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```
Aktifkan konfigurasi & pasang SSL HTTPS gratis:
```bash
ln -s /etc/nginx/sites-available/ud-karya-hidup /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

certbot --nginx -d udkaryahidup.my.id -d www.udkaryahidup.my.id
```

---

## Opsi 2 (Frontend Gratis di Vercel + Backend di Railway)

Cocok kalau uang 80rb hanya ingin dipakai untuk **beli domain** atau **paket Railway Hobby ($5/bln)**:
1. **Deploy Backend di Railway (`https://railway.app`)**:
   - Buat project baru → pilih repo `UD_KARYA_HIDUP` → **Root Directory**: `backend`.
   - **Build Command**: `npm install && npm run build` | **Start Command**: `npm start`.
   - Tambahkan **Volume** di menu Service → Mount Path `/app/data` (atau atur `ADMIN_DATA_DIR=/data` & `UPLOADS_DIR=/data/uploads` di Volume `/data`) agar data & foto upload tidak hilang.
   - Isi Variables (`GEMINI_API_KEY`, `GEMINI_MODEL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SECRET`, `FRONTEND_ORIGIN=https://nama-app.vercel.app`).
   - Generate domain publik Railway (mis. `https://backend-xxx.up.railway.app`).
2. **Deploy Frontend di Vercel (`https://vercel.com`)**:
   - Import repo `UD_KARYA_HIDUP` → **Root Directory**: `frontend`.
   - Isi Environment Variables:
     - `BACKEND_URL=https://backend-xxx.up.railway.app`
     - `NEXT_PUBLIC_API_URL=https://backend-xxx.up.railway.app`
     - `NEXT_PUBLIC_SITE_URL=https://nama-app.vercel.app` (atau domain custom kamu)
   - Klik **Deploy**.

---

## Agar Website Bisa Dicari di Google

1. Pastikan `NEXT_PUBLIC_SITE_URL` sudah memakai domain resmi HTTPS (mis. `https://udkaryahidup.my.id`).
2. Buka **[Google Search Console](https://search.google.com/search-console)** menggunakan akun Google:
   - Tambahkan properti dengan domain kamu dan lakukan verifikasi kepemilikan (via TXT DNS record di panel domain).
   - Buka menu **Sitemaps**, lalu submit: `sitemap.xml` (website ini sudah otomatis menyediakan `/sitemap.xml` dan `/robots.txt`).
   - Gunakan fitur **URL Inspection** pada halaman utama lalu klik **Request Indexing** agar cepat muncul di hasil pencarian Google.
3. *(Sangat Disarankan)* Daftarkan juga usaha di **Google Business Profile** (Google Maps) dan tautkan URL website ke profil tersebut agar saat orang mencari *"Pabrik Beras UD Karya Hidup Ponorogo"*, website dan peta lokasinya langsung muncul di halaman pertama Google.
