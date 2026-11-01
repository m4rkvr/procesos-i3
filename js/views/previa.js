/* ============================================================
   views/previa.js — la tarjeta flotante con el enunciado

   De funcional-i3: al pasar el ratón por una referencia ([[id|…]] en el
   texto, un chip), a los 250 ms aparece una tarjeta con el resultado.
   Solo con un puntero fino; en el teléfono un toque sigue el enlace.
   ============================================================ */

import { md, mdInline, tipografiar } from '../math.js';
import { REFS } from '../../content/index.js';
import { fichaHTML, rotulo } from './bloques.js';

const CACHE = new Map();
let tarjeta = null, temporizador = 0, actual = null;

function contenido(id) {
  const e = REFS.get(id);
  if (!e) return null;
  const b = e.bloque;
  return `<div class="previa-cab">
      <span class="previa-rot">${mdInline(rotulo(b))}</span>
      ${b.nombre ? `<span class="previa-nom">${mdInline(b.nombre)}</span>` : ''}
    </div>
    ${b.def ? `<div class="res-def">${md(b.def)}</div>` : fichaHTML(b)}`;
}

function cerrar() {
  clearTimeout(temporizador);
  actual = null;
  if (tarjeta) { tarjeta.remove(); tarjeta = null; }
}

function colocar(el) {
  if (!tarjeta) return;
  const r = el.getBoundingClientRect();
  const w = tarjeta.offsetWidth, h = tarjeta.offsetHeight;
  const vw = window.innerWidth, vh = window.innerHeight;
  const x = Math.min(Math.max(12, r.left), vw - w - 12);
  let y = r.bottom + 10;
  if (y + h > vh - 12) y = Math.max(12, r.top - h - 10);
  tarjeta.style.left = x + 'px';
  tarjeta.style.top = y + 'px';
}

function abrir(el, id) {
  const html = CACHE.get(id) || contenido(id);
  if (!html) return;
  if (tarjeta) tarjeta.remove();
  tarjeta = document.createElement('div');
  tarjeta.className = 'previa';
  tarjeta.setAttribute('role', 'tooltip');
  tarjeta.innerHTML = html;
  document.body.appendChild(tarjeta);
  colocar(el);
  if (!CACHE.has(id)) {
    tipografiar([tarjeta]).then(() => {
      if (tarjeta && actual === id) { CACHE.set(id, tarjeta.innerHTML); colocar(el); }
    });
  }
}

export function activarPrevias() {
  const mm = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)');
  if (!mm || !mm.matches) return;
  document.addEventListener('pointerover', ev => {
    const el = ev.target && ev.target.closest ? ev.target.closest('[data-ref]') : null;
    if (!el) return;
    const id = el.getAttribute('data-ref');
    if (!id || id === actual) return;
    clearTimeout(temporizador);
    actual = id;
    temporizador = setTimeout(() => { if (actual === id) abrir(el, id); }, 250);
  });
  document.addEventListener('pointerout', ev => {
    const el = ev.target && ev.target.closest ? ev.target.closest('[data-ref]') : null;
    if (!el) return;
    const hacia = ev.relatedTarget;
    if (hacia && el.contains(hacia)) return;
    cerrar();
  });
  window.addEventListener('scroll', cerrar, { passive: true });
  window.addEventListener('hashchange', cerrar);
}
