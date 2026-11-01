/* ============================================================
   views/indice.js — el índice que se abre sobre la página

   Una tabla de contenidos de libro, con puntos guía: los estados, los
   jefes y el resto de las puertas. Se arma cada vez que se abre.
   ============================================================ */

import { mdInline } from '../math.js';
import { NIVELES, JEFES } from '../../content/index.js';
import { CAJAS } from '../../content/formulario.js';
import { MINIJUEGOS } from '../../content/minijuegos.js';

function item(href, num, txt, pag = '') {
  return `<li class="indice-item"><a href="${href}">
    <span class="indice-num">${num}</span><span class="indice-txt">${txt}</span>
    <span class="indice-guia" aria-hidden="true"></span><span class="indice-pag">${pag}</span>
  </a></li>`;
}

export function indiceHTML() {
  return `<div class="indice-in">
    <div class="indice-cab">
      <span class="indice-tit">Índice</span>
      <button class="btn indice-cerrar" type="button">Cerrar <kbd>Esc</kbd></button>
    </div>
    <div class="indice-cols">
      <div>
        <div class="indice-grupo">
          <a class="indice-grupo-tit" href="#/mapa">La materia · los estados</a>
          <ol class="indice-lista">
            ${NIVELES.map(n => item(`#/nivel/${n.id}`, 'E' + n.num, mdInline(n.titulo), (n.control ? 'C3 · ' : '') + n.apunte)).join('')}
          </ol>
        </div>
      </div>
      <div>
        <div class="indice-grupo">
          <a class="indice-grupo-tit" href="#/jefes">Los jefes · ejercicios</a>
          <ol class="indice-lista">
            ${JEFES.map((j, i) => item(`#/jefe/${j.id}`, 'J' + (i + 1), mdInline(j.nombre), (j.fuente.startsWith('Alegría') ? 'apunte' : mdInline(j.fuente.replace(/^Ayudantía 10 · /, 'Ay. '))))).join('')}
          </ol>
        </div>
        <div class="indice-grupo">
          <a class="indice-grupo-tit" href="#/formulario">Repaso</a>
          <ol class="indice-lista">
            ${item('#/formulario', 'F', 'Formulario', `${CAJAS.reduce((s, g) => s + g.cajas.length, 0)} cajas`)}
            ${item('#/formulario/si-piden', '→', 'Si piden… usa')}
            ${item('#/relampago', 'V/F', 'Relámpago')}
            ${item('#/logros', '★', 'Logros y partida')}
          </ol>
        </div>
        <div class="indice-grupo">
          <a class="indice-grupo-tit" href="#/arcade">Arcade · minijuegos</a>
          <ol class="indice-lista">
            ${MINIJUEGOS.map((m, i) => item(`#/arcade/${m.id}`, 'A' + (i + 1), m.nombre)).join('')}
          </ol>
        </div>
      </div>
    </div>
  </div>`;
}
