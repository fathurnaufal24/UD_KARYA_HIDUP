# UD Karya Hidup di Netlify dan Supabase

**Mulai dari Supabase. Beli domain setelah situs gratis lolos tes di langkah 4.** Laptop boleh mati. Satu proyek Netlify menjalankan Next.js dan API Express. Supabase menyimpan akun, produk, transaksi, dan foto. Tidak perlu VPS, Docker, kartu untuk membeli hosting, atau dua proyek Netlify.

[Netlify Free](https://www.netlify.com/platform/) mengizinkan situs usaha. [Kuota bulanan](https://www.netlify.com/pricing/) yang habis bisa membuat situs dijeda. [Supabase Free](https://supabase.com/pricing) bisa menjeda proyek setelah seminggu tidak aktif. Jika itu terjadi, buka dashboard Supabase dan klik **Restore**. Buat cadangan data dan foto secara berkala. Kedua paket gratis ini tidak menjamin layanan tanpa gangguan.

## 1. Buat database gratis

1. Buka [Supabase Dashboard](https://supabase.com/dashboard) → **Continue with GitHub** → **Authorize Supabase** jika diminta.
2. Jika diminta membuat organisasi, pilih **New organization**, nama **UD Karya Hidup**, paket **Free** → **Create organization**.
3. Klik **New project**. Pilih organisasi tadi. Isi **Name** dengan `ud-karya-hidup`. Klik **Generate a password** dan simpan di pengelola password. Password ini khusus database.
4. Pilih **Singapore** bila tersedia, atau region terdekat. Biarkan Data API aktif. Klik **Create new project** dan tunggu sampai siap.
5. Di VS Code buka [supabase/setup.sql](supabase/setup.sql) → klik dalam file → **Ctrl+A → Ctrl+C**. Gunakan proyek Supabase baru khusus situs ini karena SQL memasang pemicu pembuatan profil untuk seluruh akun baru di proyek tersebut.
6. Di Supabase buka **SQL Editor** di kiri → **New query** atau **+** → **Ctrl+V → Run**. Jika muncul peringatan, cek lagi proyek yang dipilih sebelum menyetujui. Tunggu **Success**.
7. Cek **Table Editor → kh_produk**. Harus ada tiga produk. Tabel lain bernama `kh_pembeli`, `kh_transaksi`, dan `kh_urutan`. Di **Storage → Buckets** harus ada `kh-produk`. Hanya foto katalog yang boleh masuk bucket publik ini.

SQL menyiapkan data awal. Akun, harga yang pernah diubah di panel lokal, transaksi dan foto unggahan laptop tidak otomatis dipindahkan. Periksa harga dan siapkan pemindahan data asli sebelum dipakai jualan. Menjalankan ulang SQL memasukkan kembali produk bawaan yang pernah dihapus.

## 2. Siapkan login dan kunci

- **Authentication → Providers / Sign In → Email**. Aktifkan email dan pendaftaran akun. Pembeli mengisi email saat daftar, lalu masuk dengan username. Admin tetap masuk di `/admin/login` dengan username `admin`.
- Untuk tes awal, biarkan **Confirm email** aktif dan gunakan email anggota tim Supabase. Untuk menerima pembeli umum dengan email terverifikasi, sambungkan layanan pengirim email lewat **Authentication → SMTP Settings**. [Pengirim bawaan Supabase](https://supabase.com/docs/guides/auth/testing-auth-flows) hanya mengirim ke tim dan kuotanya terbatas.
- Jika memilih daftar langsung tanpa verifikasi email, buka **Authentication → Sign In / Providers → Confirm email** → matikan → **Save**. Siapa pun bisa mendaftar memakai alamat email orang lain. Jangan mengandalkan email itu sebagai bukti identitas. Opsi ini tidak memerlukan SMTP untuk daftar.
- Klik **Connect** untuk melihat **Project URL**. Buka **Project Settings → API Keys** untuk [publishable key dan secret key](https://supabase.com/docs/guides/getting-started/api-keys). Bila perlu klik **New secret key**, beri nama `netlify-api`, lalu simpan. Biarkan tab Supabase terbuka.

Jangan kirim password, secret key, kode verifikasi, isi file .env, atau screenshot berisi kunci ke chat atau GitHub.

## 3. Publikasikan di Netlify

1. Cek [repository GitHub](https://github.com/fathurnaufal24/UD_KARYA_HIDUP) pada branch **main**. Pastikan sudah ada `netlify.toml` dan `supabase/setup.sql`.
2. Buka [Netlify](https://app.netlify.com/) → masuk dengan **GitHub** → pilih paket **Free**. Di dashboard klik **Add new project → Import a Git repository** atau **Import an existing project → GitHub**.
3. Pilih **UD_KARYA_HIDUP**. Jika tidak terlihat, klik **Configure Netlify on GitHub**, izinkan repo ini dan kembali ke Netlify.
4. Branch **main**, nama proyek `ud-karya-hidup` jika tersedia. Ikuti [netlify.toml](netlify.toml) di root repo. Base directory `frontend`, publish directory `.next` relatif terhadap base. Biarkan package directory kosong. Build command yang benar memuat `../backend` dan `--webpack`. Jangan ganti dengan perintah build frontend saja.
5. Buka **Environment variables → Add a variable**. Jika sudah telanjur deploy, masuk **Project configuration → Environment variables → Add a variable → Add a single variable**. Masukkan nilai satu per satu tanpa tanda petik. Pastikan nilai tersedia bagi Functions di production.

| Key | Value |
| --- | --- |
| `SUPABASE_URL` | Project URL lengkap seperti `https://xxxxx.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | Nilai yang diawali `sb_publishable_` |
| `SUPABASE_SECRET_KEY` | Nilai rahasia yang diawali `sb_secret_` |
| `ADMIN_PASSWORD` | Password admin baru, acak, minimal 12 karakter |
| `ADMIN_SECRET` | Kunci acak berbeda, minimal 32 karakter. Gunakan generator pengelola password. |
| `COOKIE_SECURE` | `true` |

Jangan memakai awalan NEXT_PUBLIC untuk rahasia. Jangan isi BACKEND_URL atau NEXT_PUBLIC_API_URL dengan localhost. Website memakai URL Netlify secara otomatis. Chatbot bawaan aktif tanpa kunci. Bila ingin Gemini tambahkan GEMINI_API_KEY dan GEMINI_MODEL yang tersedia di akun setelah mengecek kuota dan harga.

6. Klik **Deploy project**. Setelah mengubah variabel, klik **Deploys → Trigger deploy → Deploy project**. Tunggu status **Published**. Salin alamat HTTPS yang berakhir dengan `.netlify.app`.
7. Di Supabase klik **Authentication → URL Configuration → Site URL**, tempel alamat HTTPS tadi → **Save**. Jika memakai konfirmasi email, setelah verifikasi pembeli masuk kembali dengan username dan password.

## 4. Uji sebelum keluar uang

Di HP dengan data seluler, buka alamat Netlify dan tambahkan akhiran berikut.

| Alamat | Yang harus terlihat |
| --- | --- |
| `/api/health` | status ok dan storage supabase. Ini mengecek konfigurasi. |
| `/api/produk` | Data produk dari database. Ini menguji koneksi Supabase. |
| `/admin/login` | Masuk sebagai admin, coba tambah produk dan foto JPG/PNG/WEBP maksimal 4 MB. Pastikan terlihat di /produk. |
| `/admin/transaksi` | Tambah transaksi uji, cek nomor dan cetak. Bersihkan data uji. |
| `/daftar` dan `/login` | Di jendela privat, daftar pembeli dan coba keluar lalu masuk lagi. |
| `/pesan` | Isi pesanan dan periksa teks WhatsApp. Pencatatan transaksi admin tetap terpisah. |
| `/robots.txt` dan `/sitemap.xml` | Harus memakai alamat HTTPS situs, tanpa localhost. |

Coba chatbot, nomor WhatsApp, peta, harga dan tautan marketplace. Data dan foto harus tetap ada setelah deploy ulang. Jika memakai Gemini, jawaban asisten lokal saja belum membuktikan koneksi Gemini.

- **503 pada health** — cek tiga variabel Supabase, panjang password dan secret admin. Deploy ulang.
- **Health berhasil tetapi produk gagal** — cek tabel, URL, secret key dari proyek yang sama, status Supabase dan **Logs & Metrics → Functions → api**.
- **404 pada /api** — pastikan Netlify membaca netlify.toml dan di daftar Functions ada api. Cek log build backend.
- **Gagal daftar** — cek pengaturan email tahap 2 dan log Authentication. Periksa juga apakah alamat atau username sudah dipakai.

## 5. Beli domain setelah tes lolos

1. Buka [Rumahweb](https://www.rumahweb.com/domain-murah/) → ketik `udkaryahidup.my.id` → **Cek Domain**. Ketersediaannya belum dipastikan. Alternatifnya `karyahidupponorogo.my.id`.
2. Klik **Daftar → Lanjut → Beli Domain Saja**. Pilih 1 tahun. Lewati penawaran hosting, email dan SSL berbayar. [Acuan harga Rumahweb](https://blog.rumahweb.com/domain-my-id/) Rp12.000 tahun pertama dan Rp25.000 perpanjangan per tahun. Cek total akhir, pajak dan biaya pembayaran sebelum memakai anggaran Rp80.000.
3. Lengkapi data pemilik dan email aktif. Bayar hanya jika ejaan dan harga sesuai. Verifikasi email, tunggu domain aktif dan simpan pengingat perpanjangan tahunan.
4. Di Netlify pilih proyek → **Domain management → Production domains → Add a domain → Add a domain you already own** → ketik domain → **Verify → Add domain**. Klik **Pending DNS verification** untuk melihat record yang dibutuhkan.
5. Di [Clientzone Rumahweb](https://clientzone.rumahweb.com/) klik **Domains → Manage → DNS Management**. Aktifkan DNS jika diminta. Untuk domain baru dengan DNS Rumahweb, klik **Add Record**. Salin nilai persis dari Netlify. [Panduan DNS Rumahweb](https://www.rumahweb.com/journal/cara-setting-dns-domain-rumahweb/).
6. Biasanya untuk [DNS eksternal Netlify](https://docs.netlify.com/manage/domains/configure-domains/configure-external-dns/) ada record apex untuk domain utama (kolom domain kosong atau @ sesuai panel) dan CNAME untuk www menuju nama-proyek.netlify.app tanpa https. Jika tidak ada ALIAS, gunakan nilai A yang disarankan Netlify. Pertahankan record email dan verifikasi yang sudah digunakan.
7. Kembali ke Netlify → **Verify DNS configuration**. Tunggu DNS dan sertifikat HTTPS aktif. Tetapkan satu domain utama. Di **Environment variables** tambahkan `NEXT_PUBLIC_SITE_URL` berisi URL utama persis dengan https, tanpa garis miring terakhir. Ganti juga **Site URL** di Supabase. Deploy ulang dan ulangi tes tahap 4.

## 6. Daftarkan ke Google

1. Buka [Google Search Console](https://search.google.com/search-console) → **Tambahkan properti → Domain**. Isi nama domain tanpa https dan tanpa www. Klik **Lanjutkan**.
2. Salin TXT lengkap `google-site-verification=...`. Di Rumahweb → **DNS Management → Add Record → TXT**, pilih domain utama dan isi nilai tadi → **Save**. Kembali ke Google → **Verifikasi**. Bila belum terbaca, tunggu dan ulangi. [Biarkan TXT tetap terpasang](https://support.google.com/webmasters/answer/9008080?hl=id).
3. Klik **Peta Situs / Sitemaps** → masukkan alamat lengkap seperti `https://udkaryahidup.my.id/sitemap.xml` memakai domain utama yang sebenarnya → **Kirim**. Cek status **Berhasil**.
4. Pilih **Inspeksi URL** → tempel alamat beranda → **Uji URL aktif → Minta pengindeksan**. Ulangi untuk /produk, /tentang dan /kontak. [Google bisa perlu beberapa hari sampai beberapa minggu](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl). Pengindeksan dan peringkat tidak dijamin.
5. Cari UD Karya Hidup di Maps. Jika memenuhi syarat, [klaim profil bisnis yang ada atau buat profil](https://support.google.com/business/answer/2911778?hl=id). Cantumkan website, alamat, jam, telepon, dan foto asli. Hindari profil ganda.
