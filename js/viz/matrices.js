/* ============================================================
   viz/matrices.js — las matrices de la cadena, a la vista

     · chapman      §4: P(t) × P(s) = P(t+s) como tres tableros; tocar
                    una casilla del producto muestra su suma, y una
                    simulación de 400 cadenas la confirma;
     · constructor  §12–§13: el diagrama con sus tasas, la matriz Q con
                    las sumas de fila, y el par (v, r); una partícula
                    salta por el diagrama y las barras cuentan su tiempo;
     · taylor       §17 y Ayud. 10 Ej 3(c): las sumas parciales de e^{Qt}
                    contra la exacta, y dónde dejan de ser probabilidades.
   ============================================================ */

import { CADENAS, P as Pt, mul, distancia, simular, estadoEn, ocupacion, saltosHasta, tasas, saltos, estacionaria, sumaParcial, fraccion } from './cadenas.js';
import { azar, plano, texto, seg, circ, rect, linea, fmt, n as N, clamp } from './util.js';

/* ------------------------------------------------------------ tableros */

function tablero(x, y, celda, M, nombres, titulo, opciones = {}) {
  const n = M.length;
  let s = texto(x + n * celda / 2, y - 10, titulo, 'fg-tb', 'middle');
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const v = M[i][j];
      const sel = opciones.fila === i || opciones.col === j;
      const exacta = opciones.sel && opciones.sel[0] === i && opciones.sel[1] === j;
      s += rect(x + j * celda, y + i * celda, celda - 2, celda - 2, 'fg-celda' + (sel ? ' fg-celda-sel' : '') + (exacta ? ' fg-celda-act' : ''),
        `style="--o:${N(clamp(v, 0, 1))}"`);
      if (celda >= 30) s += texto(x + j * celda + celda / 2 - 1, y + i * celda + celda / 2 + 4, fmt(v, 2), v > 0.55 ? 'fg-tcelda-osc' : 'fg-tcelda', 'middle');
    }
    s += texto(x - 6, y + i * celda + celda / 2 + 4, nombres[i], 'fg-tk', 'end');
  }
  for (let j = 0; j < n; j++) s += texto(x + j * celda + celda / 2 - 1, y + n * celda + 13, nombres[j], 'fg-tk', 'middle');
  return s;
}

const CADENAS_CK = [['jesse', 'Jesse'], ['fabrica', 'Fábrica'], ['barberia', 'Barbería']];

export const chapman = {
  alt: 'Tres matrices como tableros: P(t), P(s) y P(t+s), que es su producto. Una simulación de 400 cadenas confirma una fila.',
  proporcion: w => (w < 520 ? 0.95 : 0.6),
  altoMin: 330, altoMax: 470,
  inicial: () => ({ cadena: 'jesse', t: 0.6, s: 0.9, sel: [0, 2], sim: 0 }),
  controles: [
    { id: 'cadena', tipo: 'opciones', etq: 'Cadena', opciones: CADENAS_CK },
    { id: 't', tipo: 'rango', etq: 't', min: 0.05, max: 3, fmt: v => fmt(v, 2) },
    { id: 's', tipo: 'rango', etq: 's', min: 0.05, max: 3, fmt: v => fmt(v, 2) },
    { id: 'simular', tipo: 'boton', etq: 'Simular 400 cadenas', accion: e => { e.sim++; } }
  ],
  alCambiar(e, id) { if (id !== 'simular' && id !== 'arrastre') e.sim = 0; },
  arrastre: {
    inicio(e, x, y, ctx) {
      const L = chapman._disposicion(ctx, CADENAS[e.cadena].Q.length);
      const i = Math.floor((y - L.y) / L.celda), j = Math.floor((x - L.x3) / L.celda);
      const n = CADENAS[e.cadena].Q.length;
      if (i >= 0 && i < n && j >= 0 && j < n) { e.sel = [i, j]; e.sim = 0; return true; }
      return false;
    },
    mover() {}
  },
  _disposicion(ctx, n) {
    const celda = Math.max(22, Math.min(46, Math.floor((ctx.w - 70) / (3 * n + 2.6))));
    const ancho = n * celda;
    const hueco = (ctx.w - 3 * ancho - 30) / 2;
    const x1 = 30, x2 = x1 + ancho + hueco, x3 = x2 + ancho + hueco;
    return { celda, x1, x2, x3, y: 44, ancho, hueco };
  },

  dibujar(e, ctx) {
    const C = CADENAS[e.cadena];
    const n = C.Q.length;
    const sel = [Math.min(e.sel[0], n - 1), Math.min(e.sel[1], n - 1)];
    const A = Pt(C.Q, e.t), B = Pt(C.Q, e.s), AB = mul(A, B), D = Pt(C.Q, e.t + e.s);
    const L = chapman._disposicion(ctx, n);
    let s = '';
    s += tablero(L.x1, L.y, L.celda, A, C.nombres, 'P(t)', { fila: sel[0] });
    s += tablero(L.x2, L.y, L.celda, B, C.nombres, 'P(s)', { col: sel[1] });
    s += tablero(L.x3, L.y, L.celda, D, C.nombres, 'P(t+s)', { sel });
    s += texto(L.x2 - L.hueco / 2 - 1, L.y + L.ancho / 2 + 6, '×', 'fg-ti', 'middle');
    s += texto(L.x3 - L.hueco / 2 - 1, L.y + L.ancho / 2 + 6, '=', 'fg-ti', 'middle');
    /* La suma de la casilla elegida. */
    const [i, j] = sel;
    const terminos = [];
    for (let k = 0; k < n; k++) terminos.push(A[i][k] * B[k][j]);
    let y = L.y + L.ancho + 44;
    s += texto(14, y, `p_{${C.nombres[i]}${C.nombres[j]}}(t+s) = ` + terminos.map((_, k) => `${fmt(A[i][k], 2)}·${fmt(B[k][j], 2)}`).join(' + ') + ` = ${fmt(AB[i][j], 3)}`, 'fg-tv');
    /* Las contribuciones de cada k, como barras apiladas. */
    y += 14;
    const bw = ctx.w - 28;
    let xx = 14;
    terminos.forEach((tm, k) => {
      const ww = bw * tm;
      s += rect(xx, y, ww, 12, `fg-ef${k % 6}`);
      if (ww > 34) s += texto(xx + ww / 2, y + 10, `vía ${C.nombres[k]}`, 'fg-tcaja', 'middle');
      xx += ww;
    });
    s += rect(14, y, bw, 12, 'fg-marco');
    /* La simulación. */
    let simTxt = 'toca «Simular»';
    if (e.sim > 0) {
      const rng = azar(e.sim * 977 + n * 31 + Math.round(e.t * 100) * 7 + Math.round(e.s * 100));
      const cuenta = new Array(n).fill(0);
      const Ntr = 400;
      for (let r = 0; r < Ntr; r++) {
        const tr = simular(C.Q, i, e.t + e.s, rng, 400);
        cuenta[tr.x[tr.x.length - 1]]++;
      }
      const fr = cuenta.map(c => c / Ntr);
      y += 34;
      s += texto(14, y, `400 cadenas desde ${C.nombres[i]}: dónde están en t+s (menta) contra la fila ${C.nombres[i]} de P(t+s) (rayas)`, 'fg-tk');
      const fh = Math.min(16, (ctx.h - y - 12) / n);
      for (let k = 0; k < n; k++) {
        const yy = y + 8 + k * fh;
        s += texto(36, yy + fh * 0.7, C.nombres[k], 'fg-tk', 'end');
        s += rect(44, yy + 1, (ctx.w - 110) * fr[k], fh - 4, 'fg-barra-act');
        s += seg(44 + (ctx.w - 110) * D[i][k], yy, 44 + (ctx.w - 110) * D[i][k], yy + fh - 2, 'fg-pi');
        s += texto(ctx.w - 58, yy + fh * 0.7, fmt(fr[k], 2), 'fg-tk');
      }
      simTxt = fr.map(x => fmt(x, 2)).join(' · ');
    }
    return {
      svg: s,
      lecturas: [
        [`Σ_{k} p_{ik}(t)p_{kj}(s)`, fmt(AB[i][j], 4), 'v'],
        ['p_{ij}(t+s) directo', fmt(D[i][j], 4)],
        ['máx |P(t)P(s) − P(t+s)|', distancia(AB, D) < 1e-12 ? '< 10⁻¹²' : fmt(distancia(AB, D), 12)],
        ['Simulación', simTxt, 'l']
      ]
    };
  }
};

/* ------------------------------------------------------------ constructor */

const PRESETS = [['central', 'Central'], ['jesse', 'Jesse'], ['barberia', 'Barbería'], ['fabrica', 'Fábrica'], ['ayud2', 'Ayud. Ej 2']];
const HORIZ = { central: 12, jesse: 60, barberia: 8, fabrica: 16, ayud2: 6 };

const MEMO = new Map();
function trayDe(cad, semilla) {
  const k = cad + '|' + semilla;
  if (!MEMO.has(k)) {
    if (MEMO.size > 40) MEMO.clear();
    MEMO.set(k, simular(CADENAS[cad].Q, 0, HORIZ[cad], azar(semilla * 3571 + 5), 20000));
  }
  return MEMO.get(k);
}

/** Dónde va cada estado: dos en línea; tres en arco (0 abajo a la izquierda, 1 arriba, 2 abajo a
    la derecha: una cadena «en línea» se lee de izquierda a derecha); más, en círculo. */
function posicionesDiagrama(n, caja) {
  const cx = caja.x + caja.w / 2, cy = caja.y + caja.h / 2;
  if (n === 2) { const R = caja.w * 0.3; return [[cx - R, cy], [cx + R, cy]]; }
  if (n === 3) {
    const R = Math.min(caja.w / 2.7, caja.h / 1.75);
    return [[cx - R * 0.95, cy + R * 0.52], [cx, cy - R * 0.62], [cx + R * 0.95, cy + R * 0.52]];
  }
  const R = Math.min(caja.w, caja.h) * 0.38;
  return Array.from({ length: n }, (_, k) => {
    const a = -Math.PI / 2 + (k * 2 * Math.PI) / n;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  });
}

function flechaCurva(p, q, r, clase, etiqueta) {
  const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const a = [p[0] + ux * r + nx * 7, p[1] + uy * r + ny * 7];
  const b = [q[0] - ux * (r + 4) + nx * 7, q[1] - uy * (r + 4) + ny * 7];
  const c = [(a[0] + b[0]) / 2 + nx * L * 0.12, (a[1] + b[1]) / 2 + ny * L * 0.12];
  const tx = b[0] - c[0], ty = b[1] - c[1], tl = Math.hypot(tx, ty), vx = tx / tl, vy = ty / tl;
  const p1 = [b[0] - vx * 9 - vy * 5, b[1] - vy * 9 + vx * 5], p2 = [b[0] - vx * 9 + vy * 5, b[1] - vy * 9 - vx * 5];
  let s = `<path class="${clase}" d="M${N(a[0])} ${N(a[1])}Q${N(c[0])} ${N(c[1])} ${N(b[0])} ${N(b[1])}"/>`;
  s += `<path class="${clase}" d="M${N(p1[0])} ${N(p1[1])}L${N(b[0])} ${N(b[1])}L${N(p2[0])} ${N(p2[1])}"/>`;
  if (etiqueta) s += texto(c[0] + nx * 12, c[1] + ny * 12 + 4, etiqueta, 'fg-tq', 'middle');
  return s;
}

export const constructor = {
  alt: 'El diagrama de una cadena con sus tasas, su generador con las sumas de fila y su par (v, r); una partícula salta por el diagrama.',
  proporcion: w => (w < 560 ? 1.35 : 0.62),
  altoMin: 380, altoMax: 560,
  inicial: () => ({ cadena: 'central', semilla: 1, t: 0 }),
  controles: [
    { id: 'cadena', tipo: 'opciones', etq: 'Cadena', opciones: PRESETS },
    { id: 'otra', tipo: 'boton', etq: 'Otra partícula', accion: e => { e.semilla++; e.t = 0; }, reproducir: () => true },
    { id: 't', tipo: 'rango', etq: 'Tiempo', min: 0, max: e => HORIZ[e.cadena], fmt: v => fmt(v, 1) }
  ],
  reproducir: { control: 't', desde: 0, seg: 24 },
  alCambiar(e, id) { if (id === 'cadena') e.t = 0; },

  dibujar(e, ctx) {
    const C = CADENAS[e.cadena];
    const Q = C.Q, n = Q.length;
    const v = tasas(Q), r = saltos(Q);
    const ancho = ctx.w >= 560;
    const diag = ancho ? { x: 10, y: 10, w: ctx.w * 0.44, h: ctx.h - 110 } : { x: 10, y: 6, w: ctx.w - 20, h: ctx.h * 0.4 };
    const P = posicionesDiagrama(n, diag);
    const tray = trayDe(e.cadena, e.semilla);
    const t = clamp(e.t, 0, HORIZ[e.cadena]);
    const actual = estadoEn(tray, t);
    const k = saltosHasta(tray, t);
    const previo = k > 0 ? tray.x[k - 1] : null;
    const RN = Math.max(20, Math.min(30, diag.w / 9));
    let s = '';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (i === j || !(Q[i][j] > 0)) continue;
      const act = previo === i && actual === j;
      s += flechaCurva(P[i], P[j], RN, act ? 'fg-flecha-act' : 'fg-flecha', fraccion(Q[i][j]));
    }
    P.forEach(([x, y], i) => {
      const on = i === actual;
      s += circ(x, y, RN, `fg-nodo fg-nodo-e${i % 6}${on ? ' on' : ''}`);
      s += texto(x, y + 5, C.nombres[i], 'fg-tnodo', 'middle');
    });
    /* La partícula y su reloj: un anillo que respira (no se «llena»: no tiene memoria). */
    const [px, py] = P[actual];
    s += `<circle class="fg-particula" cx="${N(px)}" cy="${N(py - RN * 0.05)}" r="${N(RN * 0.32)}"/>`;
    s += `<circle class="fg-reloj-anillo" cx="${N(px)}" cy="${N(py)}" r="${N(RN + 6)}"/>`;

    /* La matriz Q con las sumas de fila, y el par (v, r). */
    const mx = ancho ? diag.x + diag.w + 26 : 34;
    const my = ancho ? 30 : diag.y + diag.h + 34;
    const cw = Math.min(54, (ctx.w - mx - 70) / (n + 1.4));
    s += texto(mx, my - 12, 'Q', 'fg-ti');
    for (let i = 0; i < n; i++) {
      s += texto(mx - 8, my + i * 24 + 16, C.nombres[i], 'fg-tk', 'end');
      for (let j = 0; j < n; j++) {
        const val = Q[i][j];
        s += texto(mx + j * cw + cw / 2, my + i * 24 + 16, fraccion(val), i === j ? 'fg-tx' : (val > 0 ? 'fg-tb' : 'fg-tk'), 'middle');
      }
      const suma = Q[i].reduce((a, x) => a + x, 0);
      s += texto(mx + n * cw + 12, my + i * 24 + 16, `Σ = ${fraccion(suma)}`, Math.abs(suma) < 1e-9 ? 'fg-tv' : 'fg-tx');
    }
    s += `<path class="fg-corchete" d="M${N(mx - 2)} ${N(my - 2)}h-4v${N(n * 24 + 4)}h4M${N(mx + n * cw + 2)} ${N(my - 2)}h4v${N(n * 24 + 4)}h-4"/>`;
    const ry = my + n * 24 + 34;
    s += texto(mx, ry - 8, '(v, r) leído de Q:  v_{i} = −q_{ii},  r_{ij} = q_{ij}/v_{i}', 'fg-tk');
    for (let i = 0; i < n; i++) {
      const fila = v[i] > 0 ? r[i].map((x, j) => (j === i || !(x > 0) ? '' : `${C.nombres[j]} (${fraccion(x)})`)).filter(Boolean).join('  ') : 'absorbente';
      s += texto(mx, ry + 12 + i * 19, `${C.nombres[i]}:  v = ${fraccion(v[i])}  →  ${fila}`, i === actual ? 'fg-to' : 'fg-t');
    }
    /* Ocupación contra π. */
    const pi = estacionaria(Q);
    const occ = t > 0 ? ocupacion(tray, n, t) : new Array(n).fill(0);
    const oy = ancho ? ctx.h - 84 : ry + 12 + n * 19 + 14;
    const ow = (ctx.w - 60) / n;
    s += texto(14, oy, 'Tiempo en cada estado (rayas: π)', 'fg-tk');
    for (let i = 0; i < n; i++) {
      const x0 = 30 + i * ow, hh = Math.max(20, ctx.h - oy - 30);
      s += rect(x0, oy + 8, ow - 16, hh, 'fg-barra-tenue');
      s += rect(x0, oy + 8 + hh * (1 - occ[i]), ow - 16, hh * occ[i], `fg-ef${i % 6}`);
      if (pi) s += seg(x0 - 3, oy + 8 + hh * (1 - pi[i]), x0 + ow - 13, oy + 8 + hh * (1 - pi[i]), 'fg-pi');
      s += texto(x0 + (ow - 16) / 2, oy + 8 + hh + 14, `${C.nombres[i]} · ${fmt(100 * occ[i], 0)} %`, 'fg-tk', 'middle');
    }
    return {
      svg: s,
      lecturas: [
        ['Estado', `${C.nombres[actual]} · ${C.rotulos[actual]}`, 'l'],
        ['Saltos', String(k)],
        ['Espera en este estado', v[actual] > 0 ? `exp(${fraccion(v[actual])}), media ${fmt(1 / v[actual], 2)}` : 'para siempre'],
        ['π (πQ = 0)', pi ? pi.map(x => fmt(x, 2)).join(' · ') : '—', 'v']
      ]
    };
  }
};

/* ------------------------------------------------------------ taylor */

export const taylor = {
  alt: 'La probabilidad de transición exacta del canal y las sumas parciales de la serie de e^{Qt}: buenas para t pequeño, malas para t grande.',
  proporcion: w => (w < 520 ? 0.95 : 0.58),
  altoMin: 320, altoMax: 460,
  inicial: () => ({ t: 0.1, N: 1, entrada: '00' }),
  controles: [
    { id: 'N', tipo: 'entero', etq: 'Términos N', min: 1, max: 10, fmt: v => String(v) },
    { id: 't', tipo: 'rango', etq: 't', min: 0, max: 1, fmt: v => fmt(v, 2) },
    { id: 'entrada', tipo: 'opciones', etq: 'Entrada', opciones: [['00', 'p_{00}'], ['01', 'p_{01}']] }
  ],
  reproducir: { control: 'N', cada: 650 },

  dibujar(e, ctx) {
    const Q = CADENAS.canal.Q;
    const i = Number(e.entrada[0]), j = Number(e.entrada[1]);
    const caja = { x: 48, y: 16, w: ctx.w - 64, h: ctx.h - 54 };
    const P = plano(ctx, caja, [0, 1], [-0.6, 1.6], 'ty');
    let s = `<defs>${P.defs()}</defs>`;
    s += P.abrir();
    s += rect(caja.x, P.sy(1.6), caja.w, P.sy(1) - P.sy(1.6), 'fg-a5');
    s += rect(caja.x, P.sy(0), caja.w, P.sy(-0.6) - P.sy(0), 'fg-a5');
    s += P.cerrar();
    s += P.ejes({ yt: [-0.5, 0, 0.5, 1, 1.5], lx: 't' });
    const xs = [], ex = [], ap = [];
    for (let k = 0; k <= 200; k++) {
      const t = k / 200;
      xs.push(t);
      ex.push(Pt(Q, t)[i][j]);
      ap.push(clamp(sumaParcial(Q, t, e.N)[i][j], -0.62, 1.62));
    }
    s += P.abrir() + linea(P.pts(xs, ex), 'fg-c2') + linea(P.pts(xs, ap), 'fg-c6') + P.cerrar();
    const te = Pt(Q, e.t)[i][j], ta = sumaParcial(Q, e.t, e.N)[i][j];
    s += seg(P.sx(e.t), caja.y, P.sx(e.t), caja.y + caja.h, 'fg-gl');
    s += circ(P.sx(e.t), P.sy(te), 4.5, 'fg-pv') + circ(P.sx(e.t), P.sy(clamp(ta, -0.62, 1.62)), 4.5, 'fg-po');
    s += texto(caja.x + caja.w - 6, P.sy(1.6) + 16, 'fuera de [0, 1]: no es una probabilidad', 'fg-tx', 'end');
    s += texto(caja.x + 8, caja.y + caja.h - 10, `exacta (cian) · suma con N = ${e.N} (oro)`, 'fg-tk');
    const valida = ta >= -1e-9 && ta <= 1 + 1e-9;
    return {
      svg: s,
      lecturas: [
        [`p_{${i}${j}}(t) exacta`, fmt(te, 4), 'v'],
        [`Suma con N = ${e.N}`, fmt(ta, 4), 'o'],
        ['Error', fmt(Math.abs(ta - te), 4)],
        ['¿Probabilidad?', valida ? 'sí' : 'no', valida ? 'v' : 'x']
      ]
    };
  }
};
