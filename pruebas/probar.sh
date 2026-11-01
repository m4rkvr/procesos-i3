#!/bin/bash
# ============================================================
#  pruebas/probar.sh — las seis suites
#    bash pruebas/probar.sh            (todo; la del navegador tarda ~2 min)
#    bash pruebas/probar.sh --rapido   (el navegador sin 390 px ni sonido medido)
# ============================================================
cd "$(dirname "$0")/.." || exit 1
fallo=0
echo "▸ modelos";    node pruebas/probar_modelos.mjs    || fallo=1
echo "▸ poisson";    node pruebas/probar_poisson.mjs    || fallo=1
echo "▸ riesgo";     node pruebas/probar_riesgo.mjs     || fallo=1
echo "▸ contenido";  node pruebas/probar_contenido.mjs  || fallo=1
echo "▸ figuras";    node pruebas/probar_figuras.mjs    || fallo=1
echo "▸ navegador";  node pruebas/navegador.cjs "$@"    || fallo=1
if [ $fallo = 0 ]; then echo "✅ todo en orden"; else echo "❌ algo falló"; fi
exit $fallo
