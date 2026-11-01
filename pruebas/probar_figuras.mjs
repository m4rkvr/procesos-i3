/* ============================================================
   pruebas/probar_figuras.mjs — las figuras sin navegador

   Cada figura de viz/figuras.js se dibuja en su estado inicial, en cada
   extremo de cada control, con cada opción y en combinaciones al azar, a
   320, 390, 640 y 900 px: no puede reventar, ni escribir NaN/undefined,
   y el SVG tiene que cerrar sus etiquetas. `dibujar` es pura: no hay DOM.
     node pruebas/probar_figuras.mjs
   ============================================================ */

import { FIGURAS } from '../js/viz/figuras.js';
import { azar } from '../js/viz/util.js';

let fallos = 0, dibujos = 0;
const malo = (fig, que, e) => { fallos++; console.log(`  ✗ ${fig}: ${que}`, JSON.stringify(e).slice(0, 160)); };

function limite(c, e, k) { const v = c[k]; return typeof v === 'function' ? v(e) : v; }

function probar(nombre, def, e, w) {
  const prop = typeof def.proporcion === 'function' ? def.proporcion(w) : (def.proporcion || 0.56);
  const h = Math.round(Math.min(def.altoMax || 460, Math.max(def.altoMin || 240, w * prop)));
  const ctx = { w, h, uid: 'p', estrecho: w < 520 };
  let r;
  try { r = def.dibujar(e, ctx); } catch (err) { malo(nombre, 'revienta: ' + err.message + '\n' + err.stack.split('\n')[1], e); return; }
  dibujos++;
  const txt = r.svg + JSON.stringify(r.lecturas || []);
  if (/NaN|undefined|\[object/.test(txt)) malo(nombre, 'NaN/undefined en ' + (txt.match(/.{0,60}(NaN|undefined|\[object).{0,30}/) || [''])[0], e);
  const abre = (r.svg.match(/<(g|clipPath|defs|text|tspan)\b/g) || []).length;
  const cierra = (r.svg.match(/<\/(g|clipPath|defs|text|tspan)>/g) || []).length;
  if (abre !== cierra) malo(nombre, `etiquetas: ${abre} abren, ${cierra} cierran`, e);
}

for (const [nombre, def] of Object.entries(FIGURAS)) {
  const estados = [def.inicial()];
  for (const c of def.controles || []) {
    if (c.tipo === 'rango' || c.tipo === 'entero') {
      for (const k of ['min', 'max']) { const e = def.inicial(); e[c.id] = limite(c, e, k); if (def.alCambiar) def.alCambiar(e, c.id); e[c.id] = limite(c, e, k); estados.push(e); }
    } else if (c.tipo === 'opciones') {
      for (const [o] of c.opciones) { const e = def.inicial(); e[c.id] = o; if (def.alCambiar) def.alCambiar(e, c.id); estados.push(e); }
    } else if (c.tipo === 'boton') {
      const e = def.inicial(); c.accion(e); c.accion(e); estados.push(e);
    } else if (c.tipo === 'botones') {
      for (const [o] of c.opciones) { const e = def.inicial(); c.alElegir(e, o); estados.push(e); }
    }
  }
  const rng = azar(nombre.length * 97);
  for (let k = 0; k < 12; k++) {
    const e = def.inicial();
    for (const c of def.controles || []) {
      if (c.tipo === 'rango') { const a = limite(c, e, 'min'), b = limite(c, e, 'max'); e[c.id] = a + (b - a) * rng(); }
      else if (c.tipo === 'entero') { const a = limite(c, e, 'min'), b = limite(c, e, 'max'); e[c.id] = Math.round(a + (b - a) * rng()); }
      else if (c.tipo === 'opciones') { e[c.id] = c.opciones[Math.floor(rng() * c.opciones.length)][0]; if (def.alCambiar) def.alCambiar(e, c.id); }
      else if (c.tipo === 'boton' && rng() < 0.5) c.accion(e);
      else if (c.tipo === 'botones' && rng() < 0.5) c.alElegir(e, c.opciones[Math.floor(rng() * c.opciones.length)][0]);
    }
    for (const c of def.controles || []) if (c.tipo === 'rango') e[c.id] = Math.min(e[c.id], limite(c, e, 'max'));
    estados.push(e);
  }
  for (const e of estados) for (const w of [320, 390, 640, 900]) probar(nombre, def, JSON.parse(JSON.stringify(e)), w);
  /* Arrastre: tocar en varios puntos no revienta. */
  if (def.arrastre) {
    const e = def.inicial();
    for (let k = 0; k < 20; k++) {
      const ctx = { w: 640, h: 400, uid: 'p', estrecho: false };
      try { if (def.arrastre.inicio(e, rng() * 640, rng() * 400, ctx)) def.arrastre.mover(e, rng() * 640, rng() * 400, ctx); } catch (err) { malo(nombre, 'arrastre: ' + err.message, e); }
      probar(nombre, def, e, 640);
    }
  }
}

console.log(`  ${fallos ? '✗' : '✓'} figuras: ${Object.keys(FIGURAS).length} figuras, ${dibujos} dibujos, ${fallos} fallos`);
process.exit(fallos ? 1 : 0);
