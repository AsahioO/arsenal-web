#!/usr/bin/env bash
# Genera el vídeo de fondo del hero y su póster a partir del original de imagen/.
# Fuente: Pexels #10551056 «Aerial View on Emirates Stadium» (Oleg Savca, licencia Pexels).
# Uso: bash scripts/video.sh
# Convención: los MP4 van a src/assets/video/ y el póster a src/assets/img/ con las mismas
# variantes que las fotos (hero-emirates-poster-<ancho>.{avif,webp}).
set -euo pipefail
cd "$(dirname "$0")/.."

SRC=imagen/emirates-drone.mp4
OUTV=src/assets/video
OUTI=src/assets/img
mkdir -p "$OUTV"

# Tramo elegido del dron: la órbita lenta con el Emirates completo en cuadro. Se reproduce
# en ping-pong (ida y vuelta) para que el bucle sea perfecto sin fundidos: el primer y el
# último fotograma coinciden.
START=16       # segundo de entrada en el original
BODY=6         # duración útil de cada pasada (s); el bucle total dura BODY × 2
STILL=3        # segundo del bucle que se usa como póster (estadio centrado)

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

# 1. Recorte + ping-pong: pasada de ida seguida de la misma pasada al revés.
ffmpeg -v error -y -ss "$START" -t "$BODY" -i "$SRC" -an \
  -filter_complex "[0:v]split[fwd][rev];[rev]reverse[r];[fwd][r]concat=n=2:v=1:a=0[v]" \
  -map "[v]" -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p -movflags +faststart "$tmp/loop.mp4"

# 2. Versiones 1080p (desktop) y 720p (reserva).
ffmpeg -v error -y -i "$tmp/loop.mp4" -vf "scale=1920:1080" \
  -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p -movflags +faststart "$OUTV/hero-emirates-1080.mp4"
ffmpeg -v error -y -i "$tmp/loop.mp4" -vf "scale=1280:720" \
  -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p -movflags +faststart "$OUTV/hero-emirates-720.mp4"

# 3. Póster (mismo fotograma para las tres anchos): AVIF + WebP.
for w in 640 1280 1920; do
  ffmpeg -v error -y -ss "$STILL" -i "$tmp/loop.mp4" -frames:v 1 -vf "scale=$w:-1" "$tmp/poster-$w.png"
  magick "$tmp/poster-$w.png" -strip -quality 50 "$OUTI/hero-emirates-poster-$w.avif"
  magick "$tmp/poster-$w.png" -strip -quality 75 "$OUTI/hero-emirates-poster-$w.webp"
done

echo "ok hero-emirates"
ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$OUTV/hero-emirates-1080.mp4" | xargs printf 'duración: %ss\n'
du -h "$OUTV"/hero-emirates-*.mp4 "$OUTI"/hero-emirates-poster-*.{avif,webp}
