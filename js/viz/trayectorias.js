/* ============================================================
   viz/trayectorias.js — ver la cadena moverse

     · trayectoria   una trayectoria escalonada (§1, §7): los escalones
                     coloreados por estado, los saltos, la cadena de
                     saltos y la ocupación, con la π de cada cadena;
     · dosEstados    §18: p00(t) y p10(t) hacia π0, y una trayectoria
                     larga cuya fracción de tiempo en 0 también llega.

   Las trayectorias salen de cadenas.js con una semilla: la misma
   semilla da la misma trayectoria (las pruebas lo usan). Se guardan en
   un memo por (cadena, semilla, horizonte) para no simular en cada cuadro.
   ============================================================ */

import { CADENAS, simular, estadoEn, ocupacion, saltosHasta, estacionaria, absorbentes, dosEstados as P2 } from './cadenas.js';
import { azar, plano, texto, seg, circ, rect, linea, fmt, n as N, esc } from './util.js';

const MEMO = new Map();
function trayectoriaDe(clave, Q, x0, tMax, semilla) {
  const k = `${clave}|${semilla}|${tMax}|${x0}`;
  if (!MEMO.has(k)) {
    if (MEMO.size > 60) MEMO.clear();
    MEMO.set(k, simular(Q, x0, tMax, azar(semilla * 7919 + 13), 20000));
  }
  return MEMO.get(k);
}

/* Cuánto tiempo mostrar de cada cadena (en sus unidades), y desde dónde parte. */
const HORIZONTE = { jesse: 30, central: 6, poisson: 4, dos: 20, barberia: 5, fabrica: 8 };
const UNIDAD = { jesse: 'h', central: '', poisson: '', dos: '', barberia: 'h', fabrica: 'días' };
const INICIO = { jesse: 2, central: 0, poisson: 0, dos: 0, barberia: 0, fabrica: 2 };

/* ------------------------------------------------------------ trayectoria */

export const trayectoria = {
  alt: 'Una trayectoria simulada de una cadena a tiempo continuo: escalones de largo aleatorio, sus saltos, la cadena de saltos y la ocupación de cada estado.',
  proporcion: w => (w < 520 ? 1.12 : 0.66),
  altoMin: 360, altoMax: 520,
  inicial: () => ({ cadena: 'jesse', semilla: 1, t: HORIZONTE.jesse }),
  controles: [
    { id: 'cadena', tipo: 'opciones', etq: 'Cadena', opciones: [['jesse', 'Jesse'], ['central', 'Central'], ['poisson', 'Poisson'], ['dos', 'Dos estados']] },
    { id: 'otra', tipo: 'boton', etq: 'Otra trayectoria', accion: e => { e.semilla++; }, reproducir: () => true },
    { id: 't', tipo: 'rango', etq: 'Hasta t', min: 0, max: e => HORIZONTE[e.cadena], fmt: (v, e) => fmt(v, 1) + (UNIDAD[e.cadena] ? ' ' + UNIDAD[e.cadena] : '') }
  ],
  reproducir: { control: 't', desde: 0, seg: 14 },
  autoplay: true,
  alCambiar(e, id) { if (id === 'cadena') e.t = HORIZONTE[e.cadena]; },

  dibujar(e, ctx) {
    const C = CADENAS[e.cadena];
    const nE = C.Q.length, T = HORIZONTE[e.cadena];
    const tray = trayectoriaDe(e.cadena, C.Q, INICIO[e.cadena], T, e.semilla);
    const t = Math.max(0, Math.min(T, e.t));
    const { w, h } = ctx;
    const altoArriba = Math.round(h * (ctx.estrecho ? 0.42 : 0.5));
    const caja = { x: 58, y: 16, w: w - 58 - 14, h: altoArriba };
    const P = plano(ctx, caja, [0, T], [-0.5, nE - 0.5], 'tr');
    let s = `<defs>${P.defs()}</defs>`;
    s += P.ejes({ yt: [], rejilla: false, lx: 't' + (UNIDAD[e.cadena] ? ' (' + UNIDAD[e.cadena] + ')' : '') });
    for (let k = 0; k < nE; k++) {
      s += seg(caja.x, P.sy(k), caja.x + caja.w, P.sy(k), 'fg-rej');
      s += texto(caja.x - 8, P.sy(k) + 4.5, C.nombres[k], `fg-tb fg-te${k % 6}`, 'end');
    }
    /* Los escalones hasta t, cada uno del color de su estado. */
    s += P.abrir();
    const kSalto = saltosHasta(tray, t);
    for (let k = 0; k <= kSalto; k++) {
      const a = tray.t[k], b = Math.min(k + 1 < tray.t.length ? tray.t[k + 1] : T, t);
      if (b <= a) continue;
      const y = P.sy(tray.x[k]);
      s += seg(P.sx(a), y, P.sx(b), y, `fg-escalon fg-e${tray.x[k] % 6}`);
      if (k + 1 <= kSalto && k + 1 < tray.t.length) {
        const y2 = P.sy(tray.x[k + 1]);
        s += seg(P.sx(b), y, P.sx(b), y2, 'fg-salto-v');
        s += circ(P.sx(b), y2, 3.2, 'fg-px');
      }
    }
    s += circ(P.sx(t), P.sy(estadoEn(tray, t)), 5, 'fg-pt');
    s += P.cerrar();
    s += seg(P.sx(t), caja.y, P.sx(t), caja.y + caja.h, 'fg-gl');

    /* La cadena de saltos: los estados visitados, sin los tiempos. */
    let y0 = caja.y + caja.h + 40;
    s += texto(14, y0, 'Cadena de saltos', 'fg-tk');
    const visit = tray.x.slice(0, kSalto + 1);
    const cab = Math.max(4, Math.floor((w - 28) / 26));
    const vista = visit.length > cab ? visit.slice(visit.length - cab + 1) : visit;
    const x0 = 14;
    let xx = x0;
    const y1 = y0 + 10;
    if (visit.length > cab) { s += texto(xx + 6, y1 + 15, '…', 'fg-tk'); xx += 22; }
    vista.forEach((k, i) => {
      s += rect(xx, y1, 20, 20, `fg-caja-e fg-ef${k % 6}${i === vista.length - 1 ? ' fg-caja-act' : ''}`);
      s += texto(xx + 10, y1 + 14.5, C.nombres[k], 'fg-tcaja', 'middle');
      xx += 26;
    });

    /* La ocupación hasta t, contra π (si la cadena tiene un equilibrio de interés). */
    const absorb = absorbentes(C.Q).length > 0;
    const pi = absorb ? null : estacionaria(C.Q);
    const occ = t > 0 ? ocupacion(tray, nE, t) : new Array(nE).fill(0);
    y0 = y1 + 46;
    s += texto(14, y0, absorb ? 'Ocupación hasta t' : 'Ocupación hasta t  (rayas: π, el equilibrio)', 'fg-tk');
    const fila = Math.min(18, (h - y0 - 10) / nE);
    const bx = 58, bw = w - bx - 70;
    for (let k = 0; k < nE; k++) {
      const yy = y0 + 8 + k * fila;
      s += texto(bx - 8, yy + fila * 0.62, C.nombres[k], `fg-tk fg-te${k % 6}`, 'end');
      s += rect(bx, yy + 2, bw, fila - 5, 'fg-barra-tenue');
      s += rect(bx, yy + 2, bw * occ[k], fila - 5, `fg-ef${k % 6}`);
      if (pi) s += seg(bx + bw * pi[k], yy, bx + bw * pi[k], yy + fila - 1, 'fg-pi');
      s += texto(bx + bw + 8, yy + fila * 0.62, fmt(100 * occ[k], 0) + ' %', 'fg-tk');
    }

    const ahora = estadoEn(tray, t);
    const desde = tray.t[kSalto];
    return {
      svg: s,
      lecturas: [
        ['Estado en t', `${C.nombres[ahora]} · ${C.rotulos[ahora]}`],
        ['Saltos hasta t', String(kSalto)],
        ['Lleva en este estado', fmt(t - desde, 2) + (UNIDAD[e.cadena] ? ' ' + UNIDAD[e.cadena] : '')],
        ['Cadena', C.corto + ' · ' + C.fuente]
      ]
    };
  }
};

/* ------------------------------------------------------------ dos estados */

export const dosEstados = {
  alt: 'Las probabilidades de transición de la cadena de dos estados convergen al equilibrio, y la fracción de tiempo de una trayectoria también.',
  proporcion: w => (w < 520 ? 1.15 : 0.7),
  altoMin: 380, altoMax: 540,
  inicial: () => ({ a: 1, b: 0.5, t: 1, semilla: 3 }),
  controles: [
    { id: 'a', tipo: 'rango', etq: 'a (0 → 1)', min: 0.2, max: 4, fmt: v => fmt(v, 2) },
    { id: 'b', tipo: 'rango', etq: 'b (1 → 0)', min: 0.2, max: 4, fmt: v => fmt(v, 2) },
    { id: 't', tipo: 'rango', etq: 'avance', min: 0, max: 1, fmt: v => fmt(100 * v, 0) + ' %' },
    { id: 'otra', tipo: 'boton', etq: 'Otra trayectoria', accion: e => { e.semilla++; }, reproducir: () => true }
  ],
  reproducir: { control: 't', desde: 0, hasta: 1, seg: 12 },

  dibujar(e, ctx) {
    const { w, h } = ctx;
    const a = e.a, b = e.b, s0 = a + b, pi0 = b / s0;
    const Tc = 5 / s0;
    const arriba = { x: 52, y: 16, w: w - 52 - 16, h: Math.round(h * 0.46) };
    const P = plano(ctx, arriba, [0, Tc], [0, 1], 'de');
    let s = `<defs>${P.defs()}</defs>` + P.ejes({ lx: 't', yt: [0, 0.25, 0.5, 0.75, 1] });
    const xs = [], y00 = [], y10 = [];
    for (let i = 0; i <= 160; i++) {
      const tt = Tc * i / 160, M = P2(a, b, tt);
      xs.push(tt); y00.push(M[0][0]); y10.push(M[1][0]);
    }
    s += P.abrir();
    s += seg(arriba.x, P.sy(pi0), arriba.x + arriba.w, P.sy(pi0), 'fg-gv');
    s += seg(P.sx(1 / s0), arriba.y, P.sx(1 / s0), arriba.y + arriba.h, 'fg-g');
    s += linea(P.pts(xs, y00), 'fg-c2');
    s += linea(P.pts(xs, y10), 'fg-c4');
    s += P.cerrar();
    s += texto(P.sx(Tc) - 4, P.sy(pi0) - 6, 'π_{0} = b/(a+b)', 'fg-tv', 'end');
    s += texto(P.sx(xs[10]) + 6, P.sy(y00[10]) - 6, 'p_{00}(t)', 'fg-tv');
    s += texto(P.sx(xs[10]) + 6, P.sy(y10[10]) + 16, 'p_{10}(t)', 'fg-ta');
    s += texto(P.sx(1 / s0) + 4, arriba.y + 12, 't = 1/(a+b)', 'fg-tk');

    /* Abajo: una trayectoria larga y la fracción de tiempo en 0. */
    const T = Math.max(12, 60 / s0);
    const tray = trayectoriaDe(`dos-${fmt(a, 3)}-${fmt(b, 3)}`, [[-a, a], [b, -b]], 0, T, e.semilla);
    const tt = Math.max(0.0001, e.t * T);
    const yb = arriba.y + arriba.h + 44;
    const tira = { x: 52, y: yb, w: w - 68, h: 18 };
    const Pt = plano(ctx, { x: tira.x, y: tira.y, w: tira.w, h: tira.h }, [0, T], [0, 1], 'tira');
    s += texto(tira.x - 8, tira.y + 13, 'X_{t}', 'fg-tk', 'end');
    for (let k = 0; k < tray.t.length; k++) {
      const x1 = tray.t[k], x2 = Math.min(k + 1 < tray.t.length ? tray.t[k + 1] : T, tt);
      if (x2 <= x1) break;
      s += rect(Pt.sx(x1), tira.y, Pt.sx(x2) - Pt.sx(x1), tira.h, tray.x[k] === 0 ? 'fg-ef0' : 'fg-ef2');
    }
    const fr = { x: 52, y: tira.y + tira.h + 22, w: w - 68, h: Math.max(60, h - (tira.y + tira.h + 22) - 34) };
    const F = plano(ctx, fr, [0, T], [0, 1], 'fr');
    s += `<defs>${F.defs()}</defs>` + F.ejes({ yt: [0, 0.5, 1], lx: 't', xt: 4 });
    const fx = [], fy = [];
    for (let i = 1; i <= 200; i++) {
      const u = tt * i / 200;
      fx.push(u); fy.push(ocupacion(tray, 2, u)[0]);
    }
    s += F.abrir() + seg(fr.x, F.sy(pi0), fr.x + fr.w, F.sy(pi0), 'fg-gv') + linea(F.pts(fx, fy), 'fg-c3') + F.cerrar();
    s += texto(fr.x + 6, fr.y + 12, 'fracción del tiempo en 0', 'fg-to');
    const occ = ocupacion(tray, 2, tt)[0];
    return {
      svg: s,
      lecturas: [
        ['π_{0} = b/(a+b)', fmt(pi0, 3), 'v'],
        ['Velocidad a + b', fmt(s0, 2)],
        ['Fracción en 0 hasta ahora', fmt(occ, 3), 'l'],
        ['Saltos', String(saltosHasta(tray, tt))]
      ]
    };
  }
};

export const _interno = { trayectoriaDe, HORIZONTE, esc, N };
