#!/usr/bin/env bash
# Videos decorativos en loop (mudos, livianos) + póster webp para cada uno.
set -euo pipefail
cd "$(dirname "$0")/.."
source scripts/_ffmpeg.sh
mkdir -p public/loops
for name in pan-humo cheddar ahumada; do
  "$FFMPEG" -hide_banner -loglevel error -y -i "media/$name.mp4" -an \
    -vf "scale=960:-2:flags=lanczos,unsharp=5:5:0.4" -c:v libx264 -profile:v high -pix_fmt yuv420p \
    -crf 26 -preset slow -movflags +faststart "public/loops/$name.mp4"
  "$FFMPEG" -hide_banner -loglevel error -y -ss 4 -i "media/$name.mp4" -frames:v 1 \
    -vf "scale=960:-2:flags=lanczos,unsharp=5:5:0.4" -c:v libwebp -quality 78 "public/loops/$name.webp"
  echo "✓ $name"
done
du -sh public/loops
