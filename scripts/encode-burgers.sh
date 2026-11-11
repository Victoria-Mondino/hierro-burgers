#!/usr/bin/env bash
# Fotos del menú: media/burgers/*.jpg → public/burgers/*.webp (1200 px de ancho)
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/_ffmpeg.sh
mkdir -p public/burgers
for f in media/burgers/*.jpg media/burgers/*.png; do
  [ -e "$f" ] || continue
  name="$(basename "${f%.*}")"
  "$FFMPEG" -hide_banner -loglevel error -y -i "$f" \
    -vf "scale='min(1200,iw)':-2:flags=lanczos" -c:v libwebp -quality 80 "public/burgers/$name.webp"
  echo "✓ $name"
done
du -sh public/burgers
