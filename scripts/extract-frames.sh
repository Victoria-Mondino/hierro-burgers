#!/usr/bin/env bash
# Extrae el video principal a /public/frames/0001.webp … 0192.webp
# Uso: npm run frames  (o: bash scripts/extract-frames.sh otro-video.mp4)
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/_ffmpeg.sh

SRC="${1:-media/armado.mp4}"
OUT="public/frames"
WIDTH="${WIDTH:-1280}"
QUALITY="${QUALITY:-75}"

rm -f "$OUT"/*.webp
mkdir -p "$OUT"
"$FFMPEG" -hide_banner -loglevel error -i "$SRC" \
  -vf "scale=${WIDTH}:-2:flags=lanczos,unsharp=5:5:0.6" \
  -c:v libwebp -quality "$QUALITY" -compression_level 6 -start_number 1 \
  "$OUT/%04d.webp"

COUNT=$(ls "$OUT"/*.webp | wc -l | tr -d ' ')
echo "✓ $COUNT frames en $OUT ($(du -sh "$OUT" | cut -f1))"
echo "  Si cambió la cantidad, actualizá frames.count en src/content.js"
