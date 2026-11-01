/* ============================================================
   viz/generador.js — el generador visto de cerca, y Kolmogorov

     · zoomOrigen  §10–§12: p_ij(h) cerca de h = 0 para la cadena del
                   Ej 2 de la ayudantía, el encierro de §10 (con la cota
                   de §11 para el término de dos saltos) y la tangente
                   δ_ij + q_ij h. Al acercarse, todo se pega a la recta.
     · kolmogorov  §15–§16: la pendiente de p_ij(t) armada término a
                   término, por la backward (Σ_k q_ik p_kj) o por la
                   forward (Σ_k p_ik q_kj): términos distintos, mismo total.
   ============================================================ */

import { CADENAS, P as Pt, tasas, saltos, mul } from './cadenas.js';
import { plano, texto, seg, circ, rect, linea, poligono, fmt, cifras, clamp } from './util.js';

/* ------------------------------------------------------------ zoom al origen */

const AY2 = CADENAS.ayud2;
const ENTRADAS = [['11', 'p_{11}(h)'], ['12', 'p_{12}(h)'], ['21', 'p_{21}(h)'], ['13', 'p_{13}(h)']];

/** Las cotas de §10 para la entrada (i, j) en h (índices 0..2), con ε_i(h) ≤ v_i·v̄·h². */
export function cotas(Q, i, j, h) {
  const v = tasas(Q), r = saltos(Q);
  const vb = Math.max(...v);
  const eps = v[i] * vb * h * h;
  if (i === j) return [Math.exp(-v[i] * h), Math.exp(-v[i] * h) + eps];
  return [r[i][j] * (1 - Math.exp(-v[i] * h)) * Math.exp(-v[j] * h), r[i][j] * (1 - Math.exp(-v[i] * h)) + eps];
}

export const zoomOrigen = {
  alt: 'Una probabilidad de transición cerca del origen, encerrada entre las cotas del apunte y pegándose a su recta tangente al acercarse.',
  proporcion: w => (w < 520 ? 0.95 : 0.6),
  altoMin: 320, altoMax: 460,
  inicial: () => ({ entrada: '11', zoom: 0.6 }),
  controles: [
    { id: 'entrada', tipo: 'opciones', etq: 'Entrada', opciones: ENTRADAS },
    { id: 'zoom', tipo: 'rango', etq: 'Ventana h ≤', min: 0.02, max: 1.5, curva: 'log', fmt: v => cifras(v, 2) }
  ],
  reproducir: { control: 'zoom', desde: 1.5, hasta: 0.02, seg: 8, suave: true },
  autoplay: true,

  dibujar(e, ctx) {
    const Q = AY2.Q;
    const i = Number(e.entrada[0]) - 1, j = Number(e.entrada[1]) - 1;
    const H = e.zoom;
    const xs = [], ys = [], lo = [], hi = [], tg = [];
    const d = i === j ? 1 : 0;
    for (let k = 0; k <= 140; k++) {
      const h = H * k / 140;
      xs.push(h);
      ys.push(Pt(Q, h)[i][j]);
      const [a, b] = cotas(Q, i, j, h);
      lo.push(a); hi.push(b);
      tg.push(d + Q[i][j] * h);
    }
    const todos = ys.concat(lo, tg);
    let y0 = Math.min(...todos), y1 = Math.max(...ys.concat(lo, tg));
    const marg = (y1 - y0) * 0.12 || 0.05;
    y0 -= marg; y1 += marg;
    const caja = { x: 58, y: 16, w: ctx.w - 74, h: ctx.h - 54 };
    const P = plano(ctx, caja, [0, H], [y0, y1], 'zo');
    let s = `<defs>${P.defs()}</defs>` + P.ejes({ lx: 'h', fy: v => cifras(v, 3) });
    const banda = P.pts(xs, hi.map(v => Math.min(v, y1 + marg))).concat(P.pts(xs, lo).reverse());
    s += P.abrir() + poligono(banda, 'fg-a2') + linea(P.pts(xs, tg), 'fg-c6 fg-punteado') + linea(P.pts(xs, ys), 'fg-c2') + P.cerrar();
    const etq = i === j ? `1 − v_{${i + 1}}h = 1 − ${fmt(-Q[i][j], 0)}h` : `q_{${i + 1}${j + 1}}h = ${fmt(Q[i][j], 0)}h`;
    s += texto(caja.x + caja.w - 6, caja.y + 14, `curva: p_{${i + 1}${j + 1}}(h) · punteada: ${etq} · banda: cotas de §10`, 'fg-tk', 'end');
    const hm = H / 2;
    const pm = Pt(Q, hm)[i][j];
    const cociente = (pm - d) / hm;
    s += circ(P.sx(hm), P.sy(pm), 4, 'fg-pv');
    return {
      svg: s,
      lecturas: [
        [i === j ? '(p_{ii}(h) − 1)/h en h = ventana/2' : 'p_{ij}(h)/h en h = ventana/2', fmt(cociente, 4), 'v'],
        [i === j ? 'q_{ii} = −v_{i}' : 'q_{ij}', fmt(Q[i][j], 0)],
        ['Ancho de la banda en la ventana', cifras(hi[140] - lo[140], 2), 'a'],
        ['Error de la tangente / h', cifras(Math.abs(ys[140] - tg[140]) / H, 2)]
      ]
    };
  }
};

/* ------------------------------------------------------------ kolmogorov */

const JS = CADENAS.jesse;
const PARES = [['CC', 'p_{CC}'], ['CD', 'p_{CD}'], ['DJ', 'p_{DJ}'], ['JC', 'p_{JC}']];
const IND = { C: 0, J: 1, D: 2 };

export const kolmogorov = {
  alt: 'La curva de una probabilidad de transición, su tangente y los términos de la ecuación de Kolmogorov que forman la pendiente.',
  proporcion: w => (w < 520 ? 1.05 : 0.66),
  altoMin: 360, altoMax: 500,
  inicial: () => ({ ec: 'back', par: 'CD', t: 0.6 }),
  controles: [
    { id: 'ec', tipo: 'opciones', etq: 'Ecuación', opciones: [['back', 'Backward  P′ = QP'], ['fwd', 'Forward  P′ = PQ']] },
    { id: 'par', tipo: 'opciones', etq: 'Entrada', opciones: PARES },
    { id: 't', tipo: 'rango', etq: 't (horas)', min: 0, max: 6, fmt: v => fmt(v, 2) }
  ],
  reproducir: { control: 't', desde: 0, seg: 9 },

  dibujar(e, ctx) {
    const Q = JS.Q, nom = JS.nombres;
    const i = IND[e.par[0]], j = IND[e.par[1]];
    const T = 6;
    const arriba = { x: 52, y: 16, w: ctx.w - 68, h: Math.round(ctx.h * 0.5) };
    const P = plano(ctx, arriba, [0, T], [0, 1], 'kc');
    let s = `<defs>${P.defs()}</defs>` + P.ejes({ lx: 't', yt: [0, 0.5, 1] });
    const xs = [], ys = [];
    for (let k = 0; k <= 180; k++) { const t = T * k / 180; xs.push(t); ys.push(Pt(Q, t)[i][j]); }
    const Mt = Pt(Q, e.t);
    const pend = mul(Q, Mt)[i][j];
    const y = Mt[i][j];
    const dx = 0.9;
    s += P.abrir() + linea(P.pts(xs, ys), 'fg-c1');
    s += seg(P.sx(e.t - dx), P.sy(y - pend * dx), P.sx(e.t + dx), P.sy(y + pend * dx), 'fg-c2');
    s += P.cerrar();
    s += circ(P.sx(e.t), P.sy(y), 4.5, 'fg-pt');
    s += texto(arriba.x + arriba.w - 4, arriba.y + 14, `${PARES.find(p => p[0] === e.par)[1]}(t) y su tangente`, 'fg-tk', 'end');
    /* Los términos. */
    const terminos = [0, 1, 2].map(k => (e.ec === 'back' ? Q[i][k] * Mt[k][j] : Mt[i][k] * Q[k][j]));
    const etiquetas = [0, 1, 2].map(k => (e.ec === 'back' ? `q_{${nom[i]}${nom[k]}}p_{${nom[k]}${nom[j]}}` : `p_{${nom[i]}${nom[k]}}q_{${nom[k]}${nom[j]}}`));
    const abajo = { x: 52, y: arriba.y + arriba.h + 44, w: ctx.w - 68, h: ctx.h - (arriba.y + arriba.h + 44) - 30 };
    const M = Math.max(0.2, ...terminos.map(Math.abs), Math.abs(pend)) * 1.15;
    const B = plano(ctx, abajo, [0, 4], [-M, M], 'kb');
    s += seg(abajo.x, B.sy(0), abajo.x + abajo.w, B.sy(0), 'fg-eje');
    const bw = abajo.w / 4 * 0.6;
    terminos.forEach((v, k) => {
      const xc = B.sx(k + 0.5);
      s += rect(xc - bw / 2, Math.min(B.sy(0), B.sy(v)), bw, Math.abs(B.sy(v) - B.sy(0)), `fg-ef${k}`);
      s += texto(xc, abajo.y + abajo.h + 16, etiquetas[k], 'fg-tk', 'middle');
      s += texto(xc, v >= 0 ? B.sy(v) - 5 : B.sy(v) + 14, fmt(v, 3), 'fg-tk', 'middle');
    });
    const xt = B.sx(3.5);
    s += rect(xt - bw / 2, Math.min(B.sy(0), B.sy(pend)), bw, Math.abs(B.sy(pend) - B.sy(0)), 'fg-barra-v');
    s += texto(xt, abajo.y + abajo.h + 16, 'total = pendiente', 'fg-tv', 'middle');
    s += texto(xt, pend >= 0 ? B.sy(pend) - 5 : B.sy(pend) + 14, fmt(pend, 3), 'fg-tv', 'middle');
    s += texto(abajo.x, abajo.y - 10, e.ec === 'back' ? 'Backward: primero sale de i hacia k, después va de k a j' : 'Forward: va de i a k, y al final salta de k a j', 'fg-tk');
    const otra = mul(Mt, Q)[i][j];
    return {
      svg: s,
      lecturas: [
        ['p_{ij}(t)', fmt(y, 4)],
        ['Pendiente (QP)_{ij}', fmt(pend, 4), 'v'],
        ['Pendiente (PQ)_{ij}', fmt(otra, 4), 'v'],
        ['Términos', terminos.map(v => fmt(v, 3)).join(' + ')]
      ]
    };
  }
};

export const _interno = { clamp };
