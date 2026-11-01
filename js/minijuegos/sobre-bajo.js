/* ============================================================
   minijuegos/sobre-bajo.js — Más o menos (apuestas sobre un conteo)

   Diez rondas. Un escenario del mercado (bloques de Bitcoin, operaciones
   en bloque, siniestros, órdenes de un cliente) con su tasa, una ventana
   de tiempo y una línea k. La casa paga cuotas por «más de k» y por
   «k o menos» eventos en la ventana. Se apuesta 10 fichas a una, o se
   pasa; después la ventana corre en vivo.

   Como en la carrera de relojes, el puntaje son las BUENAS DECISIONES:
     P(N_t ≤ k) = Σ_{j≤k} e^{−λt}(λt)^j/j!,   VE = p·cuota − 1,
   y se apuesta a lo de mayor VE si es positivo, o se pasa.
   ============================================================ */

import { rondaSobreBajo, analizarSobreBajo, buenaSobreBajo, simularVentana } from '../juego/mercado.js';
import { azar } from '../viz/util.js';
import { tipografiar } from '../math.js';
import * as ui from '../sonido/interfaz.js';
import { vivo, num } from './comun.js';

const RONDAS = 10, APUESTA = 10;

const tasaTxt = E => (E.tasa < 1 ? `1 cada ${num(1 / E.tasa, 0)} ${E.unidad}` : `${num(E.tasa, 1)} por ${E.unidad === 'h' ? 'hora' : E.unidad}`);

export function jugar(escenario, terminar) {
  const rng = azar(Date.now() % 1e9);
  const S = { k: 0, fichas: 100, buenas: 0, R: null };
  escenario.innerHTML = `<div class="sb">
    <div class="mj-hud">
      <span class="mj-hud-d">Ronda <b data-ronda>1/${RONDAS}</b></span>
      <span class="mj-hud-d">Fichas <b data-fichas>100</b></span>
      <span class="mj-hud-d">Buenas decisiones <b data-buenas>0</b></span>
    </div>
    <p class="sb-escena" data-escena></p>
    <div class="sb-ventana" data-ventana></div>
    <div class="cr-ops" data-ops></div>
    <div class="cr-analisis" data-analisis></div>
  </div>`;
  const q = k => escenario.querySelector(`[data-${k}]`);

  function hud() {
    q('ronda').textContent = `${Math.min(S.k + 1, RONDAS)}/${RONDAS}`;
    q('fichas').textContent = String(S.fichas);
    q('buenas').textContent = String(S.buenas);
  }

  function ventana(eventos, hasta) {
    const R = S.R;
    const marcas = eventos.filter(x => x <= hasta).map(x => {
      const px = (8 + 584 * x / R.t).toFixed(1);
      return `<line x1="${px}" y1="8" x2="${px}" y2="40"/>`;
    }).join('');
    const cur = (8 + 584 * Math.min(1, hasta / R.t)).toFixed(1);
    const n = eventos.filter(x => x <= hasta).length;
    return `<svg class="sb-svg" viewBox="0 0 600 48" preserveAspectRatio="none" aria-hidden="true">
        <line class="ep-base" x1="8" y1="24" x2="592" y2="24"/><g class="ep-marcas">${marcas}</g>
        <line class="sb-cursor" x1="${cur}" y1="2" x2="${cur}" y2="46"/></svg>
      <span class="sb-cuenta">${n} ${n === 1 ? 'evento' : 'eventos'}</span>`;
  }

  function ronda() {
    S.R = rondaSobreBajo(rng);
    const R = S.R, E = R.escenario;
    q('escena').innerHTML = `Llegan <b>${E.que}</b> como un proceso de Poisson, en promedio ${tasaTxt(E)}. Ventana: <b>${num(R.t, 1)} ${E.unidad}</b>. Línea: <b>${R.k}</b>.`;
    q('ventana').innerHTML = ventana([], 0);
    q('analisis').innerHTML = '';
    q('ops').innerHTML = `<p class="cr-guia">Apuestas ${APUESTA} fichas. Si gana, cobras ${APUESTA} × cuota.</p>
      <button type="button" class="mj-op mj-solo" data-o="mas"><span>Más de ${R.k}</span><b>×${num(R.cuotaMas, 1)}</b></button>
      <button type="button" class="mj-op mj-solo" data-o="menos"><span>${R.k} o menos</span><b>×${num(R.cuotaMenos, 1)}</b></button>
      <button type="button" class="mj-op mj-solo mj-pasar" data-o="pasar"><span>Pasar</span><b>0</b></button>`;
    hud();
  }

  function correr(eleccion) {
    const R = S.R;
    escenario.querySelectorAll('.mj-op').forEach(b => { b.disabled = true; b.classList.toggle('elegida', b.dataset.o === eleccion); });
    const ev = simularVentana(rng, R);
    const buena = buenaSobreBajo(R, eleccion);
    if (buena) S.buenas++;
    ui.reproducir();
    const t0 = performance.now(), dur = 1800;
    let vistos = 0;
    function cuadro(ts) {
      if (!vivo(escenario)) return;
      const u = Math.min(1, (ts - t0) / dur);
      const hasta = u * R.t;
      const n = ev.filter(x => x <= hasta).length;
      if (n > vistos) { vistos = n; ui.paso(Math.min(12, n)); }
      q('ventana').innerHTML = ventana(ev, hasta);
      if (u < 1) { requestAnimationFrame(cuadro); return; }
      resultado(eleccion, ev.length, buena);
    }
    requestAnimationFrame(cuadro);
  }

  function resultado(eleccion, n, buena) {
    const R = S.R;
    let gana = null;
    if (eleccion !== 'pasar') {
      const cuota = eleccion === 'mas' ? R.cuotaMas : R.cuotaMenos;
      gana = eleccion === 'mas' ? n > R.k : n <= R.k;
      S.fichas += gana ? Math.round(APUESTA * (cuota - 1)) : -APUESTA;
    }
    if (gana) ui.xp(20); else if (gana === false) ui.mal();
    setTimeout(() => (buena ? ui.bien() : ui.mal()), 420);
    const { ops, mejorVE } = analizarSobreBajo(R);
    const m = num(R.m, 2).replace(',', '{,}');
    const formula = o => (o.id === 'menos'
      ? `$\\sum_{j\\le${R.k}}e^{-${m}}\\frac{${m}^j}{j!}$`
      : `$1-\\sum_{j\\le${R.k}}e^{-${m}}\\frac{${m}^j}{j!}$`);
    q('analisis').innerHTML = `
      <p class="cr-veredicto ${buena ? 'bien' : 'mal'}">${buena ? '✓ Buena decisión' : '✗ Había algo mejor'} · ${n} ${n === 1 ? 'evento' : 'eventos'} · ${gana === null ? 'pasaste' : gana ? '¡ganaste!' : 'perdiste la apuesta'}</p>
      <table class="tabla cr-tabla">
        <thead><tr><th>Opción</th><th>p</th><th>Cuota</th><th>VE = p·cuota − 1</th></tr></thead>
        <tbody>${ops.map(o => `<tr class="${o.ve === mejorVE && o.ve > 0 ? 'mejor' : ''}${eleccion === o.id ? ' tuya' : ''}">
          <td>${o.id === 'mas' ? `más de ${R.k}` : `${R.k} o menos`}</td><td>${formula(o)} = ${num(o.p, 3)}</td><td>×${num(o.cuota, 1)}</td><td>${o.ve >= 0 ? '+' : ''}${num(o.ve, 2)}</td></tr>`).join('')}
          <tr class="${mejorVE <= 0.02 ? 'mejor' : ''}${eleccion === 'pasar' ? ' tuya' : ''}"><td>pasar</td><td>—</td><td>—</td><td>0</td></tr>
        </tbody>
      </table>
      <p class="cr-nota muted">En la ventana, el número de eventos es Poisson de media λt = ${num(R.m, 2)}.</p>
      <button type="button" class="btn lleno mj-sig mj-solo">${S.k + 1 < RONDAS ? 'Siguiente ronda →' : 'Ver el resultado'}</button>`;
    tipografiar([q('analisis')]);
    hud();
  }

  escenario.addEventListener('click', ev => {
    const b = ev.target && ev.target.closest ? ev.target.closest('button') : null;
    if (!b || b.disabled) return;
    if (b.classList.contains('mj-op')) { ui.elegir(['mas', 'menos', 'pasar'].indexOf(b.dataset.o)); correr(b.dataset.o); }
    else if (b.classList.contains('mj-sig')) {
      S.k++;
      if (S.k >= RONDAS) terminar(S.buenas, `${S.fichas} fichas al final (empezaste con 100) · ${S.buenas}/${RONDAS} decisiones con el mejor valor esperado`);
      else { ui.clic(); ronda(); }
    }
  });

  ui.comenzar();
  ronda();
}
