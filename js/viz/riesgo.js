/* ============================================================
   viz/riesgo.js — las figuras de la mesa de riesgo (la I3: Rincón, cap. 5)

     · calificaciones  salto 0: la nota de un bono salta con estancias
                       exponenciales; abajo, su cadena de saltos;
     · cohorte         salto 1: 600 bonos contra la fila de P(t) = e^{tG};
                       Chapman–Kolmogorov con números;
     · estimador       salto 2: ĝ_ij = N_ij / T_i con más y más años-bono;
     · regimen         salto 3: el ciclo económico de dos estados: p00, p10
                       (Kolmogorov) y un siglo simulado;
     · inventario      salto 4: nacimiento y muerte con topes, ocupación
                       contra el balance entre vecinos;
     · yule            salto 5: contagio de Yule o extinción de una canasta
                       (muerte pura) con el área del ej. 149;
     · absorcion       salto 6: p_{i,D}(t) por nota y el tiempo hasta el
                       impago contra el sistema del primer salto;
     · saltosTiempo    salto 7: fracción de saltos (ψ) contra fracción del
                       tiempo (π ∝ ψ/λ).

   Como el resto: `dibujar` es pura, las simulaciones salen de una semilla
   y se guardan en un memo.
   ============================================================ */

import * as C from './cadenas.js';
import { azar, plano, texto, seg, circ, rect, linea, bajoCurva, fmt, clamp, dosPaneles } from './util.js';

const MEMO = new Map();
function memo(clave, fn) {
  if (!MEMO.has(clave)) { if (MEMO.size > 80) MEMO.clear(); MEMO.set(clave, fn()); }
  return MEMO.get(clave);
}
const sem = (s, k = 0) => ((s * 7919 + 13 + k * 104729) >>> 0);
const media = a => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN);
const num = (x, d = 2) => (isFinite(x) ? fmt(x, d) : '—');
const otra = e => { e.semilla = (e.semilla % 997) + 1; };

/* ------------------------------------------------------------ la escalera de calificaciones (estilizada, por año) */

export const NOTAS = ['AAA', 'AA', 'A', 'BBB', 'BB', 'B', 'D'];
export const G_NOTAS = [
  [-0.09, 0.08, 0.01, 0, 0, 0, 0],
  [0.01, -0.095, 0.08, 0.005, 0, 0, 0],
  [0, 0.02, -0.0755, 0.05, 0.005, 0, 0.0005],
  [0, 0, 0.04, -0.087, 0.04, 0.005, 0.002],
  [0, 0, 0, 0.06, -0.15, 0.08, 0.01],
  [0, 0, 0, 0.005, 0.05, -0.105, 0.05],
  [0, 0, 0, 0, 0, 0, 0]
];
/* La cadena de tres notas de los desafíos y del ángel caído. */
export const G_TRES = [[-0.05, 0.05, 0], [0.10, -0.15, 0.05], [0, 0, 0]];
const COLORES = ['fg-e0', 'fg-e1', 'fg-e2', 'fg-e4', 'fg-e3', 'fg-c4', 'fg-c5'];

/** Tiempo medio hasta el absorbente desde cada estado transitorio: (−G_T) m = 1. */
export function tiemposAbsorcion(G) {
  const T = G.map((f, i) => i).filter(i => -G[i][i] > 0);
  const n = T.length;
  const A = T.map((i, r) => T.map(j => -G[i][j]).concat([1]));
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < n; r++) { if (r === c) continue; const f = A[r][c] / A[c][c]; for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; }
  }
  const m = new Array(G.length).fill(0);
  T.forEach((i, r) => { m[i] = A[r][n] / A[r][r]; });
  return m;
}

/* ============================================================ calificaciones (salto 0) */

const H_CAL = 30;
function bono(inicio, semilla) {
  return memo(`bono|${inicio}|${semilla}`, () => C.simular(G_NOTAS, inicio, H_CAL, azar(sem(semilla, 2)), 500));
}

export const calificaciones = {
  alt: 'La calificación de un bono a lo largo de treinta años: escalones de largo exponencial en la escalera de notas, con el impago absorbente, y abajo la secuencia de saltos.',
  proporcion: w => (w < 520 ? 1.05 : 0.6),
  altoMin: 340, altoMax: 500,
  inicial: () => ({ inicio: '3', semilla: 4, t: H_CAL }),
  controles: [
    { id: 'inicio', tipo: 'opciones', etq: 'Parte en', opciones: [['0', 'AAA'], ['2', 'A'], ['3', 'BBB'], ['4', 'BB'], ['5', 'B']] },
    { id: 'otro', tipo: 'botones', etq: 'Bono', opciones: [['otro', 'Otro bono']], alElegir: e => { otra(e); e.t = 0; }, reproducir: () => true },
    { id: 't', tipo: 'rango', etq: 'Año', min: 0, max: H_CAL, fmt: v => fmt(v, 1) }
  ],
  reproducir: { control: 't', desde: 0, hasta: H_CAL, seg: 8 },
  autoplay: true,

  dibujar(e, ctx) {
    const { w, h } = ctx;
    const i0 = Number(e.inicio) || 0;
    const tr = bono(i0, e.semilla);
    const t = clamp(e.t, 0, H_CAL);
    const hA = Math.round(h * 0.68);
    const caja = { x: 48, y: 14, w: w - 62, h: hA - 40 };
    const P = plano(ctx, caja, [0, H_CAL], [-0.5, 6.5], 'ca');
    let s = `<defs>${P.defs()}</defs>`;
    s += P.ejes({ xt: [0, 5, 10, 15, 20, 25, 30], yt: [0, 1, 2, 3, 4, 5, 6], fy: v => NOTAS[6 - v] || '', lx: 'años' });
    const y = k => P.sy(6 - k);
    s += P.abrir();
    for (let k = 0; k < tr.t.length; k++) {
      const a = tr.t[k], b = k + 1 < tr.t.length ? tr.t[k + 1] : H_CAL;
      const vista = Math.min(b, t);
      if (a <= t) s += seg(P.sx(a), y(tr.x[k]), P.sx(vista), y(tr.x[k]), `fg-escalon ${COLORES[tr.x[k]]}`);
      if (k + 1 < tr.t.length && tr.t[k + 1] <= t) s += seg(P.sx(b), y(tr.x[k]), P.sx(b), y(tr.x[k + 1]), 'fg-salto-v');
    }
    s += P.cerrar() + seg(P.sx(t), caja.y, P.sx(t), caja.y + caja.h, 'fg-gl');
    /* La cadena de saltos. */
    const k = C.saltosHasta(tr, t);
    const cad = tr.x.slice(0, k + 1).map(x => NOTAS[x]);
    const recorte = cad.length > 9 ? ['…'].concat(cad.slice(-8)) : cad;
    s += texto(14, hA + 8, 'Cadena de saltos (sin los tiempos):', 'fg-tk');
    s += texto(14, hA + 30, recorte.join(' → '), 'fg-tb');
    const actual = C.estadoEn(tr, t);
    const lam = -G_NOTAS[actual][actual];
    return {
      svg: s,
      lecturas: [
        ['Nota en el año ' + fmt(t, 1), NOTAS[actual], 'v'],
        ['Saltos hasta ahora', String(k)],
        ['Estancia media en esa nota (1/λ)', lam > 0 ? `${num(1 / lam, 1)} años` : 'para siempre (absorbente)'],
        ['P(próximo salto = impago)', lam > 0 ? num(G_NOTAS[actual][6] / lam, 3) : '—', 'x']
      ]
    };
  }
};

/* ============================================================ cohorte (salto 1) */

const COHORTE = 600, PUNTOS = 30;
function simCohorte(inicio, H, semilla) {
  return memo(`coh|${inicio}|${H}|${semilla}`, () => {
    const rng = azar(sem(semilla, 3));
    const frac = Array.from({ length: PUNTOS + 1 }, () => new Array(7).fill(0));
    for (let b = 0; b < COHORTE; b++) {
      const tr = C.simular(G_NOTAS, inicio, H, rng, 500);
      for (let p = 0; p <= PUNTOS; p++) frac[p][C.estadoEn(tr, H * p / PUNTOS)] += 1 / COHORTE;
    }
    const exacto = Array.from({ length: PUNTOS + 1 }, (_, p) => C.P(G_NOTAS, H * p / PUNTOS)[inicio]);
    return { frac, exacto };
  });
}

export const cohorte = {
  alt: 'Una cohorte de 600 bonos que parten de la misma nota: la fracción en cada nota a lo largo del tiempo, contra la fila exacta de la matriz de transición.',
  proporcion: w => (w < 520 ? 1.05 : 0.58),
  altoMin: 340, altoMax: 480,
  inicial: () => ({ inicio: '2', horizonte: '20', semilla: 1 }),
  controles: [
    { id: 'inicio', tipo: 'opciones', etq: 'Parte en', opciones: [['0', 'AAA'], ['2', 'A'], ['3', 'BBB'], ['4', 'BB'], ['5', 'B']] },
    { id: 'horizonte', tipo: 'opciones', etq: 'Horizonte', opciones: [['10', '10 años'], ['20', '20 años'], ['50', '50 años']] },
    { id: 'otra', tipo: 'botones', etq: 'Cohorte', opciones: [['otra', 'Otra cohorte']], alElegir: otra }
  ],

  dibujar(e, ctx) {
    const { w, h } = ctx;
    const i0 = Number(e.inicio) || 0, H = Number(e.horizonte) || 20;
    const { frac, exacto } = simCohorte(i0, H, e.semilla);
    const caja = { x: 46, y: 18, w: w - 60, h: h - 62 };
    const P = plano(ctx, caja, [0, H], [0, 1], 'co');
    let s = `<defs>${P.defs()}</defs>` + P.ejes({ xt: 5, yt: [0, 0.25, 0.5, 0.75, 1], lx: 'años', fy: v => fmt(v, 2) });
    s += P.abrir();
    for (let j = 0; j < 7; j++) {
      const pts = exacto.map((f, p) => [P.sx(H * p / PUNTOS), P.sy(f[j])]);
      if (Math.max(...exacto.map(f => f[j])) < 0.01) continue;
      s += linea(pts, `fg-c1 ${COLORES[j]}`);
      frac.forEach((f, p) => { if (p % 3 === 0) s += circ(P.sx(H * p / PUNTOS), P.sy(f[j]), 2.6, 'fg-pt'); });
      const fin = exacto[PUNTOS][j];
      s += texto(caja.x + caja.w - 4, P.sy(fin) - 4, NOTAS[j], `fg-tb fg-te${[0, 1, 2, 4, 3, 2, 3][j]}`, 'end');
    }
    s += P.cerrar();
    s += texto(caja.x + 6, caja.y + 12, 'líneas: fila de e^{tG} · puntos: 600 bonos simulados', 'fg-tk');
    const P1 = C.P(G_NOTAS, 1), P2 = C.P(G_NOTAS, 2), P11 = C.mul(P1, P1);
    return {
      svg: s,
      lecturas: [
        [`p_{${NOTAS[i0]},D}(2) = (e^{2G})`, num(P2[i0][6], 5), 'v'],
        [`[P(1)·P(1)]_{${NOTAS[i0]},D}`, num(P11[i0][6], 5), 'v'],
        [`En impago a los ${H} años: datos`, num(frac[PUNTOS][6], 3), 'x'],
        [`Exacto p_{${NOTAS[i0]},D}(${H})`, num(exacto[PUNTOS][6], 3), 'x']
      ]
    };
  }
};

/* ============================================================ estimador (salto 2) */

function historias(anios, semilla) {
  return memo(`est|${anios}|${semilla}`, () => {
    const rng = azar(sem(semilla, 5));
    const N = Array.from({ length: 7 }, () => new Array(7).fill(0)), T = new Array(7).fill(0);
    let total = 0;
    while (total < anios) {
      const i0 = Math.floor(rng() * 6);
      const tr = C.simular(G_NOTAS, i0, 10, rng, 200);
      for (let k = 0; k < tr.t.length; k++) {
        const a = tr.t[k], b = k + 1 < tr.t.length ? tr.t[k + 1] : 10;
        T[tr.x[k]] += b - a;
        if (tr.x[k] !== 6) total += b - a;
        if (k + 1 < tr.t.length) N[tr.x[k]][tr.x[k + 1]]++;
      }
    }
    return { N, T };
  });
}

export const estimador = {
  alt: 'Estimación del generador de calificaciones con historias simuladas: número de transiciones dividido por el tiempo pasado en cada nota, contra las tasas verdaderas.',
  proporcion: w => (w < 520 ? 0.9 : 0.5),
  altoMin: 300, altoMax: 430,
  inicial: () => ({ anios: '1000', fila: '3', semilla: 1 }),
  controles: [
    { id: 'anios', tipo: 'opciones', etq: 'Datos', opciones: [['100', '100 años-bono'], ['1000', '1 000'], ['20000', '20 000']] },
    { id: 'fila', tipo: 'opciones', etq: 'Fila', opciones: [['2', 'A'], ['3', 'BBB'], ['4', 'BB'], ['5', 'B']] },
    { id: 'otra', tipo: 'botones', etq: 'Muestra', opciones: [['otra', 'Otras historias']], alElegir: otra }
  ],

  dibujar(e, ctx) {
    const { w, h } = ctx;
    const i = Number(e.fila) || 3;
    const { N, T } = historias(Number(e.anios) || 1000, e.semilla);
    const destinos = [0, 1, 2, 3, 4, 5, 6].filter(j => j !== i);
    const est = destinos.map(j => (T[i] > 0 ? N[i][j] / T[i] : 0));
    const ver = destinos.map(j => G_NOTAS[i][j]);
    const yMax = Math.max(...est, ...ver, 0.01) * 1.2;
    const caja = { x: 56, y: 22, w: w - 72, h: h - 66 };
    const P = plano(ctx, caja, [-0.5, destinos.length - 0.5], [0, yMax], 'es');
    let s = `<defs>${P.defs()}</defs>` + P.ejes({ xt: destinos.map((_, k) => k), yt: 4, fx: v => NOTAS[destinos[Math.round(v)]] || '', fy: v => fmt(v, 3), lx: `hacia (desde ${NOTAS[i]})` });
    destinos.forEach((j, k) => {
      const a = P.sx(k - 0.32), b = P.sx(k + 0.32);
      s += rect(a, P.sy(est[k]), b - a, P.sy(0) - P.sy(est[k]), j === 6 ? 'fg-barra-x' : 'fg-barra-a');
      s += seg(a - 4, P.sy(ver[k]), b + 4, P.sy(ver[k]), 'fg-pi');
    });
    s += texto(caja.x + 4, 14, `barras: ĝ = N/T con ${num(T[i], 0)} años en ${NOTAS[i]} · rayas: g verdadero`, 'fg-tk');
    const lamHat = destinos.reduce((s2, j, k) => s2 + est[k], 0);
    return {
      svg: s,
      lecturas: [
        [`Tiempo en ${NOTAS[i]}`, `${num(T[i], 0)} años`],
        [`Saltos desde ${NOTAS[i]}`, String(destinos.reduce((s2, j) => s2 + N[i][j], 0))],
        ['λ̂ contra λ', `${num(lamHat, 4)} vs ${num(-G_NOTAS[i][i], 4)}`, 'v'],
        [`ĝ al impago contra g`, `${num(est[destinos.indexOf(6)], 4)} vs ${num(G_NOTAS[i][6], 4)}`, 'x']
      ]
    };
  }
};

/* ============================================================ régimen (salto 3) */

const SIGLO = 100;
function ciclo(l, m, semilla) {
  return memo(`ciclo|${l.toFixed(3)}|${m.toFixed(3)}|${semilla}`, () => C.simular([[-l, l], [m, -m]], 0, SIGLO, azar(sem(semilla, 7)), 4000));
}

export const regimen = {
  alt: 'El ciclo económico como cadena de dos estados: las probabilidades de transición exactas que olvidan el estado inicial, y un siglo simulado con sus recesiones.',
  proporcion: w => (w < 520 ? 1.05 : 0.6),
  altoMin: 340, altoMax: 480,
  inicial: () => ({ mExp: 5, mRec: 10, semilla: 1 }),
  controles: [
    { id: 'mExp', tipo: 'rango', etq: 'Expansión', min: 1, max: 10, fmt: v => fmt(v, 1) + ' años' },
    { id: 'mRec', tipo: 'rango', etq: 'Recesión', min: 2, max: 24, fmt: v => fmt(v, 0) + ' meses' },
    { id: 'otra', tipo: 'botones', etq: 'Historia', opciones: [['otra', 'Otro siglo']], alElegir: otra }
  ],

  dibujar(e, ctx) {
    const { w, h } = ctx;
    const l = 1 / clamp(e.mExp, 0.5, 20), m = 12 / clamp(e.mRec, 1, 48), s0 = l + m;
    const hA = Math.round(h * 0.6);
    const caja = { x: 46, y: 16, w: w - 60, h: hA - 50 };
    const T = Math.min(6, Math.max(1.5, 4 / s0));
    const P = plano(ctx, caja, [0, T], [0, 1], 're');
    let s = `<defs>${P.defs()}</defs>` + P.ejes({ xt: 5, yt: [0, 0.5, 1], lx: 't (años)', fy: v => fmt(v, 1) });
    const c00 = [], c10 = [];
    for (let k = 0; k <= 120; k++) { const t = T * k / 120, q = C.dosEstados(l, m, t); c00.push([P.sx(t), P.sy(q[0][0])]); c10.push([P.sx(t), P.sy(q[1][0])]); }
    const pi0 = m / s0;
    s += P.abrir() + seg(P.sx(0), P.sy(pi0), P.sx(T), P.sy(pi0), 'fg-gv') + linea(c00, 'fg-c2') + linea(c10, 'fg-c4') + P.cerrar();
    s += texto(P.sx(T * 0.55), Math.max(caja.y + 12, P.sy(pi0) - 8), `π₀ = ${num(pi0, 3)}`, 'fg-tv');
    s += texto(caja.x + 6, caja.y + 12, 'p₀₀(t): parte en expansión', 'fg-tv');
    s += texto(caja.x + 6, caja.y + caja.h - 8, 'p₁₀(t): parte en recesión', 'fg-ta');
    /* Un siglo. */
    const tr = ciclo(l, m, e.semilla);
    const y0 = hA + 6, alto = Math.max(26, h - y0 - 30);
    const sx = t => 46 + (w - 60) * t / SIGLO;
    s += texto(14, y0 + 2, 'Un siglo simulado · franjas: recesiones', 'fg-tk');
    s += rect(46, y0 + 10, w - 60, alto - 10, 'fg-a4');
    for (let k = 0; k < tr.t.length; k++) {
      if (tr.x[k] !== 1) continue;
      const a = tr.t[k], b = k + 1 < tr.t.length ? tr.t[k + 1] : SIGLO;
      s += rect(sx(a), y0 + 10, Math.max(1, sx(b) - sx(a)), alto - 10, 'fg-barra-x');
    }
    const occ = C.ocupacion(tr, 2);
    const nRec = tr.x.filter(x => x === 1).length;
    return {
      svg: s,
      lecturas: [
        ['λ (salir de expansión), μ (salir de recesión)', `${num(l, 3)} y ${num(m, 3)} por año`],
        ['Recesión: fracción del siglo vs λ/(λ+μ)', `${num(occ[1], 3)} vs ${num(l / s0, 3)}`, 'x'],
        ['Recesiones en el siglo', String(nRec)],
        ['p₀₁(1) exacta', num(C.dosEstados(l, m, 1)[0][1], 4), 'v']
      ]
    };
  }
};

/* ============================================================ inventario (salto 4) */

const HORA = 60, LARGO_INV = 600;
function generadorInventario(lb, la, Q) {
  const n = 2 * Q + 1;
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => {
    if (j === i + 1) return lb;
    if (j === i - 1) return la;
    if (j === i) return -((i < n - 1 ? lb : 0) + (i > 0 ? la : 0));
    return 0;
  }));
}
function sesionInventario(lb, la, Q, semilla) {
  return memo(`inv|${lb.toFixed(2)}|${la.toFixed(2)}|${Q}|${semilla}`, () => C.simular(generadorInventario(lb, la, Q), Q, LARGO_INV, azar(sem(semilla, 11)), 60000));
}

export const inventario = {
  alt: 'El inventario de un creador de mercado: sube cuando le venden y baja cuando le compran, con topes; la fracción del tiempo en cada nivel contra el equilibrio por balance entre vecinos.',
  proporcion: w => (w < 520 ? 1.1 : 0.6),
  altoMin: 360, altoMax: 500,
  inicial: () => ({ lb: 3, la: 2, tope: 2, semilla: 1 }),
  controles: [
    { id: 'lb', tipo: 'rango', etq: 'Venden λ', min: 0.5, max: 5, fmt: v => fmt(v, 1) },
    { id: 'la', tipo: 'rango', etq: 'Compran μ', min: 0.5, max: 5, fmt: v => fmt(v, 1) },
    { id: 'tope', tipo: 'entero', etq: 'Tope ±', min: 1, max: 4, fmt: v => String(Math.round(v)) },
    { id: 'otra', tipo: 'botones', etq: 'Sesión', opciones: [['otra', 'Otra hora']], alElegir: otra }
  ],

  dibujar(e, ctx) {
    const Q = clamp(Math.round(e.tope), 1, 4), n = 2 * Q + 1;
    const G = generadorInventario(e.lb, e.la, Q);
    const tr = sesionInventario(e.lb, e.la, Q, e.semilla);
    const pi = C.estacionaria(G) || new Array(n).fill(1 / n);
    const occ = C.ocupacion(tr, n);
    const { izq, der } = dosPaneles(ctx, 0.6);
    const P = plano(ctx, izq, [0, HORA], [-Q - 0.5, Q + 0.5], 'iv1');
    const yMax = Math.max(...pi, ...occ) * 1.15;
    const R = plano(ctx, der, [-Q - 0.5, Q + 0.5], [0, yMax], 'iv2');
    let s = `<defs>${P.defs()}${R.defs()}</defs>`;
    const niveles = []; for (let q = -Q; q <= Q; q++) niveles.push(q);
    s += P.ejes({ xt: [0, 15, 30, 45, 60], yt: niveles, lx: 'minutos', fy: v => (v > 0 ? '+' : '') + fmt(v, 0) });
    const pts = [];
    for (let k = 0; k < tr.t.length && tr.t[k] < HORA; k++) {
      const a = tr.t[k], b = Math.min(HORA, k + 1 < tr.t.length ? tr.t[k + 1] : LARGO_INV), q = tr.x[k] - Q;
      pts.push([P.sx(a), P.sy(q)], [P.sx(b), P.sy(q)]);
    }
    s += P.abrir() + seg(P.sx(0), P.sy(Q), P.sx(HORA), P.sy(Q), 'fg-g') + seg(P.sx(0), P.sy(-Q), P.sx(HORA), P.sy(-Q), 'fg-g') + linea(pts, 'fg-c3') + P.cerrar();
    s += R.ejes({ xt: niveles, yt: 3, lx: 'inventario', fy: v => fmt(v, 2), fx: v => (v > 0 ? '+' : '') + fmt(v, 0) });
    niveles.forEach((q, k) => {
      const a = R.sx(q - 0.32), b = R.sx(q + 0.32);
      s += rect(a, R.sy(occ[k]), b - a, R.sy(0) - R.sy(occ[k]), Math.abs(q) === Q ? 'fg-barra-x' : 'fg-barra-a');
      s += seg(a - 3, R.sy(pi[k]), b + 3, R.sy(pi[k]), 'fg-pi');
    });
    const Eq = pi.reduce((s2, p, k) => s2 + p * (k - Q), 0);
    return {
      svg: s,
      lecturas: [
        ['π en el tope +' + Q, num(pi[n - 1], 3), 'x'],
        ['π en el tope −' + Q, num(pi[0], 3), 'x'],
        ['Fracción en los topes (10 h simuladas)', `${num(occ[0] + occ[n - 1], 3)} vs ${num(pi[0] + pi[n - 1], 3)}`],
        ['Inventario medio E(q)', num(Eq, 3), 'v']
      ]
    };
  }
};

/* ============================================================ yule (salto 5) */

function caminosYule(k, l, T, semilla) {
  return memo(`yule|${k}|${l.toFixed(3)}|${T.toFixed(2)}|${semilla}`, () => {
    const rng = azar(sem(semilla, 13));
    return Array.from({ length: 10 }, () => {
      const t = [0], x = [k];
      let ahora = 0, n = k;
      while (t.length < 3000) { ahora += C.expo(rng, l * n); if (ahora >= T) break; n++; t.push(ahora); x.push(n); }
      return { t, x };
    });
  });
}
function simCartera(N, mu, semilla) {
  return memo(`cart|${N}|${mu.toFixed(3)}|${semilla}`, () => {
    const rng = azar(sem(semilla, 17));
    const una = () => { const t = [0]; let ahora = 0; for (let k = N; k >= 1; k--) { ahora += C.expo(rng, k * mu); t.push(ahora); } return t; };
    const camino = una();
    const areas = [], fines = [];
    for (let r = 0; r < 300; r++) { const c = una(); let a = 0; for (let k = 0; k < N; k++) a += (N - k) * (c[k + 1] - c[k]); areas.push(a); fines.push(c[N]); }
    return { camino, areas, fines };
  });
}

export const yule = {
  alt: 'Diez trayectorias de un proceso de Yule con su media exponencial y su banda, o una canasta de bonos que se extingue con el área bajo la trayectoria.',
  proporcion: w => (w < 520 ? 1 : 0.58),
  altoMin: 330, altoMax: 470,
  inicial: () => ({ modo: 'contagio', tasa: 0.5, tam: 10, semilla: 1 }),
  controles: [
    { id: 'modo', tipo: 'opciones', etq: 'Modo', opciones: [['contagio', 'Contagio (Yule)'], ['extincion', 'Extinción (muerte pura)']] },
    { id: 'tasa', tipo: 'rango', etq: 'Tasa', min: 0.1, max: 1, fmt: v => fmt(v, 2) },
    { id: 'tam', tipo: 'entero', etq: 'Tamaño', min: 1, max: 12, fmt: v => String(Math.round(v)) },
    { id: 'otra', tipo: 'botones', etq: 'Simular', opciones: [['otra', 'Otra vez']], alElegir: otra }
  ],

  dibujar(e, ctx) {
    const { w, h } = ctx;
    const k = clamp(Math.round(e.tam), 1, 12), l = clamp(e.tasa, 0.05, 2);
    const caja = { x: 54, y: 18, w: w - 70, h: h - 62 };
    if (e.modo === 'extincion') {
      const { camino, areas, fines } = simCartera(k, l, e.semilla);
      const T = Math.max(camino[k], 1) * 1.05;
      const P = plano(ctx, caja, [0, T], [0, k + 0.5], 'yu2');
      let s = `<defs>${P.defs()}</defs>` + P.ejes({ xt: 5, yt: Math.min(k, 6), lx: 'años', ly: 'bonos vivos' });
      const pts = [];
      for (let j = 0; j < k; j++) pts.push([P.sx(camino[j]), P.sy(k - j)], [P.sx(camino[j + 1]), P.sy(k - j)]);
      s += P.abrir() + bajoCurva(pts, P.sy(0), 'fg-a2') + linea(pts, 'fg-c3') + P.cerrar();
      const H = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].slice(0, k).reduce((s2, j) => s2 + 1 / j, 0);
      return {
        svg: s,
        lecturas: [
          ['Primer impago: 1/(Nμ)', `${num(1 / (k * l), 2)} años`],
          ['Hasta el último: datos vs Σ 1/(kμ)', `${num(media(fines), 2)} vs ${num(H / l, 2)}`, 'v'],
          ['Área (ej. 149): datos vs N/μ', `${num(media(areas), 2)} vs ${num(k / l, 2)}`, 'a'],
          ['Área de esta trayectoria', num(camino.slice(0, k).reduce((s2, a, j) => s2 + (k - j) * (camino[j + 1] - a), 0), 2)]
        ]
      };
    }
    const T = Math.log(Math.max(4, 60 / k)) / l;
    const cs = caminosYule(k, l, T, e.semilla);
    const yMax = Math.max(k * Math.exp(l * T) + 2.2 * Math.sqrt(k * Math.exp(2 * l * T) * (1 - Math.exp(-l * T))), ...cs.map(c => c.x[c.x.length - 1])) * 1.05;
    const P = plano(ctx, caja, [0, T], [0, yMax], 'yu1');
    let s = `<defs>${P.defs()}</defs>` + P.ejes({ xt: 5, yt: 4, lx: 'horas', ly: 'alarmados' });
    const sup = [], inf = [], med = [];
    for (let j = 0; j <= 80; j++) {
      const t = T * j / 80, m = k * Math.exp(l * t), sd = Math.sqrt(k * Math.exp(2 * l * t) * (1 - Math.exp(-l * t)));
      sup.push(`${P.sx(t)} ${P.sy(m + 2 * sd)}`); inf.unshift(`${P.sx(t)} ${P.sy(Math.max(0, m - 2 * sd))}`); med.push([P.sx(t), P.sy(m)]);
    }
    s += P.abrir() + `<path class="fg-a2" d="M${sup.join('L')}L${inf.join('L')}Z"/>` + linea(med, 'fg-c2');
    cs.forEach((c, j) => {
      const pts = [];
      for (let q = 0; q < c.t.length; q++) { const b = q + 1 < c.t.length ? c.t[q + 1] : T; pts.push([P.sx(c.t[q]), P.sy(c.x[q])], [P.sx(b), P.sy(c.x[q])]); }
      s += linea(pts, j === 0 ? 'fg-c3' : 'fg-c1 fg-tenue');
    });
    s += P.cerrar();
    const finales = cs.map(c => c.x[c.x.length - 1]);
    return {
      svg: s,
      lecturas: [
        [`E(X_{t}) = k e^{λt} en t = ${num(T, 1)}`, num(k * Math.exp(l * T), 1), 'v'],
        ['Promedio de las 10 trayectorias', num(media(finales), 1)],
        ['Desviación (ej. 148)', num(Math.sqrt(k * Math.exp(2 * l * T) * (1 - Math.exp(-l * T))), 1), 'a'],
        ['Duplicación de la media', `${num(Math.log(2) / l, 2)} h`]
      ]
    };
  }
};

/* ============================================================ absorción (salto 6) */

const CADENAS_ABS = {
  tres: { nombre: 'IG, HY, D', G: G_TRES, notas: ['IG', 'HY', 'D'], H: 250, inicio: 0 },
  escalera: { nombre: 'La escalera', G: G_NOTAS, notas: NOTAS, H: 1500, inicio: 3 }
};
function curvasAbs(cad) {
  return memo(`abs|${cad}`, () => {
    const c = CADENAS_ABS[cad], n = c.G.length;
    return Array.from({ length: 41 }, (_, p) => C.P(c.G, c.H * p / 40).map(f => f[n - 1]));
  });
}
function tiemposDefault(cad, i0, semilla) {
  return memo(`absT|${cad}|${i0}|${semilla}`, () => {
    const c = CADENAS_ABS[cad], rng = azar(sem(semilla, 19)), n = c.G.length;
    const o = [];
    for (let r = 0; r < 400; r++) { const tr = C.simular(c.G, i0, 1e6, rng, 20000); o.push(tr.x[tr.x.length - 1] === n - 1 ? tr.t[tr.t.length - 1] : NaN); }
    return o.filter(isFinite);
  });
}

export const absorcion = {
  alt: 'Probabilidad acumulada de impago a lo largo del tiempo para cada nota, el histograma del tiempo hasta el impago de 400 bonos simulados y su media contra la del análisis del primer salto.',
  proporcion: w => (w < 560 ? 1.15 : 0.52),
  altoMin: 340, altoMax: 480,
  inicial: () => ({ cadena: 'tres', inicio: '0', semilla: 1 }),
  controles: [
    { id: 'cadena', tipo: 'opciones', etq: 'Cadena', opciones: [['tres', 'IG, HY, D'], ['escalera', 'La escalera']] },
    { id: 'inicio', tipo: 'opciones', etq: 'Parte en', opciones: [['0', '1.ª nota'], ['1', '2.ª'], ['3', '4.ª'], ['5', '6.ª']] },
    { id: 'otra', tipo: 'botones', etq: 'Simular', opciones: [['otra', 'Otros 400']], alElegir: otra }
  ],

  dibujar(e, ctx) {
    const cad = CADENAS_ABS[e.cadena] ? e.cadena : 'tres';
    const c = CADENAS_ABS[cad], n = c.G.length;
    const i0 = Math.min(Number(e.inicio) || 0, n - 2);
    const curvas = curvasAbs(cad);
    const m = tiemposAbsorcion(c.G);
    const ts = tiemposDefault(cad, i0, e.semilla);
    const { izq, der } = dosPaneles(ctx, 0.52);
    const P = plano(ctx, izq, [0, c.H], [0, 1], 'ab1');
    let s = `<defs>${P.defs()}`;
    const xMax = Math.max(1, Math.min(c.H, 3 * m[i0]));
    const NB = 14, dx = xMax / NB, frec = new Array(NB).fill(0);
    ts.forEach(t => { if (t < xMax) frec[Math.floor(t / dx)] += 1 / ts.length / dx; });
    const dMax = Math.max(...frec, 1e-9) * 1.15;
    const R = plano(ctx, der, [0, xMax], [0, dMax], 'ab2');
    s += `${R.defs()}</defs>`;
    s += P.ejes({ xt: 4, yt: [0, 0.5, 1], lx: 'años', ly: 'P(impago antes de t)', fy: v => fmt(v, 1) });
    s += P.abrir();
    for (let i = 0; i < n - 1; i++) {
      const pts = curvas.map((f, p) => [P.sx(c.H * p / 40), P.sy(f[i])]);
      s += linea(pts, i === i0 ? 'fg-c2' : 'fg-c1 fg-tenue');
    }
    s += P.cerrar();
    s += texto(izq.x + izq.w - 4, P.sy(curvas[20][i0]) - 6, c.notas[i0], 'fg-tv', 'end');
    s += R.ejes({ xt: 3, yt: 2, lx: `tiempo hasta el impago desde ${c.notas[i0]}`, fy: v => fmt(v, 3) });
    frec.forEach((f, k) => { if (f > 0) { const a = R.sx(k * dx + dx * 0.06), b = R.sx((k + 1) * dx - dx * 0.06); s += rect(a, R.sy(f), b - a, R.sy(0) - R.sy(f), 'fg-barra-a'); } });
    s += seg(R.sx(Math.min(m[i0], xMax)), der.y, R.sx(Math.min(m[i0], xMax)), der.y + der.h, 'fg-gv');
    return {
      svg: s,
      lecturas: [
        [`m_{${c.notas[i0]}} (primer salto)`, `${num(m[i0], 1)} años`, 'v'],
        ['Media de los simulados', `${num(media(ts), 1)} años`, 'a'],
        [`P(impago en 10 años) desde ${c.notas[i0]}`, num(C.P(c.G, 10)[i0][n - 1], 4), 'x'],
        ['Bonos que llegaron al impago', `${ts.length} de 400`]
      ]
    };
  }
};

/* ============================================================ saltos contra tiempo (salto 7) */

export const CADENAS_ST = {
  ciclo: { nombre: 'Ciclo (E, R)', G: [[-0.2, 0.2], [1.2, -1.2]], nombres: ['E', 'R'], paso: 200 },
  regimen3: { nombre: 'Régimen de mercado', G: [[-0.5, 0.4, 0.1], [0.5, -1, 0.5], [0.2, 0.8, -1]], nombres: ['alcista', 'lateral', 'bajista'], paso: 100 },
  inventario: { nombre: 'Inventario ±2', G: generadorInventario(3, 2, 2), nombres: ['−2', '−1', '0', '+1', '+2'], paso: 20 }
};
export function estacionariaSaltos(G) {
  const R = C.saltos(G);
  const Pm = R.map((f, i) => f.map((x, j) => x - (i === j ? 1 : 0)));
  return C.estacionaria(Pm);
}
function largaST(cad, pasos, semilla) {
  return memo(`st|${cad}|${pasos}|${semilla}`, () => {
    const c = CADENAS_ST[cad];
    return C.simular(c.G, 0, c.paso * pasos, azar(sem(semilla, 23)), 200000);
  });
}

export const saltosTiempo = {
  alt: 'Para cada estado, la fracción de los saltos que llegan a él y la fracción del tiempo que pasa en él, contra la estacionaria de la cadena de saltos y la de la cadena a tiempo continuo.',
  proporcion: w => (w < 520 ? 0.95 : 0.5),
  altoMin: 300, altoMax: 430,
  inicial: () => ({ cadena: 'ciclo', pasos: 1, semilla: 1 }),
  controles: [
    { id: 'cadena', tipo: 'opciones', etq: 'Cadena', opciones: [['ciclo', 'Ciclo'], ['regimen3', 'Régimen ×3'], ['inventario', 'Inventario']] },
    { id: 'mas', tipo: 'botones', etq: 'Horizonte', opciones: [['mas', 'Simular más tiempo']], alElegir: e => { e.pasos = Math.min(20, e.pasos + 4); } },
    { id: 'otra', tipo: 'botones', etq: 'Historia', opciones: [['otra', 'Otra historia']], alElegir: e => { otra(e); e.pasos = 1; } }
  ],
  alCambiar(e, id) { if (id === 'cadena') e.pasos = 1; },

  dibujar(e, ctx) {
    const { w, h } = ctx;
    const cad = CADENAS_ST[e.cadena] ? e.cadena : 'ciclo';
    const c = CADENAS_ST[cad], n = c.G.length;
    const tr = largaST(cad, clamp(Math.round(e.pasos), 1, 20), e.semilla);
    const occ = C.ocupacion(tr, n);
    const llegadas = new Array(n).fill(0);
    for (let k = 1; k < tr.x.length; k++) llegadas[tr.x[k]]++;
    const tot = Math.max(1, tr.x.length - 1);
    const fs = llegadas.map(x => x / tot);
    const psi = estacionariaSaltos(c.G) || new Array(n).fill(1 / n);
    const pi = C.estacionaria(c.G) || new Array(n).fill(1 / n);
    const caja = { x: 46, y: 24, w: w - 60, h: h - 70 };
    const P = plano(ctx, caja, [-0.5, n - 0.5], [0, Math.max(...pi, ...psi, ...fs, ...occ) * 1.15], 'st');
    let s = `<defs>${P.defs()}</defs>` + P.ejes({ xt: c.nombres.map((_, k) => k), yt: 4, fx: v => c.nombres[Math.round(v)] || '', fy: v => fmt(v, 2) });
    for (let k = 0; k < n; k++) {
      const a1 = P.sx(k - 0.36), b1 = P.sx(k - 0.02), a2 = P.sx(k + 0.02), b2 = P.sx(k + 0.36);
      s += rect(a1, P.sy(fs[k]), b1 - a1, P.sy(0) - P.sy(fs[k]), 'fg-barra-a') + seg(a1 - 2, P.sy(psi[k]), b1 + 2, P.sy(psi[k]), 'fg-pi');
      s += rect(a2, P.sy(occ[k]), b2 - a2, P.sy(0) - P.sy(occ[k]), 'fg-barra-v') + seg(a2 - 2, P.sy(pi[k]), b2 + 2, P.sy(pi[k]), 'fg-pi');
    }
    s += texto(caja.x, 14, 'lila: fracción de saltos (→ ψ) · color: fracción del tiempo (→ π) · rayas: teóricas', 'fg-tk');
    return {
      svg: s,
      lecturas: [
        ['Saltos simulados', String(tot)],
        ['ψ (cadena de saltos)', psi.map(x => num(x, 3)).join(' · '), 'a'],
        ['π (tiempo, πG = 0)', pi.map(x => num(x, 3)).join(' · '), 'v'],
        ['Fracción del tiempo simulada', occ.map(x => num(x, 3)).join(' · ')]
      ]
    };
  }
};
