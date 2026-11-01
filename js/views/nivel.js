/* ============================================================
   views/nivel.js — un nivel: un estado de la cadena del mapa

   El lector de capítulos de funcional-i3 (columna de lectura y margen),
   vestido de nivel: la portadilla dice qué estado es, de qué parte del
   apunte sale, si entra en el control y cuántos desafíos lleva resueltos.
   Los desafíos van intercalados («Predice» antes de una figura) y al
   final; cuando se resuelve el último, el nivel se completa (estrellas,
   fanfarria, XP) y aparece la salida al siguiente estado.
   ============================================================ */

import { mdInline, tipografiar } from '../math.js';
import { nivel, nivelesDe, retosDe, DESAFIOS, MAPA, href, nombreNodo, rotuloNivel, mundo } from '../../content/index.js';
import { bloqueHTML } from './bloques.js';
import { montarFiguras } from '../viz/figuras.js';
import { montarMusica } from './musica.js';
import { activarDesafios } from '../juego/desafio.js';
import * as P from '../juego/progreso.js';
import { celebrarTodo } from '../juego/aviso.js';
import { vineta, icono } from './ornamentos.js';
import { noEncontrado, resaltar, titular } from './comun.js';

const ESTRELLAS = n => [0, 1, 2].map(k => `<span class="est${k < n ? ' on' : ''}">${icono('estrella')}</span>`).join('');

function progresoHTML(n) {
  const ids = retosDe(n).map(d => d.id);
  const hechos = P.resueltos(ids);
  const est = P.partida().niveles[n.id] || 0;
  return `<div class="nv-progreso" data-progreso>
    <span class="nv-estrellas" aria-label="${est} de 3 estrellas">${ESTRELLAS(est)}</span>
    <span class="nv-cuenta">${hechos}/${ids.length} desafíos</span>
    <span class="nv-barra" aria-hidden="true"><i style="transform:scaleX(${ids.length ? (hechos / ids.length).toFixed(3) : 0})"></i></span>
  </div>`;
}

function siguienteNodo(id) {
  const i = MAPA.findIndex(m => m.id === id);
  return i >= 0 && i + 1 < MAPA.length && MAPA[i + 1].mundo === MAPA[i].mundo ? MAPA[i + 1] : null;
}

function salidaHTML(n) {
  const est = P.partida().niveles[n.id] || 0;
  const sig = siguienteNodo(n.id);
  if (!est) {
    return `<div class="nv-salida bloqueada" data-salida>
      <span class="nv-salida-etq">${icono('candado')} La salida se abre al resolver todos los desafíos</span>
      ${sig ? `<a class="nv-salida-igual" href="${href(sig)}">o salta igual a «${mdInline(nombreNodo(sig))}» →</a>` : ''}
    </div>`;
  }
  return `<div class="nv-salida abierta" data-salida>
    <span class="nv-salida-etq">${rotuloNivel(n)} completo · ${ESTRELLAS(est)}</span>
    ${sig ? `<a class="btn lleno nv-salida-btn" href="${href(sig)}">Saltar a «${mdInline(nombreNodo(sig))}» →</a>` : ''}
    <a class="btn" href="#/mapa/${n.mundo}">Volver al mapa</a>
  </div>`;
}

export function vistaNivel(host, id, ancla) {
  const n = nivel(id);
  if (!n) return noEncontrado(host, { que: 'Este estado no existe', volver: '#/mapa', volverTxt: 'Ir al mapa' });
  const M = mundo(n.mundo);
  titular(`${rotuloNivel(n)} · ${n.titulo}`, `${rotuloNivel(n)} · ${n.titulo}`);
  P.visitar(n.id);

  const delMundo = nivelesDe(n.mundo);
  const i = delMundo.indexOf(n);
  const ant = delMundo[i - 1], sig = delMundo[i + 1];
  const ctx = { n: 0 };
  const retos = retosDe(n);

  host.innerHTML = `
  <article class="capitulo nivel">
    <header class="cap-cab">
      <div class="nv-cab-fila">
        <div class="nv-numero" aria-hidden="true"><span class="nv-numero-etq">${M.unidad}</span><span class="nv-numero-n">${n.num}</span></div>
        <div class="cap-vineta">${vineta(n.vineta)}</div>
      </div>
      <a class="cap-miga etq" href="#/mapa/${n.mundo}">${icono('mapa')} ${M.nombre} · ${M.unidad.toLowerCase()} ${n.num} de ${delMundo.length - 1}</a>
      <h1 class="cap-titulo">${mdInline(n.titulo)}</h1>
      <p class="cap-bajada">${mdInline(n.bajada)}</p>
      <div class="nv-chips">
        ${n.apunte && n.apunte !== '—' ? `<span class="chip chip-mini">Apunte ${mdInline(n.apunte)}</span>` : ''}
        ${n.rincon && n.rincon !== '—' ? `<span class="chip chip-mini chip-rincon">Rincón ${mdInline(n.rincon)}</span>` : ''}
        ${n.control ? '<span class="chip chip-control">Entra en el Control 3</span>'
          : M.fecha ? `<span class="chip chip-control">${n.extra ? 'Extra · ' : ''}${M.sigue ? 'Historia previa · ' : ''}I3 · ${M.fechaCorta}</span>` : '<span class="chip chip-mini">Para la I3</span>'}
      </div>
      ${progresoHTML(n)}
    </header>

    <div class="cuerpo">
      ${n.bloques.map((b, k) => bloqueHTML(b, k, ctx)).join('\n')}
    </div>

    ${salidaHTML(n)}

    <nav class="cap-nav" aria-label="Niveles vecinos">
      ${ant ? `<a class="cap-nav-a ant" href="#/nivel/${ant.id}"><span class="etq">← ${rotuloNivel(ant)}</span><span class="cap-nav-tit">${mdInline(ant.titulo)}</span></a>` : '<span></span>'}
      ${sig ? `<a class="cap-nav-a sig" href="#/nivel/${sig.id}"><span class="etq">${rotuloNivel(sig)} →</span><span class="cap-nav-tit">${mdInline(sig.titulo)}</span></a>` : '<span></span>'}
    </nav>
  </article>`;

  const ids = retos.map(d => d.id);
  /* Los oyentes van en el artículo, no en #view: #view sobrevive a la vista. */
  activarDesafios(host.querySelector('.nivel'), id2 => DESAFIOS.get(id2), {
    alResolver() {
      P.revisarNivel(n.id, ids, n.titulo);
      celebrarTodo();
      const pr = host.querySelector('[data-progreso]');
      if (pr) pr.outerHTML = progresoHTML(n);
      const sa = host.querySelector('[data-salida]');
      if (sa) { sa.outerHTML = salidaHTML(n); tipografiar([host.querySelector('[data-salida]')]); }
    }
  });

  celebrarTodo();
  tipografiar([host]).then(() => {
    montarFiguras(host);
    montarMusica(host);
    if (ancla) resaltar(host, ancla);
  });
}
