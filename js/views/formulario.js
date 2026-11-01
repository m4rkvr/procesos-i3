/* ============================================================
   views/formulario.js — el formulario del control

   Las cajas de content/formulario.js en la piel de los formularios del
   usuario (rótulo, Hip., Tesis, Símb.), con dos botones: «Solo ★» deja
   las que el control usa seguro, y «Tapar» esconde las tesis para
   recitarlas (un clic en una caja la destapa). Al final, «Si piden →
   usa»: la señal del enunciado y la caja que la resuelve.

   Tres mundos: las cajas de la cadena (Control 3), las del mercado (la
   historia previa: Poisson) y las de la mesa de riesgo (la I3: cadenas a
   tiempo continuo, cap. 5), cada uno con su «Si piden → usa». Los botones
   de arriba eligen el mundo; por defecto, el del último nivel jugado.
   ============================================================ */

import { md, mdInline, tipografiar } from '../math.js';
import { CAJAS, SI_PIDEN_DE, caja } from '../../content/formulario.js';
import { REFS, MUNDOS, mundoDeNodo, rotuloNivel } from '../../content/index.js';
import * as P from '../juego/progreso.js';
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
      ${ref ? `<a class="f-ir" href="#/ref/${c.ref}" data-ref="${c.ref}" title="Ir a la materia">${rotuloNivel(ref.nivel).toLowerCase()} →</a>` : ''}
    </header>
    ${fichaHTML(c)}
  </div>`;
}

function siPidenHTML(filas, id) {
  return `<section class="f-grupo" id="${id}">
      <h2 class="h-seccion"><span class="h-seccion-num">→</span> Si piden… usa</h2>
      <table class="tabla f-sipiden">
        <thead><tr><th>Si el enunciado pide</th><th>Usa</th></tr></thead>
        <tbody>${filas.map(([a, b]) => `<tr><td>${mdInline(a)}</td><td>${mdInline(b)}</td></tr>`).join('')}</tbody>
      </table>
    </section>`;
}

/** El mundo que muestra el formulario: el de la caja pedida o, si no, el del último nivel jugado. */
function mundoInicial(id) {
  const porTabla = MUNDOS.find(M => M.siPiden === id);
  if (porTabla) return porTabla.id;
  const g = CAJAS.find(gr => gr.cajas.some(c => c.id === id));
  return g ? g.mundo : mundoDeNodo(P.partida().ultimo);
}

export function vistaFormulario(host, id) {
  titular('Formulario', 'El formulario');
  let m = mundoInicial(id);
  let n = 0;
  host.innerHTML = `
  <div class="pagina-media formulario" data-f-mundo="${m}">
    <header class="cab-pagina">
      <span class="sobre etq">El inventario</span>
      <h1 class="titulo-display">Formulario</h1>
      <p class="bajada">Todo lo que el Control 3 y la I3 necesitan, en cajas. <strong>Tapar</strong> esconde las tesis para que las recites; un clic en una caja la destapa.</p>
      <div class="f-botones">
        ${MUNDOS.map(M => `<button type="button" class="btn f-mundo" data-m="${M.id}" aria-pressed="${M.id === m}">${M.nombre}</button>`).join('')}
        <button type="button" class="btn f-tapar" aria-pressed="false">${icono('candado')} Tapar</button>
        <button type="button" class="btn f-solo" aria-pressed="false">${icono('estrella')} Solo ★</button>
      </div>
    </header>
    ${MUNDOS.map(M => `<div class="f-mundo-sec" data-sec="${M.id}"${M.id === m ? '' : ' hidden'}>
      ${CAJAS.filter(g => g.mundo === M.id).map(g => `<section class="f-grupo">
        <h2 class="h-seccion"><span class="h-seccion-num">${++n}</span> ${mdInline(g.grupo)}</h2>
        <div class="f-cajas">${g.cajas.map(cajaHTML).join('')}</div>
      </section>`).join('')}
      ${siPidenHTML(SI_PIDEN_DE[M.id], M.siPiden)}
    </div>`).join('')}
  </div>`;

  const raiz = host.querySelector('.formulario');
  function mostrar(nuevo) {
    m = nuevo;
    raiz.dataset.fMundo = m;
    raiz.querySelectorAll('.f-mundo-sec').forEach(sec => { sec.hidden = sec.dataset.sec !== m; });
    raiz.querySelectorAll('.f-mundo').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
    document.documentElement.setAttribute('data-mundo', m);
  }
  raiz.querySelectorAll('.f-mundo').forEach(b => b.addEventListener('click', () => { if (b.dataset.m !== m) { ui.clic(); mostrar(b.dataset.m); } }));
  mostrar(m);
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
  tipografiar([host]).then(() => { if (id && (caja(id) || MUNDOS.some(M => M.siPiden === id))) resaltar(host, id); });
}
