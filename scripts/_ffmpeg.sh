# Busca ffmpeg: primero el del sistema, si no el de node_modules (ffmpeg-static).
if command -v ffmpeg >/dev/null 2>&1; then FFMPEG=ffmpeg
else FFMPEG="$(node -e "process.stdout.write(require('ffmpeg-static'))")"; fi
