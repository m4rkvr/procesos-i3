/* ============================================================
   views/comun.js — trozos que comparten varias vistas

   De funcional-i3: noEncontrado, resaltar (con su destello) y titular
   (el título de la pestaña y la línea corrida de la cabecera).
   ============================================================ */

import { emblema } from './ornamentos.js';
import { destello } from '../sonido/interfaz.js';

export const MARCA = 'Tiempo continuo · Procesos I3';

export function noEncontrado(host, { que, sub = '', volver, volverTxt }) {
  titular(que);
  host.innerHTML = `
  <div class="vacio">
    ${emblema('vacio-emblema')}
    <h1>${que}</h1>
    <p class="muted">${sub || 'El enlace apunta a un estado que no existe. Puede que se haya copiado a medias.'}</p>
    <div class="vacio-acciones">
      <a class="btn lleno" href="${volver}">${volverTxt}</a>
      <a class="btn" href="#/">Ir a la portada</a>
    </div>
  </div>`;
}

/** Resalta un bloque por id: scroll y un destello. */
export function resaltar(host, id) {
  const el = host.querySelector('#' + CSS.escape(id));
  if (!el) return false;
  let d = el.parentElement;
  while (d) {
    if (d.tagName === 'DETAILS' && !d.open) d.open = true;
    d = d.parentElement;
  }
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  el.classList.remove('destello');
  void el.offsetWidth;
  el.classList.add('destello');
  destello();
  setTimeout(() => el.classList.remove('destello'), 2200);
  return true;
}

export function titular(titulo, corrida) {
  if (typeof document === 'undefined') return;
  document.title = titulo ? `${titulo} · ${MARCA}` : MARCA;
  const c = document.getElementById('corrida');
  if (c) c.textContent = corrida === undefined ? (titulo || '') : corrida;
}
