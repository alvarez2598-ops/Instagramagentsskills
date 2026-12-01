#!/usr/bin/env bash
# Extrae hasta 12 fotogramas repartidos a lo largo de un video, para que Claude "vea" el reel.
# Uso: bash fotogramas.sh <video> [carpeta_salida]
set -euo pipefail

VIDEO="${1:?Uso: fotogramas.sh <video> [carpeta_salida]}"
[ -f "$VIDEO" ] || { echo "No existe el archivo: $VIDEO" >&2; exit 1; }
command -v ffmpeg >/dev/null && command -v ffprobe >/dev/null || { echo "Falta ffmpeg/ffprobe." >&2; exit 1; }

SALIDA="${2:-$(mktemp -d)/fotogramas}"
mkdir -p "$SALIDA"
rm -f "$SALIDA"/f_*.jpg

DUR=$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$VIDEO")
MAX=12
# Un fotograma cada DUR/MAX segundos (mínimo cada 1 s).
INTERVALO=$(awk -v d="$DUR" -v m="$MAX" 'BEGIN{i=d/m; if(i<1)i=1; printf "%.3f", i}')

ffmpeg -v error -i "$VIDEO" -vf "fps=1/${INTERVALO},scale=480:-2" -frames:v "$MAX" -q:v 4 "$SALIDA/f_%02d.jpg"

TIENE_AUDIO=$(ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$VIDEO" | head -1)

echo "Duración: $(printf '%.1f' "$DUR") s"
echo "Audio: $([ -n "$TIENE_AUDIO" ] && echo 'sí (no transcripto: pedí la transcripción si hay voz)' || echo 'no')"
echo "Un fotograma cada ${INTERVALO} s, en: $SALIDA"
i=0
for f in "$SALIDA"/f_*.jpg; do
  printf '  %s  ->  ~%s s\n' "$f" "$(awk -v n="$i" -v s="$INTERVALO" 'BEGIN{printf "%.1f", n*s}')"
  i=$((i+1))
done
