/* ============================================================
   views/musica.js — la música de fondo, vista como la cadena que es

   Lee la cadena que está sonando (sonido/ambiente.js, cadenaMusical())
   unas tres veces por segundo y la dibuja: los cinco acordes en un
   pentágono, el que suena encendido, las flechas que salen de él con su
   probabilidad de salto r_ij, cuánto lleva y con qué tasa sale. Debajo,
   la cadena de saltos: los últimos acordes visitados.

   Si el audio todavía no despertó (el navegador exige un gesto) o la
   música está apagada, se dibuja la cadena quieta y se dice cómo
   encenderla. Ver tres saltos de acorde da el logro «Oído de Markov».
   ============================================================ */

import { cadenaMusical, ACORDES, R_ACORDES, ZONAS } from '../sonido/ambiente.js';
import { cuandoDespierte } from '../sonido/mando.js';
import { marcarLogro } from '../juego/logros.js';
import { celebrarTodo } from '../juego/aviso.js';
import { icono } from './ornamentos.js';
import { md } from '../math.js';

const r = String.raw;
const PIE = r`Cinco acordes de la pentatónica de Re son los estados. En cada uno la música se queda un tiempo **exponencial** —en promedio entre 16 y 26 segundos— y después salta según una cadena de saltos $r_{ij}$ (las flechas, con su probabilidad). No hay partitura: cada vez que entras suena distinto. Las campanas llegan como un **proceso de Poisson**, y su altura da un paseo de nacimiento y muerte por la escala. Ante un jefe, todas las tasas se **duplican**.

Mira «Lleva»: aunque un acorde lleve 40 segundos, no está «por terminar». Lo que le falta sigue siendo $\exp(v_i)$: es la falta de memoria, sonando.`;

const W = 420, H = 300, CX = 210, CY = 150, R = 108, RN = 31;

function posiciones() {
  return ACORDES.map((_, k) => {
    const a = -Math.PI / 2 + k * 2 * Math.PI / ACORDES.length;
    return [CX + R * Math.cos(a), CY + R * Math.sin(a)];
  });
}

const f = x => String(Math.round(x * 10) / 10);

function flecha(p, q, grosor, clase) {
  const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L;
  const a = [p[0] + ux * (RN + 4), p[1] + uy * (RN + 4)];
  const b = [q[0] - ux * (RN + 6), q[1] - uy * (RN + 6)];
  const n = [-uy * 9, ux * 9];
  const c = [(a[0] + b[0]) / 2 + n[0], (a[1] + b[1]) / 2 + n[1]];
  const tx = b[0] - c[0], ty = b[1] - c[1], tl = Math.hypot(tx, ty), vx = tx / tl, vy = ty / tl;
  const p1 = [b[0] - vx * 9 - vy * 5, b[1] - vy * 9 + vx * 5], p2 = [b[0] - vx * 9 + vy * 5, b[1] - vy * 9 - vx * 5];
  return `<path class="${clase}" stroke-width="${f(grosor)}" d="M${f(a[0])} ${f(a[1])}Q${f(c[0])} ${f(c[1])} ${f(b[0])} ${f(b[1])}"/>
    <path class="${clase} mu-punta" d="M${f(p1[0])} ${f(p1[1])}L${f(b[0])} ${f(b[1])}L${f(p2[0])} ${f(p2[1])}"/>
    <text class="mu-r" x="${f(c[0] + n[0] * 0.9)}" y="${f(c[1] + n[1] * 0.9 + 4)}" text-anchor="middle">${Math.round(100 * grosor / 6)}%</text>`;
}

function dibujo(estado) {
  const P = posiciones();
  const act = estado && estado.actual !== null ? estado.actual : null;
  let s = '';
  /* Todas las conexiones, tenues. */
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
    s += `<line class="mu-red" x1="${f(P[i][0])}" y1="${f(P[i][1])}" x2="${f(P[j][0])}" y2="${f(P[j][1])}"/>`;
  }
  /* Las salidas del acorde actual, con su r_ij. */
  if (act !== null) {
    R_ACORDES[act].forEach((rr, j) => { if (rr > 0) s += flecha(P[act], P[j], rr * 6, 'mu-flecha'); });
  }
  P.forEach(([x, y], k) => {
    const on = k === act;
    s += `<g class="mu-nodo${on ? ' on' : ''}">
      ${on ? `<circle class="mu-halo" cx="${f(x)}" cy="${f(y)}" r="${RN + 7}"/>` : ''}
      <circle class="mu-c" cx="${f(x)}" cy="${f(y)}" r="${RN}"/>
      <text class="mu-t" x="${f(x)}" y="${f(y + 4.5)}" text-anchor="middle">${ACORDES[k].nombre}</text>
    </g>`;
  });
  return `<svg class="mu-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="La cadena de acordes de la música de fondo">${s}</svg>`;
}

export function musicaHTML() {
  return `<figure class="b-estudio musica" id="musica" data-musica>
    <div class="b-estudio-cab"><span class="etq">${icono('nota')} En vivo · la música de fondo</span></div>
    <div class="b-estudio-tit">Lo que estás oyendo es una cadena de Markov a tiempo continuo</div>
    <div class="mu-cuerpo">
      <div class="mu-lienzo">${dibujo(null)}</div>
      <div class="mu-lado">
        <dl class="mu-lect">
          <div><dt>Acorde (estado)</dt><dd data-mu="actual">—</dd></div>
          <div><dt>Lleva</dt><dd data-mu="lleva">—</dd></div>
          <div><dt>Tasa de salida $v_i$</dt><dd data-mu="tasa">—</dd></div>
          <div><dt>Campanas (Poisson)</dt><dd data-mu="campanas">—</dd></div>
        </dl>
        <p class="mu-nota" data-mu="nota">Toca cualquier parte de la página (o una tecla) para encender la música: el navegador no deja sonar nada antes.</p>
      </div>
    </div>
    <div class="mu-historia" aria-label="La cadena de saltos: los últimos acordes"><span class="mu-historia-etq">Cadena de saltos</span><span data-mu="historia"></span></div>
    <figcaption class="b-fig-pie">${md(PIE)}</figcaption>
  </figure>`;
}

const fmt = x => x.toFixed(1).replace('.', ',');

/** Monta los widgets de `raiz` (normalmente uno). */
export function montarMusica(raiz) {
  const el = raiz.querySelector('[data-musica]');
  if (!el) return;
  const q = k => el.querySelector(`[data-mu="${k}"]`);
  let ultimo = null, saltosVistos = 0, temporizador = 0;

  function pintar() {
    if (!el.isConnected) { clearInterval(temporizador); return; }
    const c = cadenaMusical();
    if (!c || c.actual === null) {
      q('nota').hidden = false;
      return;
    }
    q('nota').hidden = true;
    if (c.actual !== ultimo) {
      if (ultimo !== null) saltosVistos++;
      ultimo = c.actual;
      el.querySelector('.mu-lienzo').innerHTML = dibujo(c);
      if (saltosVistos >= 3) { marcarLogro('oido'); celebrarTodo(); }
      q('historia').innerHTML = c.historia.slice(-9).map((k, i, a) =>
        `<span class="mu-chip${i === a.length - 1 ? ' on' : ''}">${ACORDES[k].nombre}</span>`).join('<span class="mu-sep">→</span>');
    }
    const v = (ZONAS[c.zona] || 1) / ACORDES[c.actual].media;
    q('actual').textContent = ACORDES[c.actual].nombre;
    q('lleva').textContent = fmt(Math.max(0, c.ahora - c.desde)) + ' s';
    q('tasa').textContent = `1/${Math.round(1 / v)} por s${c.zona === 'jefe' ? ' (jefe: ×2)' : ''}`;
    q('campanas').textContent = String(c.campanas);
  }

  cuandoDespierte(pintar);
  temporizador = setInterval(pintar, 300);
  pintar();
}
