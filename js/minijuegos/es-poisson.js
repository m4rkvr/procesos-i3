/* ============================================================
   minijuegos/es-poisson.js — ¿Es Poisson?

   Diez rondas. En cada una, tres cintas de una hora de mercado con más
   o menos las mismas operaciones: una es un proceso de Poisson; otra,
   un algoritmo que opera a ritmo casi fijo (esperas gama de forma 9); la
   otra, un mercado en ráfagas (noticias que desatan racimos). Hay que
   señalar la de Poisson.

   Entrena el ojo para la aleatoriedad completa: un Poisson tiene
   racimos y huecos (esperas exponenciales, CV = 1), pero no tantos como
   un mercado nervioso (CV > 1) ni tan pocos como un metrónomo (CV < 1).
   Al responder se muestran las tres etiquetas y el CV de cada cinta.
   ============================================================ */

import { cintasRonda, HORA } from '../juego/mercado.js';
import { azar } from '../viz/util.js';
import * as ui from '../sonido/interfaz.js';
import { num } from './comun.js';

const RONDAS = 10;
const LETRA = ['A', 'B', 'C'];
const NOMBRE = { poisson: 'Poisson', regular: 'Algoritmo a ritmo fijo', rafagas: 'Ráfagas de noticias' };

function cintaSVG(tiempos, clase = '') {
  const marcas = tiempos.map(t => {
    const x = (8 + 584 * t / HORA).toFixed(1);
    return `<line x1="${x}" y1="6" x2="${x}" y2="34"/>`;
  }).join('');
  return `<svg class="ep-svg ${clase}" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true">
    <line class="ep-base" x1="8" y1="20" x2="592" y2="20"/><g class="ep-marcas">${marcas}</g></svg>`;
}

export function jugar(escenario, terminar) {
  const rng = azar(Date.now() % 1e9);
  const S = { k: 0, aciertos: 0, R: null, respondida: false };
  escenario.innerHTML = `<div class="ep">
    <div class="mj-hud">
      <span class="mj-hud-d">Ronda <b data-ronda>1/${RONDAS}</b></span>
      <span class="mj-hud-d">Aciertos <b data-aciertos>0</b></span>
    </div>
    <p class="ep-guia" data-guia></p>
    <div class="ep-cintas" data-cintas></div>
    <div class="ep-pie" data-pie></div>
  </div>`;
  const q = k => escenario.querySelector(`[data-${k}]`);

  function hud() {
    q('ronda').textContent = `${Math.min(S.k + 1, RONDAS)}/${RONDAS}`;
    q('aciertos').textContent = String(S.aciertos);
  }

  function ronda() {
    S.R = cintasRonda(rng);
    S.respondida = false;
    q('guia').textContent = `Tres cintas de una hora, con unas ${S.R.n} operaciones cada una. ¿Cuál es un proceso de Poisson?`;
    q('cintas').innerHTML = S.R.cintas.map((c, j) => `
      <button type="button" class="ep-cinta mj-solo" data-j="${j}">
        <span class="ep-letra">${LETRA[j]}</span>
        ${cintaSVG(c.tiempos)}
        <span class="ep-etq" data-etq="${j}"></span>
      </button>`).join('');
    q('pie').innerHTML = '';
    hud();
  }

  function responder(j) {
    if (S.respondida) return;
    S.respondida = true;
    const R = S.R, bien = j === R.correcta;
    if (bien) { S.aciertos++; ui.bien(); } else ui.mal();
    escenario.querySelectorAll('.ep-cinta').forEach(b => {
      const i = Number(b.dataset.j), c = R.cintas[i];
      b.disabled = true;
      b.classList.add('ep-' + c.tipo);
      if (i === j) b.classList.add(bien ? 'elegida-bien' : 'elegida-mal');
      b.querySelector('.ep-etq').textContent = `${NOMBRE[c.tipo]} · CV de las esperas ${num(c.cv, 2)}`;
    });
    q('pie').innerHTML = `
      <p class="cr-veredicto ${bien ? 'bien' : 'mal'}">${bien ? '✓ Era esa' : `✗ Era la ${LETRA[R.correcta]}`}</p>
      <p class="cr-nota muted">En un Poisson las esperas son exponenciales: su desviación estándar es igual a su media (CV = 1). El algoritmo es demasiado parejo (CV cerca de 1/3); las ráfagas, demasiado desiguales (CV muy por encima de 1).</p>
      <button type="button" class="btn lleno mj-sig mj-solo">${S.k + 1 < RONDAS ? 'Siguiente ronda →' : 'Ver el resultado'}</button>`;
    hud();
  }

  escenario.addEventListener('click', ev => {
    const b = ev.target && ev.target.closest ? ev.target.closest('button') : null;
    if (!b || b.disabled) return;
    if (b.classList.contains('ep-cinta')) { ui.elegir(Number(b.dataset.j)); responder(Number(b.dataset.j)); }
    else if (b.classList.contains('mj-sig')) {
      S.k++;
      if (S.k >= RONDAS) terminar(S.aciertos, `${S.aciertos} de ${RONDAS} cintas de Poisson reconocidas`);
      else { ui.clic(); ronda(); }
    }
  });

  ui.comenzar();
  ronda();
}
