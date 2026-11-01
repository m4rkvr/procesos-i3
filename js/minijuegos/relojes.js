/* ============================================================
   minijuegos/relojes.js — Carrera de relojes (apuestas)

   Diez rondas. En cada una, tres relojes exponenciales de tasas a la
   vista y una casa que paga cuotas: por cada reloj que suene primero y
   por «el primero suena antes de t*». Se apuestan 10 fichas a UNA opción
   (o se pasa) y la carrera corre.

   El puntaje no son las fichas (ahí manda la suerte) sino las BUENAS
   DECISIONES: apostar a la opción de mayor valor esperado cuando es
   positivo, o pasar cuando ninguna lo es. Para eso hay que saber
     P(gana j) = q_j / v           y        P(mín ≤ t*) = 1 − e^{−v t*},
   y comparar con la cuota: VE = p·cuota − 1. Después de cada carrera se
   muestran las cuentas.
   ============================================================ */

import { rondaApuesta, analizarApuesta, buenaDecision } from '../juego/generadores.js';
import { carrera } from '../viz/cadenas.js';
import { azar } from '../viz/util.js';
import { tipografiar } from '../math.js';
import * as ui from '../sonido/interfaz.js';
import { vivo, num } from './comun.js';

const RONDAS = 10, APUESTA = 10;
const NOM = ['A', 'B', 'C'];

export function jugar(escenario, terminar) {
  const rng = azar(Date.now() % 1e9);
  const S = { k: 0, fichas: 100, buenas: 0, R: null };
  escenario.innerHTML = `<div class="cr">
    <div class="mj-hud">
      <span class="mj-hud-d">Ronda <b data-ronda>1/${RONDAS}</b></span>
      <span class="mj-hud-d">Fichas <b data-fichas>100</b></span>
      <span class="mj-hud-d">Buenas decisiones <b data-buenas>0</b></span>
    </div>
    <div class="cr-pista" data-pista></div>
    <div class="cr-ops" data-ops></div>
    <div class="cr-analisis" data-analisis></div>
  </div>`;
  const q = k => escenario.querySelector(`[data-${k}]`);

  function hud() {
    q('ronda').textContent = `${Math.min(S.k + 1, RONDAS)}/${RONDAS}`;
    q('fichas').textContent = String(S.fichas);
    q('buenas').textContent = String(S.buenas);
  }

  function pista(tiempos, cursor, ganador) {
    const R = S.R;
    const tope = tiempos ? Math.max(...tiempos.map(x => Math.min(x, 4 / R.v))) * 1.08 : 1;
    return R.q.map((x, j) => {
      const largo = tiempos ? Math.min(1, Math.min(cursor, tiempos[j]) / tope) : 0;
      const sono = tiempos && cursor >= tiempos[j];
      return `<div class="cr-reloj${sono ? (j === ganador ? ' gana' : ' tarde') : ''}">
        <span class="cr-nom">Reloj ${NOM[j]}</span><span class="cr-tasa">tasa ${num(x, 1)}</span>
        <span class="cr-barra"><i style="transform:scaleX(${largo.toFixed(3)})"></i>${tiempos ? `<em class="cr-t" style="left:${(100 * Math.min(1, R.tEstrella / tope)).toFixed(1)}%"></em>` : ''}</span>
        <span class="cr-res">${sono ? num(tiempos[j], 2) : ''}</span>
      </div>`;
    }).join('');
  }

  function ronda() {
    S.R = rondaApuesta(rng);
    const R = S.R;
    q('pista').innerHTML = pista(null);
    q('analisis').innerHTML = '';
    q('ops').innerHTML = `<p class="cr-guia">Apuestas ${APUESTA} fichas a una opción. Si gana, cobras ${APUESTA} × cuota.</p>
      ${R.q.map((x, j) => `<button type="button" class="mj-op mj-solo" data-o="${j}"><span>Gana el reloj ${NOM[j]}</span><b>×${num(R.cuotas[j], 1)}</b></button>`).join('')}
      <button type="button" class="mj-op mj-solo" data-o="antes"><span>El primero suena antes de t = ${num(R.tEstrella, 2)}</span><b>×${num(R.cuotaAntes, 1)}</b></button>
      <button type="button" class="mj-op mj-solo mj-pasar" data-o="pasar"><span>Pasar</span><b>0</b></button>`;
    hud();
  }

  function correr(eleccion) {
    const R = S.R;
    escenario.querySelectorAll('.mj-op').forEach(b => { b.disabled = true; b.classList.toggle('elegida', b.dataset.o === eleccion); });
    const c = carrera(rng, R.q);
    const buena = buenaDecision(R, eleccion);
    if (buena) S.buenas++;
    ui.reproducir();
    const t0 = performance.now(), dur = 1700;
    const tope = Math.max(...c.tiempos.map(x => Math.min(x, 4 / R.v))) * 1.08;
    function cuadro(ts) {
      if (!vivo(escenario)) return;
      const u = Math.min(1, (ts - t0) / dur);
      q('pista').innerHTML = pista(c.tiempos, u * tope, c.ganador);
      if (u < 1) { requestAnimationFrame(cuadro); return; }
      resultado(eleccion, c, buena);
    }
    requestAnimationFrame(cuadro);
  }

  function resultado(eleccion, c, buena) {
    const R = S.R;
    let gana = null;
    if (eleccion !== 'pasar') {
      const cuota = eleccion === 'antes' ? R.cuotaAntes : R.cuotas[Number(eleccion)];
      gana = eleccion === 'antes' ? c.min <= R.tEstrella : Number(eleccion) === c.ganador;
      S.fichas += gana ? Math.round(APUESTA * (cuota - 1)) : -APUESTA;
    }
    if (gana) ui.xp(20); else if (gana === false) ui.mal();
    setTimeout(() => (buena ? ui.bien() : ui.mal()), 420);
    const { ops, mejorVE } = analizarApuesta(R);
    const nombre = o => (o.id === 'antes' ? `antes de ${num(R.tEstrella, 2)}` : `gana ${NOM[Number(o.id)]}`);
    const formula = o => (o.id === 'antes'
      ? `$1-e^{-${num(R.v, 1).replace(',', '{,}')}\\cdot${num(R.tEstrella, 2).replace(',', '{,}')}}$`
      : `$${num(R.q[Number(o.id)], 1).replace(',', '{,}')}/${num(R.v, 1).replace(',', '{,}')}$`);
    q('analisis').innerHTML = `
      <p class="cr-veredicto ${buena ? 'bien' : 'mal'}">${buena ? '✓ Buena decisión' : '✗ Había algo mejor'} · ${gana === null ? 'pasaste' : gana ? `¡ganaste! (${c.min <= R.tEstrella ? 'sonó antes de t' : 'sonó después de t'})` : 'perdiste la apuesta'}</p>
      <table class="tabla cr-tabla">
        <thead><tr><th>Opción</th><th>p</th><th>Cuota</th><th>VE = p·cuota − 1</th></tr></thead>
        <tbody>${ops.map(o => `<tr class="${o.ve === mejorVE && o.ve > 0 ? 'mejor' : ''}${eleccion === o.id ? ' tuya' : ''}">
          <td>${nombre(o)}</td><td>${formula(o)} = ${num(o.p, 2)}</td><td>×${num(o.cuota, 1)}</td><td>${o.ve >= 0 ? '+' : ''}${num(o.ve, 2)}</td></tr>`).join('')}
          <tr class="${mejorVE <= 0.02 ? 'mejor' : ''}${eleccion === 'pasar' ? ' tuya' : ''}"><td>pasar</td><td>—</td><td>—</td><td>0</td></tr>
        </tbody>
      </table>
      <p class="cr-nota muted">v = ${num(R.q[0], 1)} + ${num(R.q[1], 1)} + ${num(R.q[2], 1)} = ${num(R.v, 1)}: el primero en sonar es exp(${num(R.v, 1)}), y gana cada reloj con su tasa sobre v.</p>
      <button type="button" class="btn lleno mj-sig mj-solo">${S.k + 1 < RONDAS ? 'Siguiente ronda →' : 'Ver el resultado'}</button>`;
    tipografiar([q('analisis')]);
    hud();
  }

  escenario.addEventListener('click', ev => {
    const b = ev.target && ev.target.closest ? ev.target.closest('button') : null;
    if (!b || b.disabled) return;
    if (b.classList.contains('mj-op')) { ui.elegir(['0', '1', '2', 'antes', 'pasar'].indexOf(b.dataset.o)); correr(b.dataset.o); }
    else if (b.classList.contains('mj-sig')) {
      S.k++;
      if (S.k >= RONDAS) terminar(S.buenas, `${S.fichas} fichas al final (empezaste con 100) · ${S.buenas}/${RONDAS} decisiones con el mejor valor esperado`);
      else { ui.clic(); ronda(); }
    }
  });

  ui.comenzar();
  ronda();
}
