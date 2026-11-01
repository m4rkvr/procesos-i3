/* ============================================================
   minijuegos/mecha.js — La mecha sin memoria

   Cinco rondas. Se enciende una mecha cuya vida es exp(λ), con λ a la
   vista. Cada segundo encendida suma 10 puntos a la ronda; «¡Plantarse!»
   (o la barra espaciadora) los guarda; si explota antes, se pierden.

   La lección está en lo que NO cambia: la mecha no se acorta y el
   «riesgo del próximo segundo», 1 − e^{−λ}, es el mismo a los 0 s que a
   los 5 s. Lo que sí crece es lo que hay en juego. Plantarse en t da en
   promedio 10·t·e^{−λt}, que es máximo en t = 1/λ: la vida media de la
   mecha. Al final de cada ronda se muestra cuánto valía tu decisión.
   ============================================================ */

import { MECHA, esperanzaMecha } from '../juego/generadores.js';
import { expo } from '../viz/cadenas.js';
import { azar } from '../viz/util.js';
import { tipografiar } from '../math.js';
import * as ui from '../sonido/interfaz.js';
import { vivo, num } from './comun.js';

function bomba(estado) {
  return `<svg class="mc-bomba ${estado}" viewBox="0 0 220 150" aria-hidden="true">
    <path class="mc-mecha" d="M118 52 C134 30 150 46 164 30 S188 18 196 30"/>
    <circle class="mc-cuerpo" cx="90" cy="92" r="46"/>
    <rect class="mc-tapa" x="104" y="44" width="22" height="16" transform="rotate(35 115 52)"/>
    <circle class="mc-brillo" cx="72" cy="76" r="9"/>
    <g class="mc-chispa"><circle cx="196" cy="30" r="5"/><path d="M196 18v-8M206 24l7-5M208 34l8 2M186 22l-6-6"/></g>
    <g class="mc-boom"><circle cx="90" cy="92" r="60"/><path d="M90 20l10 40 34-26-16 38 44 6-40 16 26 34-38-18-8 42-12-42-38 18 26-34-40-16 44-6-16-38 34 26z"/></g>
  </svg>`;
}

export function jugar(escenario, terminar) {
  const rng = azar(Date.now() % 1e9);
  const g = MECHA.puntosPorSegundo;
  const S = { k: 0, total: 0, valor: 0, ideal: 0, encendida: false, t0: 0, T: 0, raf: 0 };
  escenario.innerHTML = `<div class="mc">
    <div class="mj-hud">
      <span class="mj-hud-d">Ronda <b data-ronda>1/5</b></span>
      <span class="mj-hud-d">Guardados <b data-total>0</b></span>
    </div>
    <div class="mc-escena">
      <div class="mc-dibujo" data-dibujo>${bomba('quieta')}</div>
      <dl class="mc-lect">
        <div><dt>Tasa λ</dt><dd data-lambda></dd></div>
        <div><dt>Encendida hace</dt><dd data-lleva>0,0 s</dd></div>
        <div><dt>En juego</dt><dd data-juego>0</dd></div>
        <div class="mc-riesgo"><dt>Riesgo del próximo segundo</dt><dd data-riesgo></dd></div>
      </dl>
    </div>
    <p class="mc-nota">La mecha <b>no se acorta</b>: no tiene memoria. Fíjate en el riesgo del próximo segundo mientras arde.</p>
    <div class="mc-acciones" data-acciones></div>
    <div class="mc-analisis" data-analisis></div>
  </div>`;
  const q = k => escenario.querySelector(`[data-${k}]`);

  function preparar() {
    const l = MECHA.tasas[S.k];
    q('ronda').textContent = `${S.k + 1}/${MECHA.tasas.length}`;
    q('lambda').textContent = `${num(l, 2)} por s · vida media ${num(1 / l, 2)} s`;
    q('riesgo').textContent = `${num(100 * (1 - Math.exp(-l)), 0)} %`;
    q('lleva').textContent = '0,0 s';
    q('juego').textContent = '0';
    q('dibujo').innerHTML = bomba('quieta');
    q('analisis').innerHTML = '';
    q('acciones').innerHTML = '<button type="button" class="btn lleno mj-solo mc-encender">Encender la mecha</button>';
  }

  function encender() {
    const l = MECHA.tasas[S.k];
    S.T = expo(rng, l);
    S.t0 = performance.now();
    S.encendida = true;
    q('dibujo').innerHTML = bomba('ardiendo');
    q('acciones').innerHTML = '<button type="button" class="btn lleno mj-solo mc-plantar">¡Plantarse! <kbd>espacio</kbd></button>';
    ui.comenzar();
    let ultimoSeg = 0;
    const cuadro = ts => {
      if (!vivo(escenario) || !S.encendida) return;
      const t = (ts - S.t0) / 1000;
      if (t >= S.T) { explotar(); return; }
      q('lleva').textContent = num(t, 1) + ' s';
      q('juego').textContent = String(Math.floor(g * t));
      const seg = Math.floor(t);
      if (seg > ultimoSeg) { ultimoSeg = seg; ui.tic(seg); }
      S.raf = requestAnimationFrame(cuadro);
    };
    S.raf = requestAnimationFrame(cuadro);
  }

  function cierre(t, guardo) {
    const l = MECHA.tasas[S.k];
    const opt = esperanzaMecha(l, 1 / l);
    S.ideal += opt;
    let txt = `Lo mejor <b>en promedio</b> era plantarse en $t=1/\\lambda=${num(1 / l, 2).replace(',', '{,}')}$ s, que vale en promedio $10\\cdot\\tfrac1\\lambda\\cdot e^{-1}\\approx${num(opt, 1).replace(',', '{,}')}$ puntos.`;
    if (guardo) {
      const v = esperanzaMecha(l, t);
      S.valor += v;
      txt += ` Tu decisión (plantarte en ${num(t, 2)} s) valía en promedio $10\\,t\\,e^{-\\lambda t}\\approx${num(v, 1).replace(',', '{,}')}$.`;
    }
    q('analisis').innerHTML = `<p>${txt}</p><button type="button" class="btn lleno mj-solo mc-sig">${S.k + 1 < MECHA.tasas.length ? 'Siguiente ronda →' : 'Ver el resultado'}</button>`;
    tipografiar([q('analisis')]);
  }

  function plantarse() {
    if (!S.encendida) return;
    S.encendida = false;
    cancelAnimationFrame(S.raf);
    const t = (performance.now() - S.t0) / 1000;
    if (t >= S.T) { explotar(); return; }
    const pts = Math.floor(g * t);
    S.total += pts;
    q('total').textContent = String(S.total);
    q('dibujo').innerHTML = bomba('apagada');
    q('acciones').innerHTML = `<p class="mc-res bien">+${pts} guardados. Habría explotado a los ${num(S.T, 2)} s.</p>`;
    ui.xp(pts >= 30 ? 40 : 10);
    cierre(t, true);
  }

  function explotar() {
    S.encendida = false;
    q('dibujo').innerHTML = bomba('explota');
    q('lleva').textContent = num(S.T, 2) + ' s';
    q('juego').textContent = '0';
    q('acciones').innerHTML = `<p class="mc-res mal">¡Bum! a los ${num(S.T, 2)} s. Esta ronda no suma.</p>`;
    ui.impacto();
    escenario.querySelector('.mc').classList.remove('temblor'); void escenario.offsetWidth;
    escenario.querySelector('.mc').classList.add('temblor');
    cierre(null, false);
  }

  escenario.addEventListener('click', ev => {
    const b = ev.target && ev.target.closest ? ev.target.closest('button') : null;
    if (!b) return;
    if (b.classList.contains('mc-encender')) encender();
    else if (b.classList.contains('mc-plantar')) plantarse();
    else if (b.classList.contains('mc-sig')) {
      S.k++;
      if (S.k >= MECHA.tasas.length) {
        terminar(S.total, `Lo ideal en promedio eran ${num(S.ideal, 1)} puntos; tus decisiones valían en promedio ${num(S.valor, 1)}.`);
      } else { ui.clic(); preparar(); }
    }
  });
  const tecla = ev => {
    if (!vivo(escenario)) { window.removeEventListener('keydown', tecla); return; }
    if (ev.key === ' ' && S.encendida) { ev.preventDefault(); plantarse(); }
  };
  window.addEventListener('keydown', tecla);
  preparar();
}
