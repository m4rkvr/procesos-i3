/* ============================================================
   minijuegos/filas.js — Lluvia de filas

   Caen filas de generadores con un hueco. Se escribe lo que falta en la
   de MÁS ABAJO (la marcada) y Enter: si está bien, revienta; si toca el
   suelo, se pierde una vida. Tres vidas.

   Lo que se entrena, por nivel (juego/generadores.js, filaQ):
     1  falta la diagonal: q_ii = −(suma de las otras);
     2  falta una tasa fuera de la diagonal (la fila suma cero);
     3  dados v_i y r_ij, ¿q_ij? (= v_i r_ij);
     4  dada la fila, ¿r_ij? (= q_ij / v_i);
     5+ filas de cuatro y tasas más grandes.
   Sube de nivel cada 6 filas; cada nivel cae más rápido. Acertar seguido
   multiplica (×2 desde 4 seguidas, ×3 desde 8…) y la nota sube con la racha.
   ============================================================ */

import { filaQ } from '../juego/generadores.js';
import { leerNumero, cerca } from '../juego/numero.js';
import { fraccion } from '../viz/cadenas.js';
import { azar } from '../viz/util.js';
import * as ui from '../sonido/interfaz.js';
import { vivo } from './comun.js';

const ALTO_FILA = 58;

/** «q₂₁» → q<sub>21</sub>: los subíndices Unicode no están en la letra de la página. */
const SUBS = '₀₁₂₃₄₅₆₇₈₉';
const conSub = s => String(s).replace(/[₀-₉]+/g, m => `<sub>${m.split('').map(c => SUBS.indexOf(c)).join('')}</sub>`);

function filaHTML(f) {
  if (f.tipo === 'vr') {
    return `<span class="lf-est">estado ${f.estado}</span>
      <span class="lf-celdas"><b>${conSub(f.celdas[0])}</b><b>${conSub(f.celdas[1])}</b></span>
      <span class="lf-pide">${conSub(f.pide)} = ?</span>`;
  }
  return `<span class="lf-est">fila ${f.estado}</span>
    <span class="lf-celdas">(${f.celdas.map((c, k) => `<b class="${k === f.hueco ? 'lf-hueco' : k === f.estado ? 'lf-diag' : ''}">${c}</b>`).join('')})</span>
    <span class="lf-pide">${conSub(f.pide)} = ?</span>`;
}

export function jugar(escenario, terminar) {
  const rng = azar(Date.now() % 1e9);
  escenario.innerHTML = `<div class="lf">
    <div class="mj-hud">
      <span class="mj-hud-d">Vidas <b data-vidas>♥♥♥</b></span>
      <span class="mj-hud-d">Nivel <b data-nivel>1</b></span>
      <span class="mj-hud-d">Racha <b data-combo>0</b></span>
      <span class="mj-hud-d">Puntos <b data-puntos>0</b></span>
    </div>
    <div class="lf-pozo" data-pozo><div class="lf-suelo"></div></div>
    <form class="lf-form" autocomplete="off">
      <label class="lf-etq" for="lfInput">Lo que falta en la fila marcada</label>
      <input id="lfInput" class="lf-input" type="text" inputmode="text" spellcheck="false" placeholder="−5 · 2/3 · 4">
      <button class="btn lleno mj-solo" type="submit">Enter</button>
    </form>
    <p class="lf-ayuda muted">Fila de un generador: <b>suma cero</b>. Diagonal: <b>q<sub>ii</sub> = −v<sub>i</sub></b>. Fuera: <b>q<sub>ij</sub> = v<sub>i</sub> r<sub>ij</sub></b>.</p>
  </div>`;
  const pozo = escenario.querySelector('[data-pozo]');
  const input = escenario.querySelector('.lf-input');
  const q = k => escenario.querySelector(`[data-${k}]`);
  const S = { filas: [], vidas: 3, puntos: 0, combo: 0, mejorCombo: 0, nivel: 1, hechas: 0, ultimo: null, sig: 0, fin: false };

  function pintarHud() {
    q('vidas').textContent = '♥'.repeat(S.vidas) + '♡'.repeat(3 - S.vidas);
    q('nivel').textContent = String(S.nivel);
    q('combo').textContent = S.combo >= 4 ? `${S.combo} ×${1 + Math.floor(S.combo / 4)}` : String(S.combo);
    q('puntos').textContent = String(S.puntos);
  }

  function soltar() {
    const def = filaQ(rng, S.nivel);
    const el = document.createElement('div');
    el.className = 'lf-fila tipo-' + def.tipo;
    el.innerHTML = filaHTML(def);
    pozo.appendChild(el);
    const ancho = pozo.clientWidth;
    const x = 8 + rng() * Math.max(0, ancho - 290 - 16);
    el.style.left = Math.round(Math.max(6, x)) + 'px';
    S.filas.push({ el, def, y: -ALTO_FILA });
  }

  function objetivo() {
    let o = null;
    S.filas.forEach(f => { if (!f.muerta && (!o || f.y > o.y)) o = f; });
    S.filas.forEach(f => f.el.classList.toggle('objetivo', f === o));
    return o;
  }

  function flotante(f, txt, clase) {
    const t = document.createElement('span');
    t.className = 'lf-flota ' + clase;
    t.textContent = txt;
    t.style.left = f.el.style.left;
    t.style.top = Math.round(f.y) + 'px';
    pozo.appendChild(t);
    setTimeout(() => t.remove(), 900);
  }

  function quitar(f, clase) {
    f.muerta = true;
    f.el.classList.add(clase);
    setTimeout(() => f.el.remove(), 420);
    S.filas = S.filas.filter(x => x !== f);
  }

  function acabar() {
    if (S.fin) return;
    S.fin = true;
    ui.alarma();
    S.filas.forEach(f => f.el.classList.add('apagada'));
    input.disabled = true;
    setTimeout(() => terminar(S.puntos, `Nivel ${S.nivel} · ${S.hechas} filas · racha máxima ${S.mejorCombo}`), 1100);
  }

  function cuadro(ts) {
    if (!vivo(escenario) || S.fin) return;
    if (S.ultimo === null) { S.ultimo = ts; S.sig = ts + 300; }
    const dt = Math.min(0.05, (ts - S.ultimo) / 1000);
    S.ultimo = ts;
    const intervalo = Math.max(1500, 3900 - 330 * (S.nivel - 1));
    if (ts >= S.sig && S.filas.length < 6) { soltar(); S.sig = ts + intervalo; }
    const vel = 24 + 7 * S.nivel;
    const fondo = pozo.clientHeight - ALTO_FILA - 4;
    for (const f of S.filas.slice()) {
      f.y += vel * dt;
      f.el.style.transform = `translateY(${f.y.toFixed(1)}px)`;
      if (f.y >= fondo) {
        quitar(f, 'choca');
        S.vidas--; S.combo = 0;
        ui.impacto();
        pozo.classList.remove('temblor'); void pozo.offsetWidth; pozo.classList.add('temblor');
        flotante(f, 'era ' + fraccion(f.def.respuesta), 'mal');
        pintarHud();
        if (S.vidas <= 0) { acabar(); return; }
      }
    }
    objetivo();
    requestAnimationFrame(cuadro);
  }

  escenario.querySelector('.lf-form').addEventListener('submit', ev => {
    ev.preventDefault();
    if (S.fin) return;
    const f = objetivo();
    const x = leerNumero(input.value);
    if (!f || !isFinite(x)) { ui.mal(); return; }
    if (cerca(x, f.def.respuesta, 1e-3)) {
      S.combo++; S.hechas++;
      S.mejorCombo = Math.max(S.mejorCombo, S.combo);
      const extra = f.def.tipo === 'vr' || f.def.tipo === 'r' ? 1.5 : 1;
      const gana = Math.round(10 * extra * (1 + Math.floor(S.combo / 4)));
      S.puntos += gana;
      flotante(f, '+' + gana, 'bien');
      quitar(f, 'rota');
      ui.paso(Math.min(10, S.combo));
      const nivel = 1 + Math.floor(S.hechas / 6);
      if (nivel > S.nivel) { S.nivel = nivel; ui.nivel(); }
      input.value = '';
    } else {
      S.combo = 0;
      ui.mal();
      f.el.classList.remove('mal'); void f.el.offsetWidth; f.el.classList.add('mal');
      input.select();
    }
    pintarHud();
  });

  pintarHud();
  ui.comenzar();
  input.focus({ preventScroll: true });
  requestAnimationFrame(cuadro);
}
