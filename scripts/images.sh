#!/usr/bin/env bash
# Genera las variantes AVIF + WebP de las fotos del sitio (Home, Legado y retratos) en src/assets/img/.
# Fuente: imagen/ (originales; no se publican). Uso: bash scripts/images.sh
# Convención: <nombre>-<ancho>.{avif,webp}; nunca amplía el original. Inventario: src/data/images.ts.
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=imagen
OUT=src/assets/img
mkdir -p "$OUT"

# nombre | archivo fuente | anchos | fondo (opcional: aplana la transparencia sobre ese color)
while IFS='|' read -r name file widths bg; do
  [ -z "$name" ] && continue
  orig=$(magick identify -format '%w' "$SRC/$file")
  flat=()
  [ -n "${bg:-}" ] && flat=(-background "$bg" -alpha remove -alpha off)
  for w in $widths; do
    [ "$w" -gt "$orig" ] && continue
    magick "$SRC/$file" "${flat[@]}" -auto-orient -strip -resize "${w}x" -quality 50 "$OUT/$name-$w.avif"
    magick "$SRC/$file" "${flat[@]}" -auto-orient -strip -resize "${w}x" -quality 75 "$OUT/$name-$w.webp"
  done
  # Si el original es más estrecho que todos los anchos pedidos, se exporta a su ancho real.
  if ! ls "$OUT/$name"-*.webp >/dev/null 2>&1; then
    magick "$SRC/$file" "${flat[@]}" -auto-orient -strip -quality 50 "$OUT/$name-$orig.avif"
    magick "$SRC/$file" "${flat[@]}" -auto-orient -strip -quality 75 "$OUT/$name-$orig.webp"
  fi
  echo "ok $name"
done <<'MAP'
hero-grada|cancha.jpeg|640 1280 1920 2560
emirates-aereo|commons_London_Emirates_Stadium_arsenal.jpg|640 1280 1920
estadio-vacio|5321_Emirates_InteriorVacant_Day1_HuftonCrow.jpg|640 1280 1920
vestuario|arsenal-stadium-tour-changing-rooms-golden-tours.jpg|640 1280
highbury-east-stand|commons_Arsenal_Stadium_east_stand_2024-04-26.jpg|640 1280 1920
escudo-arsenal|Arsenal_FC.svg.webp|64 128 256
saka|bukayo saka.jpeg|320 640 735
raya|david raya ო.jpeg|320 640 735
odegaard|Martin Ødegaard.jpeg|320 640 735
rice|declan-rise.jpeg|320 640 735
eze|EZE.jpeg|320 640 735
gyokeres|Viktor Gyökeres.jpeg|320 640 735
havertz|kai_haverts.jpeg|320 640 735
MAP
