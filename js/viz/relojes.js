/* ============================================================
   viz/relojes.js — el reloj exponencial y los relojes que compiten

     · sinMemoria  §5: cortar la cola de la densidad en s, trasladarla y
                   reescalarla. Con la exponencial vuelve a ser la misma;
                   con la uniforme o una mezcla de exponenciales, no.
     · relojes     el resultado que sostiene el modelado: tres relojes
                   exponenciales corren, gana el primero; con muchas
                   carreras, las frecuencias van a q_j/v y el tiempo del
                   ganador a 1/v.

   Las tres distribuciones de sinMemoria tienen media 1, para que la
   comparación sea justa.
   ============================================================ */

import { carrera, expo } from './cadenas.js';
import { azar, plano, texto, seg, circ, rect, linea, bajoCurva, fmt, clamp } from './util.js';

/* ------------------------------------------------------------ sin memoria */

export const DISTRIBUCIONES = {
  expo:   { nombre: 'Exponencial', f: x => (x < 0 ? 0 : Math.exp(-x)), G: x => (x < 0 ? 1 : Math.exp(-x)), tope: 2.5 },
  unif:   { nombre: 'Uniforme en [0, 2]', f: x => (x < 0 || x > 2 ? 0 : 0.5), G: x => (x < 0 ? 1 : x > 2 ? 0 : 1 - x / 2), tope: 1.8 },
  mezcla: {
    nombre: 'Mezcla de dos exponenciales',
    f: x => (x < 0 ? 0 : 0.5 * 2 * Math.exp(-2 * x) + 0.5 * (2 / 3) * Math.exp(-2 * x / 3)),
    G: x => (x < 0 ? 1 : 0.5 * Math.exp(-2 * x) + 0.5 * Math.exp(-2 * x / 3)),
    tope: 2.5
  }
};

/** E(T − s | T > s): la vida media residual, por integración de la cola. */
export function vidaResidual(d, s) {
  const G = d.G(s);
  if (!(G > 1e-12)) return NaN;
  let acum = 0;
  const L = 30, M = 3000;
  for (let i = 0; i < M; i++) { const u = (i + 0.5) * L / M; acum += d.G(s + u); }
  return acum * L / M / G;
}

export const sinMemoria = {
  alt: 'La densidad de un tiempo de permanencia, su cola después de esperar s y esa cola reescalada al origen, comparada con la original.',
  proporcion: w => (w < 520 ? 1.05 : 0.66),
  altoMin: 360, altoMax: 520,
  inicial: () => ({ dist: 'expo', s: 0.8 }),
  controles: [
    { id: 'dist', tipo: 'opciones', etq: 'Distribución', opciones: [['expo', 'Exponencial'], ['unif', 'Uniforme'], ['mezcla', 'Mezcla']] },
    { id: 's', tipo: 'rango', etq: 'Ya esperó s', min: 0, max: e => DISTRIBUCIONES[e.dist].tope, fmt: v => fmt(v, 2) }
  ],
  reproducir: { control: 's', desde: 0, seg: 7 },
  autoplay: true,

  dibujar(e, ctx) {
    const d = DISTRIBUCIONES[e.dist];
    const s = clamp(e.s, 0, d.tope);
    const { w, h } = ctx;
    const X = 4, Y = 1.4;
    const gap = 46;
    const hArr = Math.round((h - 16 - gap - 38) / 2);
    const c1 = { x: 46, y: 16, w: w - 62, h: hArr };
    const c2 = { x: 46, y: 16 + hArr + gap, w: w - 62, h: hArr };
    const A = plano(ctx, c1, [0, X], [0, Y], 'a');
    const B = plano(ctx, c2, [0, X], [0, Y], 'b');
    let out = `<defs>${A.defs()}${B.defs()}</defs>`;
    out += A.ejes({ xt: [0, 1, 2, 3, 4], yt: [0, 0.5, 1], lx: 'x' }) + B.ejes({ xt: [0, 1, 2, 3, 4], yt: [0, 0.5, 1], lx: 'u = lo que falta' });
    const xs = [], fs = [];
    for (let i = 0; i <= 240; i++) { const x = X * i / 240; xs.push(x); fs.push(d.f(x)); }
    /* Arriba: la densidad y la cola desde s. */
    const cola = [];
    for (let i = 0; i <= 160; i++) { const x = s + (X - s) * i / 160; cola.push([A.sx(x), A.sy(Math.min(Y, d.f(x)))]); }
    out += A.abrir() + bajoCurva(cola, A.sy(0), 'fg-a2') + linea(A.pts(xs, fs.map(v => Math.min(Y, v))), 'fg-c1') + A.cerrar();
    out += seg(A.sx(s), c1.y, A.sx(s), c1.y + c1.h, 'fg-gl');
    out += texto(A.sx(s) + 6, c1.y + 14, 's', 'fg-to');
    out += texto(c1.x + c1.w - 4, c1.y + 14, 'densidad de T · sombreado: T > s', 'fg-tk', 'end');
    /* Abajo: la cola trasladada y reescalada, contra la original. */
    const G = d.G(s);
    const us = [], gs = [];
    for (let i = 0; i <= 240; i++) {
      const u = X * i / 240;
      us.push(u);
      gs.push(G > 1e-9 ? Math.min(Y + 0.2, d.f(s + u) / G) : 0);
    }
    out += B.abrir() + linea(B.pts(xs, fs.map(v => Math.min(Y, v))), 'fg-c1 fg-punteado fg-tenue');
    out += bajoCurva(B.pts(us, gs), B.sy(0), 'fg-a3') + linea(B.pts(us, gs), 'fg-c3') + B.cerrar();
    out += texto(c2.x + c2.w - 4, c2.y + 14, 'lo que falta, dado T > s  ·  punteado: T', 'fg-tk', 'end');
    const igual = e.dist === 'expo';
    out += texto(c2.x + 8, c2.y + c2.h - 10, igual ? 'Coinciden: no recuerda.' : (e.dist === 'unif' ? 'Se acorta: envejece.' : 'Se alarga: sobrevivir era señal de ser de los buenos.'), igual ? 'fg-tv' : 'fg-tx');
    const res = vidaResidual(d, s);
    const cond = G > 1e-9 ? d.G(s + 1) / G : NaN;
    return {
      svg: out,
      lecturas: [
        ['P(T > s)', fmt(G, 3)],
        ['E(T − s | T > s)', isFinite(res) ? fmt(res, 3) : '—', 'l'],
        ['P(T > s+1 | T > s)', isFinite(cond) ? fmt(cond, 3) : '—', 'l'],
        ['P(T > 1)', fmt(d.G(1), 3)]
      ]
    };
  }
};

/* ------------------------------------------------------------ relojes */

const DESTINOS = ['A', 'B', 'C'];

function correr(e, cuantas) {
  for (let k = 0; k < cuantas; k++) {
    const rng = azar(e.semilla * 104729 + e.total * 31 + 7);
    const c = carrera(rng, [e.q1, e.q2, e.q3]);
    e.cuenta[c.ganador]++;
    e.suma += c.min;
    e.total++;
    e.ultima = c.tiempos;
  }
}

export const relojes = {
  alt: 'Tres relojes exponenciales independientes compiten; el primero que suena decide el salto. Con muchas carreras, las frecuencias se acercan a q_j/v.',
  proporcion: w => (w < 520 ? 1.1 : 0.68),
  altoMin: 380, altoMax: 520,
  inicial: () => {
    const e = { q1: 1, q2: 2, q3: 3, u: 1, semilla: 1, cuenta: [0, 0, 0], suma: 0, total: 0, ultima: null };
    correr(e, 1);
    return e;
  },
  controles: [
    { id: 'q1', tipo: 'rango', etq: 'q → A', min: 0.2, max: 5, fmt: v => fmt(v, 1) },
    { id: 'q2', tipo: 'rango', etq: 'q → B', min: 0.2, max: 5, fmt: v => fmt(v, 1) },
    { id: 'q3', tipo: 'rango', etq: 'q → C', min: 0.2, max: 5, fmt: v => fmt(v, 1) },
    { id: 'correr', tipo: 'botones', etq: 'Correr', opciones: [['1', 'Una carrera'], ['100', '100 carreras']],
      alElegir: (e, o) => { correr(e, Number(o)); e.u = 1; },
      reproducir: (e, o) => o === '1' },
    { id: 'u', tipo: 'rango', etq: 'Cronómetro', min: 0, max: 1, fmt: v => fmt(100 * v, 0) + ' %' }
  ],
  reproducir: { control: 'u', desde: 0, hasta: 1, seg: 3.2 },
  autoplay: true,
  alCambiar(e, id) {
    if (id === 'q1' || id === 'q2' || id === 'q3') {
      e.cuenta = [0, 0, 0]; e.suma = 0; e.total = 0;
      correr(e, 1);
    }
  },

  dibujar(e, ctx) {
    const { w, h } = ctx;
    const q = [e.q1, e.q2, e.q3], v = q[0] + q[1] + q[2];
    const T = e.ultima || [1, 1, 1];
    const tope = Math.max(1.4 * Math.min(...T), 2.2 / v, ...T.map(x => Math.min(x, 3 / Math.min(...q))));
    const escala = Math.min(tope, 6 / Math.min(...q));
    const cron = e.u * Math.min(escala, Math.max(...T) * 1.05);
    const gan = T.indexOf(Math.min(...T));
    const altoArr = Math.round(h * 0.47);
    const caja = { x: 88, y: 24, w: w - 88 - 20, h: altoArr - 24 };
    const P = plano(ctx, caja, [0, escala], [0, 3], 'rl');
    let s = `<defs>${P.defs()}</defs>` + P.ejes({ yt: [], rejilla: true, lx: 'tiempo' });
    s += texto(caja.x, 14, `Desde el estado i: v = ${fmt(v, 1)}, así que el mínimo es exp(${fmt(v, 1)})`, 'fg-tk');
    for (let j = 0; j < 3; j++) {
      const yc = P.sy(2.5 - j);
      const sono = cron >= T[j];
      const largo = Math.min(cron, T[j]);
      const clase = sono ? (j === gan ? 'fg-reloj-gana' : 'fg-reloj-tarde') : 'fg-reloj-corre';
      s += texto(caja.x - 10, yc + 4.5, `→ ${DESTINOS[j]}`, `fg-tb fg-te${j}`, 'end');
      s += texto(caja.x - 10, yc + 19, `q = ${fmt(q[j], 1)}`, 'fg-tk', 'end');
      s += P.abrir() + rect(P.sx(0), yc - 9, P.sx(largo) - P.sx(0), 18, clase) + P.cerrar();
      if (sono) {
        const xr = P.sx(Math.min(T[j], escala));
        s += circ(xr, yc, j === gan ? 9 : 5, j === gan ? 'fg-anillo-gana' : 'fg-anillo');
        if (j === gan) s += texto(Math.min(xr + 14, caja.x + caja.w - 60), yc + 4.5, '¡suena primero!', 'fg-tv');
      }
    }
    s += seg(P.sx(Math.min(cron, escala)), caja.y, P.sx(Math.min(cron, escala)), caja.y + caja.h, 'fg-gl');

    /* Abajo: la tabla de ganadores contra q_j / v. */
    const y0 = caja.y + caja.h + 46;
    s += texto(14, y0, `Ganadores en ${e.total} carrera${e.total === 1 ? '' : 's'}  (rayas: q_{j}/v)`, 'fg-tk');
    const bx = 88, bw = w - bx - 76, fila = Math.min(30, (h - y0 - 46) / 3);
    for (let j = 0; j < 3; j++) {
      const yy = y0 + 10 + j * fila;
      const fr = e.total ? e.cuenta[j] / e.total : 0;
      s += texto(bx - 10, yy + fila * 0.6, DESTINOS[j], `fg-tb fg-te${j}`, 'end');
      s += rect(bx, yy + 3, bw, fila - 8, 'fg-barra-tenue');
      s += rect(bx, yy + 3, bw * fr, fila - 8, `fg-ef${j}`);
      s += seg(bx + bw * q[j] / v, yy, bx + bw * q[j] / v, yy + fila - 2, 'fg-pi');
      s += texto(bx + bw + 8, yy + fila * 0.6, fmt(100 * fr, 0) + ' %', 'fg-tk');
    }
    const media = e.total ? e.suma / e.total : NaN;
    const yy = y0 + 18 + 3 * fila;
    s += texto(14, yy + 10, `Tiempo medio del ganador: ${isFinite(media) ? fmt(media, 3) : '—'}   ·   1/v = ${fmt(1 / v, 3)}`, 'fg-to');
    return {
      svg: s,
      lecturas: [
        ['v = q_{A} + q_{B} + q_{C}', fmt(v, 2), 'v'],
        ['r_{iA}, r_{iB}, r_{iC}', q.map(x => fmt(x / v, 2)).join(' · ')],
        ['Frecuencias', e.total ? e.cuenta.map(c => fmt(c / e.total, 2)).join(' · ') : '—', 'l'],
        ['E(mín) vs 1/v', `${isFinite(media) ? fmt(media, 3) : '—'} vs ${fmt(1 / v, 3)}`]
      ]
    };
  }
};

export const _interno = { expo };
