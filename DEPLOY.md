# UD Karya Hidup di Vercel dan Supabase

Satu proyek Vercel menjalankan Next.js dan API Express di `/api/*`. Supabase menyimpan akun, produk, transaksi, dan foto. Laptop boleh mati setelah deploy.

**Biaya untuk situs jualan** — [Ketentuan Vercel bagian Hobby Plan](https://vercel.com/legal/terms) membatasi Hobby untuk penggunaan pribadi atau nonkomersial. Untuk toko ini gunakan [Pro](https://vercel.com/pricing), mulai US$20 per bulan ditambah pemakaian ekstra. Cek biaya sebelum berlangganan. Domain sendiri opsional.

**Kalau sudah punya Supabase untuk toko ini**, gunakan proyek yang sama dan langsung ke langkah 2. Tidak perlu menjalankan ulang SQL. Buat cadangan data dan foto secara berkala.

## 1. Buat database gratis

1. Buka [Supabase Dashboard](https://supabase.com/dashboard) → **Continue with GitHub** → **Authorize Supabase** jika diminta.
2. Jika diminta membuat organisasi, pilih **New organization**, nama **UD Karya Hidup**, paket **Free** → **Create organization**.
3. Klik **New project**. Pilih organisasi tadi. Isi **Name** dengan `ud-karya-hidup`. Klik **Generate a password** dan simpan di pengelola password. Password ini khusus database.
4. Pilih **Singapore** bila tersedia, atau region terdekat. Biarkan Data API aktif. Klik **Create new project** dan tunggu sampai siap.
5. Di VS Code buka [supabase/setup.sql](supabase/setup.sql) → klik dalam file → **Ctrl+A → Ctrl+C**. Gunakan proyek Supabase baru khusus situs ini karena SQL memasang pemicu pembuatan profil untuk seluruh akun baru di proyek tersebut.
6. Di Supabase buka **SQL Editor** di kiri → **New query** atau **+** → **Ctrl+V → Run**. Jika muncul peringatan, cek lagi proyek yang dipilih sebelum menyetujui. Tunggu **Success**.
7. Cek **Table Editor → kh_produk**. Harus ada tiga produk. Tabel lain bernama `kh_pembeli`, `kh_transaksi`, dan `kh_urutan`. Di **Storage → Buckets** harus ada `kh-produk`. Gunakan bucket publik ini hanya untuk foto katalog dan galeri pabrik.

SQL menyiapkan data awal. Akun, harga yang pernah diubah di panel lokal, transaksi dan foto unggahan laptop tidak otomatis dipindahkan. Periksa harga dan siapkan pemindahan data asli sebelum dipakai jualan. Menjalankan ulang SQL memasukkan kembali produk bawaan yang pernah dihapus.

## 2. Siapkan login dan kunci

- **Authentication → Providers / Sign In → Email**. Aktifkan email dan pendaftaran akun. Pembeli mengisi email saat daftar, lalu masuk dengan username. Admin tetap masuk di `/admin/login` dengan username `admin`.
- Untuk tes awal, biarkan **Confirm email** aktif dan gunakan email anggota tim Supabase. Untuk menerima pembeli umum dengan email terverifikasi, sambungkan layanan pengirim email lewat **Authentication → SMTP Settings**. [Pengirim bawaan Supabase](https://supabase.com/docs/guides/auth/testing-auth-flows) hanya mengirim ke tim dan kuotanya terbatas.
- Jika memilih daftar langsung tanpa verifikasi email, buka **Authentication → Sign In / Providers → Confirm email** → matikan → **Save**. Siapa pun bisa mendaftar memakai alamat email orang lain. Jangan mengandalkan email itu sebagai bukti identitas. Opsi ini tidak memerlukan SMTP untuk daftar.
- Klik **Connect** untuk melihat **Project URL**. Buka **Project Settings → API Keys** untuk [publishable key dan secret key](https://supabase.com/docs/guides/getting-started/api-keys). Untuk migrasi, buat **New secret key** bernama `vercel-api` agar kunci hosting lama bisa dicabut terpisah. Biarkan tab Supabase terbuka.

Jangan kirim password, secret key, kode verifikasi, isi file .env, atau screenshot berisi kunci ke chat atau GitHub.

## 3. Hubungkan GitHub dan Vercel

1. Jika repo masih terhubung ke Netlify, [hentikan build otomatis](https://docs.netlify.com/build/configure-builds/stop-or-activate-builds/) sebelum push. Buka **Project configuration → Developer settings → Continuous deployment → Build settings → Configure → Build status → Stopped builds**. Versi terakhir masih bisa diakses selama migrasi.
2. Pastikan perubahan sudah masuk ke [branch main di GitHub](https://github.com/fathurnaufal24/UD_KARYA_HIDUP). Cek file `frontend/vercel.json` dan `frontend/pages/api/[...path].mjs`. Jika perubahan masih di laptop, jalankan perintah berikut dari folder utama setelah meninjau file yang akan dikirim.

```bash
git status --short
git add -A
git diff --cached --stat
git commit -m "Deploy Next.js and Express on Vercel"
git push origin main
```

3. Masuk ke [Vercel New Project](https://vercel.com/new) dengan GitHub. Pilih tim Pro. Di **Import Git Repository**, klik **Import** pada `fathurnaufal24/UD_KARYA_HIDUP`. Jika repo belum terlihat, izinkan aplikasi GitHub Vercel mengakses repo ini.
4. Pilih **Framework Preset** Next.js, **Root Directory** `frontend`, branch produksi `main`, Node.js **24.x**. Aktifkan [Include source files outside of the Root Directory in the Build Step](https://vercel.com/docs/monorepos/monorepo-faq) supaya `../backend` ikut terbaca. Jika opsi baru muncul sesudah impor, periksa **Settings → Build and Deployment** lalu deploy ulang.
5. Biarkan override **Build Command**, **Install Command**, dan **Output Directory** mati. [frontend/vercel.json](frontend/vercel.json) sudah menjalankan instalasi dan kompilasi backend sebelum build Next.js. Biarkan [System Environment Variables](https://vercel.com/docs/environment-variables/system-environment-variables) aktif untuk deteksi domain.
6. Isi **Environment Variables** berikut untuk **Production**. Gunakan nilai tanpa tanda petik. Jika proyek sudah dibuat, buka **Settings → Environment Variables**. Pisahkan data dan kunci untuk Preview jika diperlukan.

| Key | Value |
| --- | --- |
| `SUPABASE_URL` | Project URL lengkap seperti `https://xxxxx.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | Nilai yang diawali `sb_publishable_` |
| `SUPABASE_SECRET_KEY` | Nilai rahasia yang diawali `sb_secret_` |
| `ADMIN_PASSWORD` | Password admin baru, acak, minimal 12 karakter |
| `ADMIN_SECRET` | Kunci acak berbeda, minimal 32 karakter. Gunakan generator pengelola password. |
| `COOKIE_SECURE` | `true` |

Jangan gunakan awalan `NEXT_PUBLIC_` untuk rahasia. Kosongkan `BACKEND_URL`, `NEXT_PUBLIC_API_URL`, `FRONTEND_ORIGIN` dan `NEXT_PUBLIC_SITE_URL` saat impor pertama. Pengaturan localhost di contoh file lokal akan membuat koneksi produksi gagal. Chatbot bawaan aktif tanpa kunci. Untuk Gemini, isi `GEMINI_API_KEY` dan `GEMINI_MODEL` sesuai akun dan anggaran.

7. Klik **Deploy**. Tunggu status **Ready**. Salin URL **Production** yang tetap, misalnya `https://ud-karya-hidup.vercel.app` jika tersedia. Gunakan alamat yang tampil di dashboard. Setiap selesai mengubah variabel, buka **Deployments → … → Redeploy**.
8. Di Supabase buka **Authentication → URL Configuration → Site URL**, masukkan URL produksi dan klik **Save**. Jika memakai konfirmasi email, setelah verifikasi pembeli masuk kembali dengan username dan password.
9. Untuk menonaktifkan [Vercel Toolbar di produksi](https://vercel.com/docs/vercel-toolbar/in-production-and-localhost/add-to-production), buka **Settings → General → Vercel Toolbar → Production Deployments → Off → Save**. Jika diubah, deploy ulang. Cek tampilan pengunjung lewat jendela privat.

## 4. Uji URL produksi

Buka URL produksi di HP dan tambahkan akhiran berikut.

| Alamat | Yang harus terlihat |
| --- | --- |
| `/api/health` | status ok dan storage supabase. Ini mengecek konfigurasi. |
| `/api/produk` | Data produk dari database. Ini menguji koneksi Supabase. |
| `/admin/login` | Masuk sebagai admin, coba tambah produk dan foto JPG/PNG/WEBP maksimal 4 MB. Pastikan terlihat di /produk. |
| `/admin/galeri` | Pastikan enam foto tampil dan sesuai dengan `/tentang#galeri`. Unggahan baru disimpan di `kh-produk/galeri/` tanpa migrasi SQL. |
| `/admin/transaksi` | Tambah transaksi uji, cek nomor dan cetak. Bersihkan data uji. |
| `/daftar` dan `/login` | Di jendela privat, daftar pembeli dan coba keluar lalu masuk lagi. |
| `/pesan` | Isi pesanan dan periksa teks WhatsApp. Pencatatan transaksi admin tetap terpisah. |
| `/robots.txt` dan `/sitemap.xml` | Harus memakai alamat HTTPS situs, tanpa localhost. |

Coba chatbot, nomor WhatsApp, peta, harga dan tautan marketplace. Data dan foto harus tetap ada setelah deploy ulang.

### Cek Gemini di produksi

1. Buka `/api/chat/status`. Jika tampil `"mode":"assistant"` dan `"model":"built-in"`, server belum membaca kunci Gemini atau masih memakai nilai contoh. File `backend/.env` hanya dipakai di laptop.
2. Di Vercel buka **Settings → Environment Variables**. Tambahkan `GEMINI_API_KEY` untuk **Production** dengan kunci dari [Google AI Studio](https://aistudio.google.com/apikey). Biarkan `GEMINI_MODEL` kosong untuk memakai [gemini-3.5-flash-lite](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite) atau pilih model yang tersedia di akun. Simpan dan [deploy ulang](https://vercel.com/docs/environment-variables/managing-environment-variables).
3. Status `"mode":"gemini"` hanya berarti konfigurasi kunci terdeteksi. Untuk memastikan Gemini menjawab, buka beranda, tekan **F12 → Network**, kirim pertanyaan, lalu pilih permintaan **POST /api/chat → Response**. Pastikan respons itu berisi `"mode":"gemini"`. Jika masih `"assistant"`, cek **Logs** di Vercel untuk kegagalan koneksi, kuota, model, atau kunci.

- **503 pada health** — cek tiga variabel Supabase, panjang password dan secret admin. Deploy ulang.
- **Health berhasil tetapi produk gagal** — cek tabel, URL, secret key dari proyek yang sama, status Supabase dan **Logs** di proyek Vercel.
- **404 pada /api** — pastikan Root Directory berisi `frontend`, variabel sistem aktif, dan log build menampilkan `/api/[...path]`.
- **Gagal daftar** — cek pengaturan email tahap 2 dan log Authentication. Periksa juga apakah alamat atau username sudah dipakai.

Setelah tes berhasil dan domain sudah berpindah jika ada, nonaktifkan situs lama. Cabut kunci Supabase khusus hosting lama setelah memastikan tidak ada layanan lain yang memakainya.

## 5. Pasang domain sendiri jika diperlukan

1. Buka [Rumahweb](https://www.rumahweb.com/domain-murah/) → ketik `udkaryahidup.my.id` → **Cek Domain**. Ketersediaannya belum dipastikan. Alternatifnya `karyahidupponorogo.my.id`.
2. Pilih pembelian domain saja dan cek harga awal, perpanjangan, pajak, serta ejaan sebelum membayar. Jika sudah punya domain, langsung ke langkah berikutnya.
3. Di proyek Vercel buka [Domains → Add Domain](https://vercel.com/docs/domains/working-with-domains/add-a-domain) dan masukkan domain. Tambahkan juga versi `www` jika dipakai dan pilih alamat utama.
4. Di penyedia DNS, misalnya [Clientzone Rumahweb](https://clientzone.rumahweb.com/) → **Domains → Manage → DNS Management**, pasang record persis sesuai petunjuk Vercel. Ganti record web lama yang bertentangan. Pertahankan record email dan verifikasi lainnya.
5. Tunggu DNS terverifikasi dan HTTPS aktif. Di Vercel, isi `NEXT_PUBLIC_SITE_URL` untuk Production dengan URL utama lengkap berawalan `https://` tanpa garis miring terakhir. Perbarui **Site URL** Supabase, deploy ulang, lalu ulangi tes langkah 4.

## 6. Daftarkan ke Google

1. Buka [Google Search Console](https://search.google.com/search-console) → **Tambahkan properti → Domain**. Isi nama domain tanpa https dan tanpa www. Klik **Lanjutkan**.
2. Salin TXT lengkap `google-site-verification=...`. Di Rumahweb → **DNS Management → Add Record → TXT**, pilih domain utama dan isi nilai tadi → **Save**. Kembali ke Google → **Verifikasi**. Bila belum terbaca, tunggu dan ulangi. [Biarkan TXT tetap terpasang](https://support.google.com/webmasters/answer/9008080?hl=id).
3. Klik **Peta Situs / Sitemaps** → masukkan alamat lengkap seperti `https://udkaryahidup.my.id/sitemap.xml` memakai domain utama yang sebenarnya → **Kirim**. Cek status **Berhasil**.
4. Pilih **Inspeksi URL** → tempel alamat beranda → **Uji URL aktif → Minta pengindeksan**. Ulangi untuk /produk, /tentang dan /kontak. [Google bisa perlu beberapa hari sampai beberapa minggu](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl). Pengindeksan dan peringkat tidak dijamin.
5. Cari UD Karya Hidup di Maps. Jika memenuhi syarat, [klaim profil bisnis yang ada atau buat profil](https://support.google.com/business/answer/2911778?hl=id). Cantumkan website, alamat, jam, telepon, dan foto asli. Hindari profil ganda.
