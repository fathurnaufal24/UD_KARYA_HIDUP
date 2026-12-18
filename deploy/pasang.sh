#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
domain=${1:-}
if [[ ! $domain =~ ^([a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$ ]]; then
  echo 'Contoh penggunaan: bash deploy/pasang.sh udkaryahidup.my.id' >&2
  exit 1
fi

umask 077
if [[ ! -e .env ]]; then
  password=$(openssl rand -hex 16)
  secret=$(openssl rand -hex 32)
  printf 'NEXT_PUBLIC_SITE_URL=https://%s\nADMIN_PASSWORD=%s\nADMIN_SECRET=%s\n' \
    "$domain" "$password" "$secret" > .env
elif grep -qxF 'NEXT_PUBLIC_SITE_URL=https://example.com' .env; then
  sed -i "s|^NEXT_PUBLIC_SITE_URL=.*|NEXT_PUBLIC_SITE_URL=https://$domain|" .env
elif ! grep -qxF "NEXT_PUBLIC_SITE_URL=https://$domain" .env; then
  echo 'Domain berbeda. Periksa NEXT_PUBLIC_SITE_URL di .env sebelum mengganti domain.' >&2
  exit 1
fi

sudo docker compose up -d --build --wait --wait-timeout 180
url=http://127.0.0.1:3000
curl -fsS "$url/api/health" | grep -F '"status":"ok"'
for route in / /produk /kontak /tentang /login /daftar /admin/login /api/produk; do
  curl -fsS -o /dev/null "$url$route"
done
curl -fsS "$url/sitemap.xml" | grep -F "<loc>https://$domain/produk</loc>"
curl -fsS "$url/robots.txt" | grep -F "Sitemap: https://$domain/sitemap.xml"
echo "Tes lokal lulus untuk $domain. Akses publik dan login HTTPS masih perlu diuji."
