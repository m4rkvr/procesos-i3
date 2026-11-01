/* ============================================================
   minijuegos/cronometro.js — Cronómetro

   Sesenta segundos de cuentas rápidas del control, fabricadas al vuelo
   (juego/generadores.js, preguntaRapida): media ↔ tasa, P(T > t), el
   mínimo de relojes, r desde una fila, la diagonal, un camino y su
   tiempo, p_ij(h) con h pequeño, π de dos estados. Enter responde; un
   error muestra la respuesta y pasa a la siguiente (se aprende igual).
   La racha sube la nota de cada acierto.

   `jugarCon(generador, ejemplo)` arma la misma máquina con otro banco de
   preguntas: la pizarra del mercado (minijuegos/pizarra.js) es esta
   misma con las cuentas del proceso de Poisson.
   ============================================================ */

import { preguntaRapida } from '../juego/generadores.js';
import { leerNumero, cerca } from '../juego/numero.js';
import { fraccion } from '../viz/cadenas.js';
import { azar } from '../viz/util.js';
import { md, tipografiar } from '../math.js';
import * as ui from '../sonido/interfaz.js';
import { vivo } from './comun.js';

const SEGUNDOS = 60;

export function jugarCon(generador, ejemplo = '5/6 · 0,25 · e^-2') {
  return (escenario, terminar) => partida(escenario, terminar, generador, ejemplo);
}

export const jugar = jugarCon(preguntaRapida);

function partida(escenario, terminar, generador, ejemplo) {
  const rng = azar(Date.now() % 1e9);
  const S = { aciertos: 0, respondidas: 0, racha: 0, mejor: 0, actual: null, fin: Date.now() + SEGUNDOS * 1000, avisado: false, acabado: false };
  escenario.innerHTML = `<div class="cn">
    <div class="mj-hud">
      <span class="mj-hud-d">Aciertos <b data-aciertos>0</b></span>
      <span class="mj-hud-d">Racha <b data-racha>0</b></span>
      <span class="mj-hud-d cn-reloj">Quedan <b data-quedan>60</b> s</span>
    </div>
    <div class="cn-barra"><i data-barra></i></div>
    <div class="cn-tarjeta" data-tarjeta></div>
    <form class="cn-form" autocomplete="off">
      <input class="lf-input cn-input" type="text" inputmode="text" spellcheck="false" placeholder="${ejemplo}">
      <button class="btn lleno mj-solo" type="submit">Enter</button>
      <button class="btn mj-solo cn-saltar" type="button">Saltar</button>
    </form>
    <p class="cn-fb" data-fb aria-live="polite"></p>
  </div>`;
  const q = k => escenario.querySelector(`[data-${k}]`);
  const input = escenario.querySelector('.cn-input');

  function nueva() {
    S.actual = generador(rng);
    const t = q('tarjeta');
    t.innerHTML = md(S.actual.md);
    t.classList.remove('entra'); void t.offsetWidth; t.classList.add('entra');
    tipografiar([t]);
    input.value = '';
    input.focus({ preventScroll: true });
  }

  function hud() {
    q('aciertos').textContent = String(S.aciertos);
    q('racha').textContent = String(S.racha);
  }

  const muestra = p => p.muestra || fraccion(p.respuesta, 3);

  function responder(saltar) {
    if (S.acabado || !S.actual) return;
    const p = S.actual;
    const x = leerNumero(input.value);
    if (!saltar && !isFinite(x)) { ui.mal(); return; }
    S.respondidas++;
    const fb = q('fb');
    if (!saltar && cerca(x, p.respuesta)) {
      S.aciertos++; S.racha++;
      S.mejor = Math.max(S.mejor, S.racha);
      ui.paso(Math.min(10, S.racha));
      fb.className = 'cn-fb bien';
      fb.textContent = S.racha >= 3 ? `¡Bien! Racha de ${S.racha}` : '¡Bien!';
    } else {
      S.racha = 0;
      if (saltar) ui.clic(); else ui.mal();
      fb.className = 'cn-fb mal';
      fb.textContent = `Era ${muestra(p)}.`;
    }
    hud();
    nueva();
  }

  const reloj = setInterval(() => {
    if (!vivo(escenario)) { clearInterval(reloj); return; }
    const quedan = Math.max(0, (S.fin - Date.now()) / 1000);
    q('quedan').textContent = String(Math.ceil(quedan));
    q('barra').style.transform = `scaleX(${(quedan / SEGUNDOS).toFixed(3)})`;
    escenario.querySelector('.cn-reloj').classList.toggle('urgente', quedan <= 10);
    if (quedan <= 10 && !S.avisado) { S.avisado = true; ui.aviso(); }
    if (quedan <= 0) {
      clearInterval(reloj);
      S.acabado = true;
      input.disabled = true;
      ui.alarma();
      setTimeout(() => terminar(S.aciertos, `${S.aciertos} de ${S.respondidas} respondidas · mejor racha ${S.mejor}`), 900);
    }
  }, 200);

  escenario.querySelector('.cn-form').addEventListener('submit', ev => { ev.preventDefault(); responder(false); });
  escenario.querySelector('.cn-saltar').addEventListener('click', () => responder(true));
  ui.comenzar();
  nueva();
}
