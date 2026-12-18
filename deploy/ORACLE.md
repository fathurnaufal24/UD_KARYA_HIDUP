# UD Karya Hidup online dengan anggaran awal Rp80.000

**Mulai dari langkah 1, simpan uang dulu.** Kita jalankan website Next.js dan API Express di satu mesin virtual (VM) di Oracle. Laptop boleh mati. Cloudflare Tunnel menghubungkan domain ke website lewat HTTPS. Login, admin, katalog, upload foto, transaksi, pesanan WhatsApp dan chatbot tetap ada.

| Kebutuhan | Biaya yang perlu dicek |
| --- | --- |
| [Oracle Always Free](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm) | Rp0 selama memenuhi batas gratis. Kuota VM bisa habis dan Oracle bisa menarik VM yang dianggap menganggur selama tujuh hari. Tidak ada jaminan selalu online. |
| [Cloudflare Tunnel](https://developers.cloudflare.com/tunnel/) dan Google Search Console | Pilih paket Free. |
| [Domain .my.id di Rumahweb](https://blog.rumahweb.com/domain-my-id/) | Acuan Rp12.000 untuk pendaftaran dan Rp25.000 untuk perpanjangan setahun. Cek harga akhir termasuk pajak dan biaya pembayaran. |
| Chatbot | Asisten bawaan berfungsi tanpa biaya API. Gemini perlu kunci API dan kuota tersendiri. |

Dengan harga acuan, sisa tahun pertama Rp68.000 sebelum pajak dan biaya lain. Sisihkan uang perpanjangan domain. Kalau sama sekali tidak mau biaya tahunan, lewati pembelian domain sampai siap memperpanjang. [Vercel Hobby](https://vercel.com/legal/terms) dibatasi untuk penggunaan pribadi atau nonkomersial. Website ini dipakai jualan.

## 1. Daftar dan buat server gratis

1. Buka [Oracle Cloud Free Tier](https://www.oracle.com/cloud/free/) → **Start for free**. Isi identitas dan email, lalu buka email verifikasi. Pilih Indonesia sebagai negara jika sesuai data pemilik akun.
2. Pilih **Home Region** yang dekat dan tersedia saat daftar. Pilih dengan hati-hati karena region utama tidak bisa diganti. Ikuti verifikasi akun. [Oracle memerlukan kartu yang didukung](https://www.oracle.com/cloud/free/faq/) dan bisa menahan saldo sementara. Jika kartu tidak diterima, berhenti sebelum membeli domain. Jangan kirim nomor kartu, OTP, atau kunci privat ke chat.
3. Masuk [OCI Console](https://cloud.oracle.com/) dan pilih **Home Region**. Cari **Virtual Cloud Networks**. Kalau sudah ada jaringan dengan public subnet dan internet gateway, pakai itu. Jika belum, klik **Start VCN Wizard → Create VCN with Internet Connectivity → Start VCN Wizard**. Beri nama `karya-net`, pilih compartment akun, biarkan nilai jaringan bawaan, klik **Next → Create**. [Panduan jaringan Oracle](https://docs.oracle.com/en-us/iaas/Content/Compute/Tasks/launchinginstance.htm).
4. Klik **☰ → Compute → Instances → Create instance**. Pakai pengaturan berikut untuk satu VM baru pada akun yang belum memakai kuota gratis.

   | Bagian | Pilihan |
   | --- | --- |
   | Name | `karya-hidup` |
   | Image → Change image | Canonical Ubuntu **24.04 LTS** untuk Arm, tanpa lisensi berbayar |
   | Shape → Change shape | **Ampere → VM.Standard.A1.Flex** dengan **1 OCPU dan RAM 6 GB** |
   | Networking | Jaringan dari langkah 3 → **Public subnet** → aktifkan **Assign a public IPv4 address** |
   | Add SSH keys | **Generate a key pair for me → Save private key**. Simpan sebagai `karya.key` di Downloads laptop. Simpan juga kunci publik jika ditawarkan. |
   | Boot volume | Bawaan sekitar 47–50 GB. Jangan tambahkan disk atau layanan berbayar. |

5. Pastikan **Always Free-eligible** dan pemakaian total berada dalam kuota, termasuk disk. Kalau ada biaya yang tidak dipahami, jangan klik Create. Kredit percobaan 30 hari bisa habis. Tidak perlu upgrade ke Pay As You Go.
6. Klik **Create**. Tunggu **Running**, lalu salin **Public IP address**. Jika muncul **Out of host capacity**, coba availability domain lain di region yang sama jika tersedia atau ulangi nanti. Jangan ganti ke paket berbayar. [Contoh layar pembuatan VM](https://docs.oracle.com/en/learn/first-oci-linux-instance/).

**Patokan berhasil** — status Running, punya IP publik dan file kunci privat. Izinkan SSH TCP 22 dari IP internet laptop jika diperlukan. Untuk jalur ini port 3000 dan 4000 tidak perlu dibuka ke internet.

## 2. Kirim proyek dari laptop Ubuntu

Di VS Code buka folder `ud-karya-hidup` → **Terminal → New Terminal**. Ganti teks `IP_PUBLIK_ORACLE` dengan IP dari langkah 1. Pastikan nama file kunci sama persis.

```bash
IP=IP_PUBLIK_ORACLE
KUNCI="$HOME/Downloads/karya.key"
chmod 600 "$KUNCI"
bash deploy/paket.sh
scp -i "$KUNCI" out/ud-karya-hidup.tar.gz "ubuntu@$IP:~/"
ssh -i "$KUNCI" "ubuntu@$IP"
```

Saat pertama terhubung, cocokkan identitas server dan fingerprint SSH sebelum mengetik `yes`. Jika muncul `Permission denied (publickey)`, cek file private key dan username `ubuntu`. File `.pub` adalah kunci publik.

Paket berisi kode lokal dan aset yang dilacak Git. Tidak perlu push ke GitHub. Bila menambah file sumber baru, pastikan sudah dilacak Git sebelum membuat paket. Paket **tidak membawa** file .env laptop, akun, perubahan produk dari panel lokal, transaksi atau foto unggahan. Server baru dimulai dengan katalog bawaan. Jangan masukkan transaksi contoh ke situs usaha. Jika ada data asli yang perlu dipindah, siapkan migrasi dan cek data sebelum menerima pelanggan.

## 3. Uji server sebelum beli domain

Setelah prompt terminal menjadi `ubuntu@...`, jalankan di **server Oracle**. Perintah ini untuk VM Ubuntu 24.04 baru. [Docker Compose v2 tersedia untuk ARM64 di Ubuntu](https://packages.ubuntu.com/noble/arm64/docker-compose-v2).

```bash
sudo apt-get update
sudo apt-get install -y docker.io docker-buildx docker-compose-v2 curl openssl
sudo systemctl enable --now docker
mkdir -p ~/karya
cd ~/karya
tar -xzf ~/ud-karya-hidup.tar.gz
bash deploy/pasang.sh example.com
```

`example.com` hanya dipakai untuk tes internal. Skrip membuat password admin dan kunci sesi acak di `~/karya/.env`, membangun dua aplikasi, lalu mengecek API, halaman, robots dan sitemap. Build memerlukan akses internet termasuk ke npm dan Google Fonts.

- Tunggu tulisan **Tes lokal lulus**. Website belum bisa diakses publik. Jangan mencoba masuk melalui HTTP karena cookie login memerlukan HTTPS.
- Kalau gagal, cek pesan build dan jalankan `sudo docker compose ps` serta `sudo docker compose logs --tail=60` dari `~/karya`. Jangan bagikan isi .env atau log yang memuat data pribadi.
- Jika sudah berhasil, pertahankan terminal SSH ini. Untuk masuk lagi, ulangi pengisian IP dan KUNCI di laptop, jalankan perintah ssh di langkah 2 lalu `cd ~/karya`.

## 4. Beli domain saja

1. Buka [Rumahweb](https://www.rumahweb.com/domain-murah/). Ketik **udkaryahidup.my.id** tanpa https. Klik **Cari** atau **Cek Domain**. Nama ini contoh dan ketersediaannya belum dipastikan. Alternatifnya `karyahidupponorogo.my.id`.
2. Jika tersedia, pilih **Daftar → Lanjut → Beli Domain Saja**. Pilih satu tahun, lewati hosting, email, website builder dan SSL berbayar. [Panduan pembelian Rumahweb](https://blog.rumahweb.com/cara-membeli-nama-domain/).
3. Cek ejaan, harga perpanjangan, dan total akhir. Kalau sesuai anggaran, daftar dengan email yang aktif, lengkapi data pemilik dan bayar lewat metode yang tersedia. Ikuti verifikasi email dan tunggu domain aktif. Buat pengingat perpanjangan satu bulan sebelum kedaluwarsa.
4. Kembali ke **terminal server**. Ganti contoh berikut dengan domain yang benar-benar dibeli. Gunakan nama yang sama di semua langkah berikut, tanpa www.

```bash
cd ~/karya
bash deploy/pasang.sh udkaryahidup.my.id
```

Skrip mengganti domain tes dan membangun ulang frontend agar alamat di sitemap, robots, dan metadata benar. Password tetap sama. Cek lagi **Tes lokal lulus**.

## 5. Sambungkan domain ke Cloudflare

1. Masuk [Cloudflare](https://dash.cloudflare.com/) → **Domains → Onboard a domain** atau **Add a domain**. Ketik domain → **Quick scan → Continue → Free**. Periksa DNS, lanjutkan sampai muncul dua nameserver. Salin keduanya. [Panduan Cloudflare](https://developers.cloudflare.com/fundamentals/manage-domains/add-site/).
2. Untuk domain baru, buka [Clientzone Rumahweb](https://clientzone.rumahweb.com/) → **Domains → Manage → Setting → Nameserver Setting**. Ganti nameserver lama dengan dua nilai dari Cloudflare. Simpan. [Contoh layar Rumahweb](https://www.rumahweb.com/journal/cara-mengubah-nameserver-domain/). Jika domain sudah dipakai untuk email atau situs lain, salin dan cek semua record yang dibutuhkan sebelum mengganti nameserver.
3. Kembali ke Cloudflare → **Check nameservers**. Tunggu status **Active**. Perubahan DNS bisa memakan waktu. Tidak perlu menambahkan A record ke IP Oracle.

## 6. Publikasikan website

1. Di [Cloudflare](https://dash.cloudflare.com/) klik **Networking → Tunnels → Create a tunnel**. Jika diminta pilih **Cloudflared**. Beri nama `karya-hidup` → **Create Tunnel**.
2. Pilih Linux **Debian/Ubuntu ARM64** untuk VM Ampere. Salin perintah instalasi dari panel ke **terminal server Oracle**. Jalankan juga perintah **Install as a service** yang memuat token jika muncul terpisah. Token bersifat rahasia. Jangan masukkan ke GitHub atau screenshot. Tunggu **Connected/Healthy → Continue**.
3. Pilih tunnel → **Routes → Add route → Published application**. Isi **Subdomain** kosong, **Domain** pilih domain sendiri, **Path** kosong. **Service** pilih **HTTP**, alamat `127.0.0.1:3000` (jika satu kolom, isi `http://127.0.0.1:3000`). Klik **Save**. Next.js meneruskan /api dan /uploads ke backend lewat jaringan internal Docker. [Panduan resmi tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/get-started/create-remote-tunnel/).
4. Jika DNS bentrok, cek **DNS → Records**. Hanya hapus record parkir A/AAAA/CNAME untuk nama yang sama bila sudah dipastikan tidak terpakai. Jangan hapus record email atau verifikasi. Ulangi penyimpanan route.
5. Di domain Cloudflare buka **SSL/TLS → Edge Certificates**. Tunggu sertifikat Universal SSL aktif, lalu aktifkan [Always Use HTTPS](https://developers.cloudflare.com/ssl/edge-certificates/additional-options/always-use-https/). Gunakan alamat utama tanpa www. Subdomain www memerlukan konfigurasi tambahan.

## 7. Cek semua fungsi dari HP dengan data seluler

Ganti domain contoh. Di terminal server, lihat password admin secara privat dengan `cd ~/karya && grep '^ADMIN_PASSWORD=' .env`. Simpan di pengelola password. Username admin adalah `admin`.

- [ ] Buka `https://udkaryahidup.my.id/api/health`. Harus muncul `"status":"ok"`.
- [ ] Buka `/admin/login`, masuk, lihat transaksi, coba tambah produk uji dan unggah foto. Pastikan produk dan foto terlihat di `/produk`. Hapus produk uji setelah cek.
- [ ] Buka jendela privat, klik **Daftar**, buat akun uji, keluar lalu masuk lagi. Klik **Pesan** dan cek teks WhatsApp sebelum dikirim. Form ini membuka WhatsApp. Transaksi di panel dicatat terpisah oleh admin.
- [ ] Tanya chatbot “Berapa harga beras?” dan cek alamat, nomor WA, tautan marketplace, jam buka serta harga. Jika ingin Gemini, gunakan kunci dan model yang tersedia di [Google AI Studio](https://aistudio.google.com/). Cek kuota dan tarif dulu. Di server tambahkan `GEMINI_API_KEY` dan `GEMINI_MODEL` melalui `nano ~/karya/.env`. Simpan dengan Ctrl+O, Enter, Ctrl+X lalu `cd ~/karya && sudo docker compose up -d --wait`. Jawaban asisten bawaan saja belum membuktikan Gemini tersambung.
- [ ] Cek `/robots.txt` dan `/sitemap.xml`. Alamat harus HTTPS dan memakai domain asli. Tutup SSH dengan `exit`, matikan laptop dan cek kembali dari HP.

Jika Cloudflare menampilkan 502, cek di VM dengan `curl -fsS http://127.0.0.1:3000/api/health`. Jika tunnel offline, cek `sudo systemctl status cloudflared`. Kalau login gagal, pastikan alamat HTTPS sama persis dengan NEXT_PUBLIC_SITE_URL di server.

## 8. Minta Google mengindeks situs

1. Buka [Google Search Console](https://search.google.com/search-console) → pilih properti di kiri atas → **Tambahkan properti → Domain**. Isi `udkaryahidup.my.id` tanpa https dan tanpa garis miring. Klik **Lanjutkan**.
2. Pilih verifikasi DNS **TXT**. Salin seluruh nilai `google-site-verification=...`. Di Cloudflare buka domain → **DNS → Records → Add record**. Pilih **TXT**, **Name** isi `@`, **Content** isi nilai Google, **TTL** Auto → **Save**. Kembali ke Google → **Verifikasi**. Jika belum terbaca, tunggu lalu ulangi. Biarkan TXT tetap terpasang. [Panduan Google](https://support.google.com/webmasters/answer/9008080?hl=id).
3. Klik **Peta Situs / Sitemaps** → masukkan `https://udkaryahidup.my.id/sitemap.xml` → **Kirim**. Jika kolom sudah berisi awalan domain, masukkan `sitemap.xml` saja. Cek status **Berhasil**. [Panduan sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).
4. Di **Inspeksi URL**, tempel URL lengkap beranda → **Uji URL aktif → Minta pengindeksan** bila bisa diakses. Ulangi untuk `/produk`, `/tentang` dan `/kontak`. Cek status di **Pengindeksan → Halaman** atau lewat Inspeksi URL. [Google bisa perlu beberapa hari sampai beberapa minggu](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl). Tidak ada jaminan terindeks atau peringkat pertama.
5. Cari UD Karya Hidup di Google Maps. Jika bisnis memenuhi syarat, [klaim profil yang ada atau tambahkan bisnis](https://support.google.com/business/answer/2911778?hl=id), selesaikan verifikasi lalu isi alamat website, jam, telepon dan foto asli. Hindari membuat profil ganda.

## 9. Jaga data dan perbarui website

Data ada di volume Docker pada disk VM. Satu backend saja yang menulis file JSON. Jangan gunakan `docker compose down -v` karena akan menghapus volume. Kehilangan VM juga bisa berarti kehilangan data. Simpan cadangan di luar VM sesudah perubahan penting dan setiap hari ketika mulai menerima transaksi.

Di **laptop**, gunakan IP dan KUNCI dari langkah 2. Saat tidak ada admin yang mengubah data, buat cadangan pribadi berikut. Simpan juga .env dari server secara aman di pengelola rahasia.

```bash
umask 077
ARSIP="$HOME/karya-backup-$(date +%Y%m%d-%H%M%S).tar.gz"
ssh -i "$KUNCI" "ubuntu@$IP" 'cd ~/karya && sudo docker compose exec -T backend tar -czf - -C /app data uploads' > "$ARSIP" && tar -tzf "$ARSIP"
```

Jangan unggah arsip yang berisi data pribadi ke Git. Saat memperbarui kode, buat cadangan, ulangi langkah 2, lalu ekstrak paket di direktori baru di server agar file kode lama yang dihapus tidak tertinggal. Salin .env server lama dengan izin privat dan jalankan skrip pemasangan memakai domain asli. Nama proyek Compose tetap sama agar volume lama digunakan. Cek langkah 7 lagi.

Panduan lama untuk [VPS berbayar](VPS.md) disimpan terpisah.
