/* ============================================================
   minijuegos/comun.js — lo que comparten las cinco máquinas

   Cada minijuego exporta `jugar(escenario, terminar)`: pinta su partida
   dentro de `escenario` y, al acabar, llama `terminar(puntaje, detalle)`.
   Nada más. La vista del arcade (views/arcade.js) pone la portadilla, la
   pantalla de inicio, la de fin (récord, medallas, XP) y la música.

   Las partidas corren con requestAnimationFrame o setInterval; cada
   bucle mira `vivo(escenario)` y se detiene solo si la vista se fue.
   ============================================================ */

import { icono } from '../views/ornamentos.js';

export const vivo = el => !!(el && el.isConnected);

/** Tres medallas: bronce, plata y oro; encendidas las primeras `n`. */
export function medallasHTML(n, clase = '') {
  return `<span class="mj-medallas ${clase}" aria-label="${n} de 3 medallas">${['bronce', 'plata', 'oro'].map((m, k) =>
    `<i class="mj-medalla m-${m}${k < n ? ' on' : ''}" title="${m}"></i>`).join('')}</span>`;
}

/** Un número con coma decimal. */
export function num(x, dec = 2) {
  if (!isFinite(x)) return '—';
  return (Math.round(x * Math.pow(10, dec)) / Math.pow(10, dec)).toString().replace('.', ',').replace('-', '−');
}

/** Baraja (Fisher–Yates) con el rng dado. */
export function barajar(a, rng) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

/** El arte de cada máquina, en SVG (currentColor). */
const ARTE = {
  filas: `<rect x="18" y="10" width="64" height="14" rx="1"/><rect x="30" y="34" width="64" height="14" rx="1"/><rect x="12" y="58" width="64" height="14" rx="1"/>
    <text x="44" y="21" font-size="10">−5 ? 3</text><path d="M8 92h104" class="mj-arte-suelo"/>`,
  relojes: `<rect x="10" y="16" width="70" height="12"/><rect x="10" y="40" width="40" height="12" class="mj-arte-on"/><rect x="10" y="64" width="88" height="12"/>
    <circle cx="50" cy="46" r="9" class="mj-arte-anillo"/>`,
  memorama: `<rect x="10" y="10" width="28" height="36"/><rect x="46" y="10" width="28" height="36" class="mj-arte-on"/><rect x="82" y="10" width="28" height="36"/>
    <rect x="10" y="54" width="28" height="36" class="mj-arte-on"/><rect x="46" y="54" width="28" height="36"/><rect x="82" y="54" width="28" height="36"/>`,
  mecha: `<circle cx="48" cy="60" r="26"/><path d="M66 40 Q78 22 92 30 T108 16"/><circle cx="108" cy="16" r="5" class="mj-arte-chispa"/>`,
  cronometro: `<circle cx="60" cy="54" r="34"/><path d="M60 54 L60 30 M60 54 L78 64 M52 12h16 M60 12v8"/><path d="M26 54a34 34 0 0 1 34-34" class="mj-arte-on-trazo"/>`,
  /* El mercado */
  espoisson: `<path d="M8 22h104M8 50h104M8 78h104"/><path d="M14 16v12M22 16v12M58 16v12M64 16v12M70 16v12M104 16v12" class="mj-arte-on-trazo"/>
    <path d="M18 44v12M33 44v12M48 44v12M63 44v12M78 44v12M93 44v12M108 44v12"/><path d="M12 72v12M14 72v12M16 72v12M60 72v12M62 72v12M64 72v12M66 72v12"/>`,
  sobrebajo: `<path d="M10 80h100"/><rect x="18" y="60" width="12" height="20"/><rect x="36" y="38" width="12" height="42"/><rect x="54" y="26" width="12" height="54" class="mj-arte-on"/>
    <rect x="72" y="40" width="12" height="40"/><rect x="90" y="62" width="12" height="18"/><path d="M60 14v76" class="mj-arte-on-trazo"/>`,
  comite: `<rect x="14" y="20" width="92" height="56" rx="2"/><path d="M24 64L44 50L60 56L80 34L96 40" class="mj-arte-on-trazo"/><path d="M30 86h60M60 76v10"/>`,
  pizarra: `<rect x="10" y="12" width="100" height="70" rx="2"/><text x="20" y="38" font-size="13">λt = 3</text><text x="20" y="62" font-size="13">e^−λt</text><path d="M40 92h40"/>`
};

export function arte(nombre) {
  return `<svg class="mj-arte" viewBox="0 0 120 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${ARTE[nombre] || ''}</g></svg>`;
}

export { icono };
