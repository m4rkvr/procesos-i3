/* ============================================================
   views/formulario.js — el formulario del control

   Las cajas de content/formulario.js en la piel de los formularios del
   usuario (rótulo, Hip., Tesis, Símb.), con dos botones: «Solo ★» deja
   las que el control usa seguro, y «Tapar» esconde las tesis para
   recitarlas (un clic en una caja la destapa). Al final, «Si piden →
   usa»: la señal del enunciado y la caja que la resuelve.
   ============================================================ */

import { md, mdInline, tipografiar } from '../math.js';
import { CAJAS, SI_PIDEN, caja } from '../../content/formulario.js';
import { REFS } from '../../content/index.js';
import { fichaHTML } from './bloques.js';
import * as ui from '../sonido/interfaz.js';
import { celebrarTodo } from '../juego/aviso.js';
import { resaltar, titular } from './comun.js';
import { icono } from './ornamentos.js';

function cajaHTML(c) {
  const ref = REFS.get(c.ref);
  return `<div class="f-caja${c.hot ? ' hot' : ''}" id="${c.id}">
    <header class="f-caja-cab">
      <span class="f-rot">${mdInline(c.rot)}</span>
      <span class="f-nom">${mdInline(c.nombre)}</span>
      ${c.hot ? `<span class="res-hot" title="Central para el control">${icono('estrella')}</span>` : ''}
      ${ref ? `<a class="f-ir" href="#/ref/${c.ref}" data-ref="${c.ref}" title="Ir a la materia">estado ${ref.nivel.num} →</a>` : ''}
    </header>
    ${fichaHTML(c)}
  </div>`;
}

export function vistaFormulario(host, id) {
  titular('Formulario', 'El formulario del control');
  host.innerHTML = `
  <div class="pagina-media formulario">
    <header class="cab-pagina">
      <span class="sobre etq">El inventario</span>
      <h1 class="titulo-display">Formulario</h1>
      <p class="bajada">Todo lo que el Control 3 necesita, en cajas. <strong>Tapar</strong> esconde las tesis para que las recites; un clic en una caja la destapa.</p>
      <div class="f-botones">
        <button type="button" class="btn f-tapar" aria-pressed="false">${icono('candado')} Tapar</button>
        <button type="button" class="btn f-solo" aria-pressed="false">${icono('estrella')} Solo ★</button>
      </div>
    </header>
    ${CAJAS.map((g, i) => `<section class="f-grupo">
      <h2 class="h-seccion"><span class="h-seccion-num">${i + 1}</span> ${mdInline(g.grupo)}</h2>
      <div class="f-cajas">${g.cajas.map(cajaHTML).join('')}</div>
    </section>`).join('')}
    <section class="f-grupo" id="si-piden">
      <h2 class="h-seccion"><span class="h-seccion-num">→</span> Si piden… usa</h2>
      <table class="tabla f-sipiden">
        <thead><tr><th>Si el enunciado pide</th><th>Usa</th></tr></thead>
        <tbody>${SI_PIDEN.map(([a, b]) => `<tr><td>${mdInline(a)}</td><td>${mdInline(b)}</td></tr>`).join('')}</tbody>
      </table>
    </section>
  </div>`;

  const raiz = host.querySelector('.formulario');
  const bt = host.querySelector('.f-tapar'), bs = host.querySelector('.f-solo');
  bt.addEventListener('click', () => {
    const si = !raiz.classList.contains('tapado');
    raiz.classList.toggle('tapado', si);
    raiz.querySelectorAll('.f-caja.destapada').forEach(c => c.classList.remove('destapada'));
    bt.setAttribute('aria-pressed', String(si));
    ui.tapar(si);
  });
  bs.addEventListener('click', () => {
    const si = !raiz.classList.contains('solo-hot');
    raiz.classList.toggle('solo-hot', si);
    bs.setAttribute('aria-pressed', String(si));
  });
  raiz.addEventListener('click', ev => {
    if (!raiz.classList.contains('tapado')) return;
    const c = ev.target && ev.target.closest ? ev.target.closest('.f-caja') : null;
    if (!c || (ev.target.closest && ev.target.closest('a'))) return;
    const si = !c.classList.contains('destapada');
    c.classList.toggle('destapada', si);
    ui.tapar(!si);
  });

  celebrarTodo();
  tipografiar([host]).then(() => { if (id && (caja(id) || id === 'si-piden')) resaltar(host, id); });
}
