#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p out
# Ambil isi terbaru file sumber yang dilacak Git, termasuk perubahan lokal.
# Jangan ikutkan konfigurasi rahasia, data pembeli, transaksi, atau unggahan.
{
  printf '%s\0' Dockerfile .dockerignore compose.yaml deploy/pasang.sh
  git ls-files -z -- backend/src backend/package.json backend/package-lock.json \
    backend/tsconfig.json frontend/app frontend/lib frontend/public \
    frontend/package.json frontend/package-lock.json frontend/tsconfig.json \
    frontend/next.config.ts frontend/postcss.config.mjs
} | tar -czf out/ud-karya-hidup.tar.gz --null -T -
echo 'Paket siap di out/ud-karya-hidup.tar.gz'
