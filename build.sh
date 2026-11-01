#!/bin/bash
# ============================================================
#  build.sh — prepara dist/ con lo que se publicaría, y nada más
#
#  De funcional-i3. No compila nada: no hay npm ni dependencias. Solo
#  COPIA, y existe por una razón: si algún día el sitio se publica (por
#  ejemplo en Cloudflare Pages, ver DESPLIEGUE.md) el arnés de pruebas y las
#  herramientas no deben quedar servidos en URLs adivinables.
#
#     Build command:           bash build.sh
#     Build output directory:  dist
# ============================================================

set -euo pipefail
cd "$(dirname "$0")"

# Lo que necesita el sitio. Una carpeta nueva va aquí, o el sitio
# publicado se quedará sin ella y en local no se notará.
PARTES=(index.html css js content vendor _headers)

rm -rf dist
mkdir -p dist

for parte in "${PARTES[@]}"; do
  if [ ! -e "$parte" ]; then
    echo "  ✗ falta '$parte' — el sitio no funcionaría sin ello" >&2
    exit 1
  fi
  cp -R "$parte" dist/
done

# Que no se cuele el arnés de pruebas ni las herramientas por ningún camino.
COLADOS=$(find dist \( -type d -name pruebas -o -type d -name herramientas -o -name 'probar*' \
                     -o -name 'bundle*.js' -o -name '*.py' -o -name '*.sh' -o -name '*.cjs' \) -print)
if [ -n "$COLADOS" ]; then
  echo "  ✗ dist/ contiene el arnés de pruebas o una herramienta" >&2
  echo "$COLADOS" >&2
  exit 1
fi

echo "  ✅ dist/ listo — $(du -sh dist | cut -f1), $(find dist -type f | wc -l | tr -d ' ') archivos"
echo "     (fuera: pruebas/, herramientas/, start.sh, build.sh, README.md, DESPLIEGUE.md)"
