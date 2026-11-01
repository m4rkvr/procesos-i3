/* ============================================================
   viz/poisson.js — las figuras del mundo 2: el proceso de Poisson

     · cinta          tick 0: esperas exponenciales, la trayectoria y
                      {N_t ≥ n} = {W_n ≤ t};
     · conteos        tick 1: ventanas armadas desde las esperas; el
                      histograma va a Poisson(λt) y la varianza a la media;
     · inspeccion     tick 2: transacciones en instantes al azar sobre la
                      cinta de bloques: el intervalo que las contiene dura 2/λ;
     · superposicion  tick 3: juntar dos bolsas o separar compras y ventas
                      (el mismo dibujo, al derecho y al revés);
     · uniformes      tick 4: sesiones con exactamente n operaciones, por
                      rechazo: la hora de la k-ésima es una beta reescalada;
     · zoom-h         tick 5: P(uno en h) ≈ λh y P(dos o más) = o(h);
     · intradia       tick 6: la U intradía, simulada por adelgazamiento, y
                      la misma sesión en el reloj de negociación Λ(t);
     · compuesto      tick 7: montos acumulados y su banda E ± 2σ;
     · mixto          tick 8: sobredispersión y años correlacionados;
     · plano          tick 9: cajeros al azar y la distancia al más cercano.

   Como las de la cadena: `dibujar` es pura (estado y ancho entran, SVG
   sale); las simulaciones salen de una semilla y se guardan en un memo,
   así que redibujar no vuelve a simular.
   ============================================================ */

import { azar, plano, texto, seg, circ, rect, linea, bajoCurva, fmt, clamp, dosPaneles } from './util.js';

/* ------------------------------------------------------------ utilidades */

const MEMO = new Map();
function memo(clave, fn) {
  if (!MEMO.has(clave)) {
    if (MEMO.size > 80) MEMO.clear();
    MEMO.set(clave, fn());
  }
  return MEMO.get(clave);
}

export const expo = (rng, l) => -Math.log(1 - rng()) / l;

/** Los instantes de un Poisson(λ) en [0, T), sumando esperas exponenciales. */
export function llegadas(rng, l, T, tope = 20000) {
  const o = [];
  let t = expo(rng, l);
  while (t < T && o.length < tope) { o.push(t); t += expo(rng, l); }
  return o;
}

const LNF = [0];
function lnFact(n) { for (let k = LNF.length; k <= n; k++) LNF[k] = LNF[k - 1] + Math.log(k); return LNF[n]; }
export function pmf(k, m) { return m > 0 ? Math.exp(-m + k * Math.log(m) - lnFact(k)) : (k === 0 ? 1 : 0); }

/** Una Poisson(m) contando esperas exp(1) que caben en m (la definición constructiva). */
export function contar(rng, m) { let n = 0, s = expo(rng, 1); while (s < m && n < 5000) { n++; s += expo(rng, 1); } return n; }

const sem = (s, k = 0) => ((s * 7919 + 13 + k * 104729) >>> 0);
const media = a => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN);
const varianza = a => { const m = media(a); return a.length > 1 ? a.reduce((s, x) => s + (x - m) * (x - m), 0) / (a.length - 1) : NaN; };
const num = (x, d = 2) => (isFinite(x) ? fmt(x, d) : '—');

/** La trayectoria escalonada de un conteo con saltos `saltos` (alturas `alturas`, 1 por defecto) hasta T. */
function escalones(P, tiempos, T, alturas = null) {
  const pts = [[P.sx(0), P.sy(0)]];
  let y = 0;
  tiempos.forEach((t, i) => {
    if (t > T) return;
    pts.push([P.sx(t), P.sy(y)]);
    y += alturas ? alturas[i] : 1;
    pts.push([P.sx(t), P.sy(y)]);
  });
  pts.push([P.sx(T), P.sy(y)]);
  return pts;
}

/** Barras de un histograma: `frec[i]` en [x0 + i·dx, x0 + (i+1)·dx). */
function barras(P, x0, dx, frec, clase = 'fg-barra-a', hueco = 0.12) {
  let s = '';
  frec.forEach((f, i) => {
    if (!(f > 0)) return;
    const a = P.sx(x0 + (i + hueco / 2) * dx), b = P.sx(x0 + (i + 1 - hueco / 2) * dx);
    s += rect(a, P.sy(f), b - a, P.sy(0) - P.sy(f), clase);
  });
  return s;
}

/* ============================================================ cinta (tick 0) */

const T_CINTA = 6;

function sesionCinta(lambda, semilla) {
  return memo(`cinta|${lambda.toFixed(3)}|${semilla}`, () => llegadas(azar(sem(semilla)), lambda, T_CINTA));
}

export const cinta = {
  alt: 'La trayectoria de un proceso de Poisson sobre la cinta de operaciones: esperas exponenciales entre marcas y saltos de tamaño uno.',
  proporcion: w => (w < 520 ? 1.05 : 0.6),
  altoMin: 340, altoMax: 500,
  inicial: () => ({ lambda: 2, t: 3.2, semilla: 1 }),
  controles: [
    { id: 'lambda', tipo: 'rango', etq: 'λ', min: 0.5, max: 4, fmt: v => fmt(v, 1) + ' /s' },
    { id: 't', tipo: 'rango', etq: 'Cursor t', min: 0, max: T_CINTA, fmt: v => fmt(v, 2) + ' s' },
    { id: 'otra', tipo: 'botones', etq: 'Sesión', opciones: [['otra', 'Otra sesión']],
      alElegir: e => { e.semilla = (e.semilla % 997) + 1; e.t = 0; }, reproducir: () => true }
  ],
  reproducir: { control: 't', desde: 0, hasta: T_CINTA, seg: 7 },
  autoplay: true,

  dibujar(e, ctx) {
    const { w, h } = ctx;
    const W = sesionCinta(e.lambda, e.semilla);
    const t = clamp(e.t, 0, T_CINTA);
    const Nt = W.filter(x => x <= t).length;
    const yMax = Math.max(4, W.length + 1);
    const hArr = Math.round(h * 0.62);
    const c1 = { x: 40, y: 18, w: w - 56, h: hArr - 40 };
    const P = plano(ctx, c1, [0, T_CINTA], [0, yMax], 'ci');
    let s = `<defs>${P.defs()}</defs>` + P.ejes({ xt: [0, 1, 2, 3, 4, 5, 6], yt: Math.max(2, Math.round(c1.h / 40)), lx: 't (s)', ly: 'N_{t}' });
    const todo = escalones(P, W, T_CINTA);
    s += P.abrir() + linea(todo, 'fg-c1 fg-tenue');
    s += linea(escalones(P, W.filter(x => x <= t), t), 'fg-c2') + P.cerrar();
    W.forEach((x, i) => { if (x <= t) s += circ(P.sx(x), P.sy(i + 1), 3.2, 'fg-pv'); });
    s += seg(P.sx(t), c1.y, P.sx(t), c1.y + c1.h, 'fg-gl');
    s += texto(Math.min(P.sx(t) + 6, c1.x + c1.w - 70), c1.y + 14, `N_{t} = ${Nt}`, 'fg-tv');

    /* La cinta: marcas en los W_n y las esperas T_i entre ellas. */
    const yC = hArr + 30, x0 = P.sx(0), x1 = P.sx(T_CINTA);
    s += texto(14, yC - 18, 'La cinta: cada marca es una operación', 'fg-tk');
    s += seg(x0, yC, x1, yC, 'fg-eje');
    let prev = 0;
    W.forEach((x, i) => {
      const px = P.sx(x), pasada = x <= t;
      s += seg(px, yC - 9, px, yC + 9, pasada ? 'fg-c2' : 'fg-c1 fg-tenue');
      if (i < 5 && px - P.sx(prev) > 22) s += texto((P.sx(prev) + px) / 2, yC + 24, `T_{${i + 1}}`, 'fg-tk', 'middle');
      if (i < 4) s += texto(px, yC - 13, `W_{${i + 1}}`, pasada ? 'fg-tv' : 'fg-tk', 'middle');
      prev = x;
    });
    s += seg(P.sx(t), yC - 14, P.sx(t), yC + 14, 'fg-gl');
    const Wn = Nt > 0 ? W[Nt - 1] : NaN;
    const sig = W.find(x => x > t);
    return {
      svg: s,
      lecturas: [
        ['N_{t} (van)', String(Nt), 'v'],
        ['E(N_{t}) = λt', num(e.lambda * t)],
        [`W_{${Math.max(1, Nt)}} ≤ t`, Nt > 0 ? `${num(Wn)} ≤ ${num(t)} ✓` : 'aún no hay'],
        ['Próxima en', sig !== undefined ? `${num(sig - t)} s` : 'después de 6 s']
      ]
    };
  }
};

/* ============================================================ conteos (tick 1) */

const VENTANAS = 500;

function cuentasVentanas(lambda, t, semilla) {
  return memo(`conteos|${lambda.toFixed(3)}|${t.toFixed(3)}|${semilla}`, () => {
    const rng = azar(sem(semilla, 3));
    const o = new Array(VENTANAS);
    for (let k = 0; k < VENTANAS; k++) o[k] = llegadas(rng, lambda, t, 400).length;
    return o;
  });
}

export const conteos = {
  alt: 'Histograma del número de eventos en 500 ventanas de largo t, contra la distribución Poisson de media λt.',
  proporcion: w => (w < 520 ? 0.95 : 0.56),
  altoMin: 320, altoMax: 470,
  inicial: () => ({ lambda: 2, t: 1.5, semilla: 1 }),
  controles: [
    { id: 'lambda', tipo: 'rango', etq: 'λ', min: 0.5, max: 5, fmt: v => fmt(v, 1) },
    { id: 't', tipo: 'rango', etq: 'Ventana t', min: 0.25, max: 4, fmt: v => fmt(v, 2) },
    { id: 'sim', tipo: 'botones', etq: 'Simular', opciones: [['otra', 'Otras 500 ventanas']],
      alElegir: e => { e.semilla = (e.semilla % 997) + 1; } }
  ],

  dibujar(e, ctx) {
    const { w, h } = ctx;
    const m = e.lambda * e.t;
    const cs = cuentasVentanas(e.lambda, e.t, e.semilla);
    const nMax = Math.max(6, Math.ceil(m + 4 * Math.sqrt(m) + 1));
    const frec = new Array(nMax + 1).fill(0);
    cs.forEach(c => { if (c <= nMax) frec[c]++; });
    frec.forEach((f, i) => { frec[i] = f / cs.length; });
    let pMax = 0;
    for (let k = 0; k <= nMax; k++) pMax = Math.max(pMax, pmf(k, m), frec[k]);
    const caja = { x: 46, y: 20, w: w - 62, h: h - 64 };
    const P = plano(ctx, caja, [-0.5, nMax + 0.5], [0, pMax * 1.15], 'co');
    const paso = nMax > 16 ? Math.ceil(nMax / 10) : 1;
    const xt = []; for (let k = 0; k <= nMax; k += paso) xt.push(k);
    let s = `<defs>${P.defs()}</defs>` + P.ejes({ xt, yt: 4, lx: 'n = número de eventos en la ventana', fy: v => fmt(v, 2) });
    s += barras(P, -0.5, 1, frec, 'fg-barra-a', 0.2);
    for (let k = 0; k <= nMax; k++) s += circ(P.sx(k), P.sy(pmf(k, m)), 3.4, 'fg-pv');
    s += seg(P.sx(m), caja.y, P.sx(m), caja.y + caja.h, 'fg-gv');
    s += texto(Math.min(P.sx(m) + 6, caja.x + caja.w - 90), caja.y + 12, `λt = ${num(m)}`, 'fg-tv');
    s += texto(caja.x + caja.w, caja.y + 28, 'barras: 500 ventanas · puntos: Poisson(λt)', 'fg-tk', 'end');
    return {
      svg: s,
      lecturas: [
        ['Media empírica', num(media(cs)), 'a'],
        ['Varianza empírica', num(varianza(cs)), 'a'],
        ['λt (las dos)', num(m), 'v'],
        ['P(N = 0): datos vs e^{−λt}', `${num(frec[0], 3)} vs ${num(Math.exp(-m), 3)}`]
      ]
    };
  }
};

/* ============================================================ inspección (tick 2) */

const L_BLOQUES = 1 / 10, T_LARGO = 8000, VENTANA_INS = 120;

function cintaBloques(semilla) {
  return memo(`bloques|${semilla}`, () => llegadas(azar(sem(semilla, 5)), L_BLOQUES, T_LARGO));
}
function inspecciones(semilla, cuantas) {
  return memo(`insp|${semilla}|${cuantas}`, () => {
    const B = cintaBloques(semilla);
    const rng = azar(sem(semilla, 9));
    const o = [];
    for (let k = 0; k < cuantas; k++) {
      const u = 200 + rng() * (B[B.length - 1] - 400);
      let i = 0, j = B.length - 1;
      while (j - i > 1) { const mid = (i + j) >> 1; if (B[mid] <= u) i = mid; else j = mid; }
      o.push({ u, a: B[i], b: B[i + 1] });
    }
    return o;
  });
}

export const inspeccion = {
  alt: 'Bloques de Bitcoin cada 10 minutos en promedio y transacciones enviadas en instantes al azar: el intervalo que contiene a cada una dura en promedio el doble.',
  proporcion: w => (w < 520 ? 0.9 : 0.48),
  altoMin: 300, altoMax: 420,
  inicial: () => ({ semilla: 1, cuantas: 40 }),
  controles: [
    { id: 'lanzar', tipo: 'botones', etq: 'Transacciones', opciones: [['1', 'Una más'], ['100', '100 más']],
      alElegir: (e, o) => { e.cuantas = Math.min(2000, e.cuantas + Number(o)); } },
    { id: 'nueva', tipo: 'botones', etq: 'Cinta', opciones: [['nueva', 'Otra cinta']],
      alElegir: e => { e.semilla = (e.semilla % 997) + 1; e.cuantas = 40; } }
  ],

  dibujar(e, ctx) {
    const { w, h } = ctx;
    const B = cintaBloques(e.semilla);
    const I = inspecciones(e.semilla, Math.max(1, e.cuantas));
    const ult = I[I.length - 1];
    const c0 = ult.u - VENTANA_INS / 2;
    const caja = { x: 20, y: 34, w: w - 40, h: 60 };
    const P = plano(ctx, caja, [c0, c0 + VENTANA_INS], [0, 1], 'in');
    const yC = caja.y + 34;
    let s = `<defs>${P.defs()}</defs>`;
    s += texto(caja.x, 16, 'Bloques (λ = 1/10 por minuto) · ventana de 2 horas alrededor de la última transacción', 'fg-tk');
    s += P.abrir() + rect(P.sx(ult.a), yC - 16, P.sx(ult.b) - P.sx(ult.a), 32, 'fg-a3');
    s += seg(caja.x, yC, caja.x + caja.w, yC, 'fg-eje');
    B.forEach(x => { if (x >= c0 - 30 && x <= c0 + VENTANA_INS + 30) s += seg(P.sx(x), yC - 12, P.sx(x), yC + 12, 'fg-c1'); });
    I.slice(-30).forEach(q => {
      if (q.u < c0 || q.u > c0 + VENTANA_INS) return;
      const ultima = q === ult;
      s += seg(P.sx(q.u), yC - 30, P.sx(q.u), yC - 4, ultima ? 'fg-c6' : 'fg-c4 fg-tenue');
    });
    s += P.cerrar();
    s += texto(clamp(P.sx(ult.u), caja.x + 50, caja.x + caja.w - 50), yC + 32, `te tocó un intervalo de ${num(ult.b - ult.a, 1)} min`, 'fg-tv', 'middle');

    /* Abajo: los promedios. */
    const todos = []; for (let i = 1; i < B.length; i++) todos.push(B[i] - B[i - 1]);
    const largo = I.map(q => q.b - q.a), espera = I.map(q => q.b - q.u), desde = I.map(q => q.u - q.a);
    const filas = [
      ['Un intervalo cualquiera', media(todos), 10, 'fg-barra-c'],
      ['El que contiene tu transacción', media(largo), 20, 'fg-barra-v'],
      ['Espera hasta el próximo bloque', media(espera), 10, 'fg-barra-a'],
      ['Tiempo desde el bloque anterior', media(desde), 10, 'fg-barra-a']
    ];
    const y0 = yC + 58, alto = Math.max(22, Math.min(46, (h - y0 - 12) / 4));
    const bx = Math.min(250, w * 0.42), bw = w - bx - 70;
    const escala = v => bw * Math.min(1, v / 26);
    filas.forEach(([nom, v, teo, cl], k) => {
      const y = y0 + k * alto;
      s += texto(bx - 8, y + alto * 0.62, nom, 'fg-t', 'end');
      s += rect(bx, y + 4, bw, alto - 10, 'fg-barra-tenue') + rect(bx, y + 4, escala(v), alto - 10, cl);
      s += seg(bx + escala(teo), y, bx + escala(teo), y + alto - 2, 'fg-pi');
      s += texto(bx + bw + 6, y + alto * 0.62, `${num(v, 1)}`, 'fg-tk');
    });
    return {
      svg: s,
      lecturas: [
        ['Transacciones lanzadas', String(I.length)],
        ['Intervalo típico (1/λ)', `${num(media(todos), 1)} min`, 'c1'],
        ['Intervalo que te contiene (→ 2/λ)', `${num(media(largo), 1)} min`, 'v'],
        ['Espera media (→ 1/λ)', `${num(media(espera), 1)} min`, 'l']
      ]
    };
  }
};

/* ============================================================ superposición (tick 3) */

const T_SUP = 4, REPS_SUP = 300;

function flujos(modo, l1, l2, semilla) {
  return memo(`sup|${modo}|${l1.toFixed(2)}|${l2.toFixed(2)}|${semilla}`, () => {
    const rng = azar(sem(semilla, 11));
    const una = () => {
      if (modo === 'juntar') {
        const a = llegadas(rng, l1, T_SUP), b = llegadas(rng, l2, T_SUP);
        const todos = a.map(t => [t, 0]).concat(b.map(t => [t, 1])).sort((x, y) => x[0] - y[0]);
        return todos;
      }
      const p = l1 / (l1 + l2);
      return llegadas(rng, l1 + l2, T_SUP).map(t => [t, rng() < p ? 0 : 1]);
    };
    const muestra = una();
    const n1 = [], n2 = [];
    for (let k = 0; k < REPS_SUP; k++) {
      const r = una();
      n1.push(r.filter(x => x[1] === 0).length);
      n2.push(r.filter(x => x[1] === 1).length);
    }
    const m1 = media(n1), m2 = media(n2);
    let cov = 0; for (let k = 0; k < REPS_SUP; k++) cov += (n1[k] - m1) * (n2[k] - m2);
    cov /= REPS_SUP - 1;
    const corr = cov / Math.sqrt(varianza(n1) * varianza(n2));
    return { muestra, m1, m2, corr };
  });
}

export const superposicion = {
  alt: 'Dos flujos de Poisson independientes y su superposición; o un flujo separado al azar en compras y ventas. Las dos construcciones dan lo mismo.',
  proporcion: w => (w < 520 ? 0.9 : 0.5),
  altoMin: 300, altoMax: 430,
  inicial: () => ({ modo: 'juntar', l1: 3, l2: 5, semilla: 1 }),
  controles: [
    { id: 'modo', tipo: 'opciones', etq: 'Construcción', opciones: [['juntar', 'Juntar dos bolsas'], ['separar', 'Separar compras y ventas']] },
    { id: 'l1', tipo: 'rango', etq: 'λ_{1}', min: 0.5, max: 6, fmt: v => fmt(v, 1) },
    { id: 'l2', tipo: 'rango', etq: 'λ_{2}', min: 0.5, max: 6, fmt: v => fmt(v, 1) },
    { id: 'otra', tipo: 'botones', etq: 'Simular', opciones: [['otra', 'Otra muestra']], alElegir: e => { e.semilla = (e.semilla % 997) + 1; } }
  ],

  dibujar(e, ctx) {
    const { w, h } = ctx;
    const F = flujos(e.modo, e.l1, e.l2, e.semilla);
    const juntar = e.modo === 'juntar';
    const caja = { x: 116, y: 18, w: w - 132, h: h - 58 };
    const P = plano(ctx, caja, [0, T_SUP], [0, 3], 'su');
    let s = `<defs>${P.defs()}</defs>` + P.ejes({ xt: [0, 1, 2, 3, 4], yt: [], rejilla: false, lx: 't (s)' });
    const carriles = juntar
      ? [['NYSE', 0, 2.5], ['Nasdaq', 1, 1.5], ['Consolidado', -1, 0.5]]
      : [['Todas', -1, 2.5], ['Compras', 0, 1.5], ['Ventas', 1, 0.5]];
    carriles.forEach(([nom, tipo, yv]) => {
      const y = P.sy(yv);
      s += texto(caja.x - 10, y + 4, nom, tipo === -1 ? 'fg-tb' : `fg-tb fg-te${tipo === 0 ? 0 : 3}`, 'end');
      s += seg(caja.x, y, caja.x + caja.w, y, 'fg-rej');
      F.muestra.forEach(([t, k]) => {
        if (tipo !== -1 && k !== tipo) return;
        const cl = tipo === -1 ? (juntar ? `fg-e${k === 0 ? 0 : 3}` : 'fg-c1') : `fg-e${k === 0 ? 0 : 3}`;
        s += seg(P.sx(t), y - 10, P.sx(t), y + 10, cl + ' fg-grueso');
      });
    });
    const flecha = juntar ? 'las dos de arriba se juntan abajo' : 'la de arriba se separa en las dos de abajo';
    s += texto(caja.x + caja.w, h - 6, flecha, 'fg-tk', 'end');
    const n1 = F.muestra.filter(x => x[1] === 0).length, nT = F.muestra.length;
    const p = e.l1 / (e.l1 + e.l2);
    return {
      svg: s,
      lecturas: [
        ['Tasa del total', `λ_{1} + λ_{2} = ${num(e.l1 + e.l2, 1)}`, 'c1'],
        ['Fracción del tipo 1 en la muestra', `${nT ? num(n1 / nT) : '—'} (p = ${num(p)})`, 'v'],
        [`Medias en ${REPS_SUP} repeticiones`, `${num(F.m1, 1)} y ${num(F.m2, 1)} (teo. ${num(e.l1 * T_SUP, 1)} y ${num(e.l2 * T_SUP, 1)})`],
        ['Correlación entre los dos conteos', `${num(F.corr)} (≈ 0: independientes)`, 'l']
      ]
    };
  }
};

/* ============================================================ uniformes (tick 4) */

const T_SES = 6.5, ACEPTAR = 400, INTENTOS = 40000;

function sesionesCon(n, lambda, semilla) {
  return memo(`unif|${n}|${lambda.toFixed(3)}|${semilla}`, () => {
    const rng = azar(sem(semilla, 17));
    const acept = [];
    let intentos = 0;
    while (acept.length < ACEPTAR && intentos < INTENTOS) {
      intentos++;
      const W = llegadas(rng, lambda, T_SES, n + 1);
      /* llegadas() se corta en n + 1: si devolvió n, la (n+1)-ésima cayó después de T. */
      if (W.length === n) acept.push(W);
    }
    return { acept, intentos };
  });
}

function densidadWk(s, k, n, T) {
  if (s <= 0 || s >= T) return 0;
  const lc = lnFact(n) - lnFact(k - 1) - lnFact(n - k);
  return Math.exp(lc + (k - 1) * Math.log(s) + (n - k) * Math.log(T - s) - n * Math.log(T));
}

export const uniformes = {
  alt: 'Sesiones simuladas de un proceso de Poisson que tuvieron exactamente n operaciones: sus horas se reparten como uniformes ordenadas, y la k-ésima sigue una beta reescalada.',
  proporcion: w => (w < 520 ? 1.15 : 0.66),
  altoMin: 380, altoMax: 540,
  inicial: () => ({ n: 4, k: 1, lambda: 0.6, semilla: 1 }),
  controles: [
    { id: 'n', tipo: 'entero', etq: 'Exactamente n', min: 1, max: 6, fmt: v => String(Math.round(v)) },
    { id: 'k', tipo: 'entero', etq: 'La k-ésima', min: 1, max: e => Math.round(e.n), fmt: v => String(Math.round(v)) },
    { id: 'lambda', tipo: 'rango', etq: 'λ', min: 0.3, max: 1.5, fmt: v => fmt(v, 2) + ' /h' },
    { id: 'otra', tipo: 'botones', etq: 'Simular', opciones: [['otra', 'Otras sesiones']], alElegir: e => { e.semilla = (e.semilla % 997) + 1; } }
  ],
  alCambiar(e, id) { if (id === 'n') e.k = clamp(Math.round(e.k), 1, Math.round(e.n)); },

  dibujar(e, ctx) {
    const { w, h } = ctx;
    const n = clamp(Math.round(e.n), 1, 6), k = clamp(Math.round(e.k), 1, n);
    const { acept, intentos } = sesionesCon(n, e.lambda, e.semilla);
    const filas = Math.min(10, acept.length);
    const altoArr = Math.round(h * 0.42);
    const c1 = { x: 54, y: 20, w: w - 70, h: altoArr - 34 };
    const P = plano(ctx, c1, [0, T_SES], [0, Math.max(1, filas)], 'u1');
    let s = `<defs>${P.defs()}`;
    const c2 = { x: 54, y: altoArr + 26, w: w - 70, h: h - altoArr - 66 };
    const NB = 13, dx = T_SES / NB;
    const frec = new Array(NB).fill(0);
    acept.forEach(W => { const b = Math.min(NB - 1, Math.floor(W[k - 1] / dx)); frec[b]++; });
    const dens = frec.map(f => (acept.length ? f / acept.length / dx : 0));
    let dMax = 0; for (let i = 0; i <= 80; i++) dMax = Math.max(dMax, densidadWk(T_SES * i / 80, k, n, T_SES));
    dens.forEach(d => { dMax = Math.max(dMax, d); });
    const Q = plano(ctx, c2, [0, T_SES], [0, dMax * 1.15], 'u2');
    s += `${Q.defs()}</defs>`;
    const horas = ['9:30', '11:00', '12:30', '14:00', '15:30'];
    s += texto(c1.x, 13, `${filas} de ${acept.length} sesiones con exactamente ${n} (de ${intentos} simuladas)`, 'fg-tk');
    for (let r = 0; r < filas; r++) {
      const y = P.sy(filas - r - 0.5);
      s += seg(c1.x, y, c1.x + c1.w, y, 'fg-rej');
      acept[r].forEach((x, i) => { s += circ(P.sx(x), y, i === k - 1 ? 4.5 : 3, i === k - 1 ? 'fg-pv' : 'fg-lleno'); });
    }
    s += Q.ejes({ xt: [0, 1.5, 3, 4.5, 6], yt: 3, lx: `hora de la ${k}.ª (h desde la apertura)`, fx: v => horas[Math.round(v / 1.5)] || '', fy: v => fmt(v, 2) });
    s += barras(Q, 0, dx, dens, 'fg-barra-a', 0.1);
    const pts = [];
    for (let i = 0; i <= 120; i++) { const x = T_SES * i / 120; pts.push([Q.sx(x), Q.sy(densidadWk(x, k, n, T_SES))]); }
    s += Q.abrir() + linea(pts, 'fg-c2') + Q.cerrar();
    const mt = k * T_SES / (n + 1);
    s += seg(Q.sx(mt), c2.y, Q.sx(mt), c2.y + c2.h, 'fg-gv');
    const emp = media(acept.map(W => W[k - 1]));
    return {
      svg: s,
      lecturas: [
        ['Sesiones aceptadas', `${acept.length} de ${intentos}`],
        [`E(W_{${k}} | N = ${n}): simulado`, `${num(emp)} h`, 'a'],
        [`k·T/(n+1)`, `${num(mt)} h`, 'v'],
        ['λ', `${num(e.lambda)} por hora (no aparece en la fórmula)`]
      ]
    };
  }
};

/* ============================================================ zoom-h (tick 5) */

export const zoomH = {
  alt: 'Probabilidades de cero, uno y dos o más eventos en un intervalo de largo h, y sus cocientes por h cuando h tiende a cero.',
  proporcion: w => (w < 560 ? 1.15 : 0.5),
  altoMin: 320, altoMax: 470,
  inicial: () => ({ lambda: 3, h: 0.2 }),
  controles: [
    { id: 'lambda', tipo: 'rango', etq: 'λ', min: 0.5, max: 6, fmt: v => fmt(v, 1) },
    { id: 'h', tipo: 'rango', etq: 'h', min: 0.001, max: 1, curva: 'log', fmt: v => (v < 0.01 ? fmt(v, 4) : fmt(v, 3)) }
  ],
  reproducir: { control: 'h', desde: 1, hasta: 0.002, seg: 6 },

  dibujar(e, ctx) {
    const L = e.lambda, hh = clamp(e.h, 0.001, 1);
    const p0 = Math.exp(-L * hh), p1 = L * hh * p0, p2 = Math.max(0, 1 - p0 - p1);
    const { izq, der } = dosPaneles(ctx, 0.46);
    const A = plano(ctx, izq, [0, 3], [0, 1.05], 'zA');
    let s = `<defs>${A.defs()}`;
    const B = plano(ctx, der, [-3, 0], [-4, Math.log10(8)], 'zB');
    s += `${B.defs()}</defs>`;
    s += A.ejes({ xt: [], yt: [0, 0.5, 1], fy: v => fmt(v, 1) });
    const nombres = ['ninguno', 'uno', 'dos o más'], vals = [p0, p1, p2], aprox = [1 - L * hh, L * hh, 0], cls = ['fg-barra-c', 'fg-barra-v', 'fg-barra-x'];
    vals.forEach((v, i) => {
      const a = A.sx(i + 0.18), b = A.sx(i + 0.82);
      s += rect(a, A.sy(v), b - a, A.sy(0) - A.sy(v), cls[i]);
      const ap = clamp(aprox[i], -0.05, 1.05);
      if (i < 2) s += seg(a - 4, A.sy(ap), b + 4, A.sy(ap), 'fg-pi');
      s += texto((a + b) / 2, izq.y + izq.h + 16, nombres[i], 'fg-tk', 'middle');
      s += texto((a + b) / 2, A.sy(v) - 6, num(v, 3), 'fg-tk', 'middle');
    });
    s += texto(izq.x + 4, izq.y + 10, 'rayas: 1 − λh y λh', 'fg-tk');
    /* Derecha: log10 de P(1)/h y P(≥2)/h contra log10 h. */
    s += B.ejes({ xt: [-3, -2, -1, 0], yt: [-4, -3, -2, -1, 0], fx: v => `10${v === 0 ? '⁰' : v === -1 ? '⁻¹' : v === -2 ? '⁻²' : '⁻³'}`, fy: v => `10${['⁻⁴', '⁻³', '⁻²', '⁻¹', '⁰'][v + 4]}`, lx: 'h' });
    const r1 = [], r2 = [];
    for (let i = 0; i <= 120; i++) {
      const lh = -3 + 3 * i / 120, x = Math.pow(10, lh);
      const q0 = Math.exp(-L * x), q1 = L * x * q0, q2 = Math.max(1e-12, 1 - q0 - q1);
      r1.push([B.sx(lh), B.sy(Math.log10(q1 / x))]);
      r2.push([B.sx(lh), B.sy(Math.max(-4.2, Math.log10(q2 / x)))]);
    }
    s += B.abrir() + seg(B.sx(-3), B.sy(Math.log10(L)), B.sx(0), B.sy(Math.log10(L)), 'fg-gv');
    s += linea(r1, 'fg-c2') + linea(r2, 'fg-c5') + B.cerrar();
    const lh = Math.log10(hh);
    s += seg(B.sx(lh), der.y, B.sx(lh), der.y + der.h, 'fg-gl');
    s += texto(der.x + der.w - 4, B.sy(Math.log10(L)) - 6, 'P(uno)/h → λ', 'fg-tv', 'end');
    s += texto(der.x + 6, der.y + der.h - 8, 'P(dos o más)/h → 0', 'fg-tx');
    return {
      svg: s,
      lecturas: [
        ['P(uno en h) exacta', num(p1, 4), 'v'],
        ['λh', num(L * hh, 4)],
        ['P(uno)/h', num(p1 / hh, 3), 'v'],
        ['P(dos o más)/h', num(p2 / hh, 4), 'x']
      ]
    };
  }
};

/* ============================================================ intradía (tick 6) */

const T_DIA = 390;
export const FORMAS = {
  u: { nombre: 'U (apertura y cierre)', l: t => 0.5 + 1.5 * Math.pow((t - 195) / 195, 2), max: 2 },
  plana: { nombre: 'Plana', l: () => 1, max: 1 },
  noticia: { nombre: 'Noticia a las 14:00', l: t => 0.7 + 3.5 * Math.exp(-Math.pow((t - 270) / 12, 2)), max: 4.2 }
};
function LambdaDe(f, t) {
  const N = 300, h = t / N; let s = 0;
  for (let i = 0; i < N; i++) s += f.l((i + 0.5) * h);
  return s * h;
}
function sesionDia(forma, semilla) {
  return memo(`dia|${forma}|${semilla}`, () => {
    const f = FORMAS[forma], rng = azar(sem(semilla, 23));
    /* Adelgazamiento: candidatos a la tasa máxima, cada uno aceptado con λ(t)/λmax. */
    return llegadas(rng, f.max, T_DIA, 4000).filter(t => rng() < f.l(t) / f.max);
  });
}

export const intradia = {
  alt: 'La intensidad de operaciones durante la sesión, una sesión simulada por adelgazamiento y la misma sesión en el reloj de negociación, donde queda homogénea.',
  proporcion: w => (w < 520 ? 1.1 : 0.6),
  altoMin: 380, altoMax: 520,
  inicial: () => ({ forma: 'u', semilla: 1 }),
  controles: [
    { id: 'forma', tipo: 'opciones', etq: 'Intensidad', opciones: [['u', 'U'], ['plana', 'Plana'], ['noticia', 'Noticia']] },
    { id: 'otra', tipo: 'botones', etq: 'Sesión', opciones: [['otra', 'Otra sesión']], alElegir: e => { e.semilla = (e.semilla % 997) + 1; } }
  ],

  dibujar(e, ctx) {
    const { w, h } = ctx;
    const f = FORMAS[e.forma] || FORMAS.u;
    const ev = sesionDia(e.forma, e.semilla);
    const Ltot = LambdaDe(f, T_DIA);
    const hA = Math.round((h - 60) * 0.42);
    const c1 = { x: 44, y: 16, w: w - 60, h: hA };
    const P = plano(ctx, c1, [0, T_DIA], [0, f.max * 1.1], 'd1');
    let s = `<defs>${P.defs()}</defs>`;
    const horas = { 0: '9:30', 90: '11:00', 195: '12:45', 300: '14:30', 390: '16:00' };
    s += P.ejes({ xt: [0, 90, 195, 300, 390], yt: 3, fx: v => horas[v] || '', ly: 'λ(t) por min', fy: v => fmt(v, 1) });
    const pts = [];
    for (let i = 0; i <= 160; i++) { const t = T_DIA * i / 160; pts.push([P.sx(t), P.sy(f.l(t))]); }
    s += P.abrir() + bajoCurva(pts, P.sy(0), 'fg-a1') + linea(pts, 'fg-c2') + P.cerrar();
    /* Las dos cintas. */
    const y1 = c1.y + c1.h + 58, y2 = y1 + Math.max(50, (h - y1) * 0.5);
    s += texto(c1.x, y1 - 16, `Calendario: ${ev.length} operaciones (se esperaban ${num(Ltot, 0)})`, 'fg-tk');
    s += seg(c1.x, y1, c1.x + c1.w, y1, 'fg-eje');
    ev.forEach(t => { s += seg(P.sx(t), y1 - 8, P.sx(t), y1 + 8, 'fg-c1 fg-tenue'); });
    s += texto(c1.x, y2 - 16, 'Reloj de negociación τ = Λ(t): un Poisson homogéneo de tasa 1', 'fg-tk');
    s += seg(c1.x, y2, c1.x + c1.w, y2, 'fg-eje');
    /* Λ(t) acumulada en una malla para transformar cada evento. */
    const M = 400, acum = [0];
    for (let i = 1; i <= M; i++) { const a = T_DIA * (i - 1) / M, b = T_DIA * i / M; acum.push(acum[i - 1] + (f.l(a) + f.l(b)) / 2 * (b - a)); }
    const tau = t => { const x = t / T_DIA * M, i = Math.min(M - 1, Math.floor(x)); return acum[i] + (acum[i + 1] - acum[i]) * (x - i); };
    const taus = ev.map(tau);
    taus.forEach(u => { const px = c1.x + c1.w * u / acum[M]; s += seg(px, y2 - 8, px, y2 + 8, 'fg-c3 fg-tenue'); });
    const gaps = []; for (let i = 1; i < taus.length; i++) gaps.push(taus[i] - taus[i - 1]);
    const cv = Math.sqrt(varianza(gaps)) / media(gaps);
    const n30 = ev.filter(t => t <= 30).length, nMed = ev.filter(t => t >= 180 && t <= 210).length;
    return {
      svg: s,
      lecturas: [
        ['Primera media hora', `${n30} (Λ(30) = ${num(tau(30), 1)})`, 'v'],
        ['12:30 a 13:00', `${nMed} (${num(tau(210) - tau(180), 1)} esperadas)`, 'v'],
        ['Total del día', `${ev.length} (Λ(390) = ${num(acum[M], 0)})`],
        ['CV de las esperas en τ (Poisson: 1)', num(cv), 'l']
      ]
    };
  }
};

/* ============================================================ compuesto (tick 7) */

const T_COMP = 1, REPS_COMP = 400;
export const SEVERIDADES = {
  cte: { nombre: 'Constante 1', EY: 1, EY2: 1, sortear: () => 1 },
  expo: { nombre: 'Exponencial de media 1', EY: 1, EY2: 2, sortear: rng => expo(rng, 1) },
  pesada: {
    nombre: 'Lognormal (cola pesada)', EY: 1, EY2: Math.exp(1.44),
    /* log Y ~ N(−0,72; 1,2²): media 1, E(Y²) = e^{1,44}. Box–Muller. */
    sortear: rng => Math.exp(-0.72 + 1.2 * Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng()))
  }
};

function simCompuesto(sev, lambda, semilla) {
  return memo(`comp|${sev}|${lambda.toFixed(2)}|${semilla}`, () => {
    const S = SEVERIDADES[sev], rng = azar(sem(semilla, 29));
    const tray = [];
    for (let k = 0; k < 5; k++) { const W = llegadas(rng, lambda, T_COMP); tray.push({ W, Y: W.map(() => S.sortear(rng)) }); }
    const finales = [];
    for (let k = 0; k < REPS_COMP; k++) { const n = contar(rng, lambda * T_COMP); let x = 0; for (let i = 0; i < n; i++) x += S.sortear(rng); finales.push(x); }
    return { tray, finales };
  });
}

export const compuesto = {
  alt: 'Trayectorias de un proceso de Poisson compuesto (el monto acumulado), su banda media más o menos dos desviaciones y el histograma del monto al final del año.',
  proporcion: w => (w < 520 ? 1.15 : 0.62),
  altoMin: 380, altoMax: 530,
  inicial: () => ({ sev: 'expo', lambda: 4, semilla: 1 }),
  controles: [
    { id: 'sev', tipo: 'opciones', etq: 'Severidad Y', opciones: [['cte', 'Constante'], ['expo', 'Exponencial'], ['pesada', 'Cola pesada']] },
    { id: 'lambda', tipo: 'rango', etq: 'λ', min: 1, max: 10, fmt: v => fmt(v, 1) + ' /año' },
    { id: 'otra', tipo: 'botones', etq: 'Simular', opciones: [['otra', 'Otros 400 años']], alElegir: e => { e.semilla = (e.semilla % 997) + 1; } }
  ],

  dibujar(e, ctx) {
    const { w, h } = ctx;
    const S = SEVERIDADES[e.sev] || SEVERIDADES.expo;
    const { tray, finales } = simCompuesto(e.sev in SEVERIDADES ? e.sev : 'expo', e.lambda, e.semilla);
    const mT = e.lambda * T_COMP * S.EY, sdT = Math.sqrt(e.lambda * T_COMP * S.EY2);
    const yMax = Math.max(mT + 2.6 * sdT, ...tray.map(r => r.Y.reduce((a, b) => a + b, 0))) * 1.05 + 0.5;
    const { izq, der } = dosPaneles(ctx, 0.56);
    const P = plano(ctx, izq, [0, T_COMP], [0, yMax], 'cp1');
    let s = `<defs>${P.defs()}`;
    const xMax = Math.max(mT + 3.2 * sdT, 1);
    const NB = 16, dx = xMax / NB;
    const frec = new Array(NB).fill(0);
    let ceros = 0;
    finales.forEach(x => { if (x === 0) ceros++; else frec[Math.min(NB - 1, Math.floor(x / dx))]++; });
    const fr = frec.map(f => f / finales.length);
    const Q = plano(ctx, der, [0, xMax], [0, Math.max(...fr, ceros / finales.length, 0.05) * 1.15], 'cp2');
    s += `${Q.defs()}</defs>`;
    s += P.ejes({ xt: [0, 0.25, 0.5, 0.75, 1], yt: 4, lx: 't (años)', ly: 'X_{t} acumulado', fx: v => fmt(v, 2) });
    /* La banda E ± 2σ. */
    const sup = [], inf = [];
    for (let i = 0; i <= 60; i++) { const t = T_COMP * i / 60, m = e.lambda * t * S.EY, sd = Math.sqrt(e.lambda * t * S.EY2); sup.push([P.sx(t), P.sy(m + 2 * sd)]); inf.push([P.sx(t), P.sy(Math.max(0, m - 2 * sd))]); }
    s += P.abrir() + `<path class="fg-a2" d="M${sup.map(p => p.join(' ')).join('L')}L${inf.reverse().map(p => p.join(' ')).join('L')}Z"/>`;
    s += seg(P.sx(0), P.sy(0), P.sx(T_COMP), P.sy(mT), 'fg-gv');
    tray.forEach((r, k) => { s += linea(escalones(P, r.W, T_COMP, r.Y), k === 0 ? 'fg-c3' : 'fg-c1 fg-tenue'); });
    s += P.cerrar();
    s += Q.ejes({ xt: 4, yt: 3, lx: 'X al final del año', fy: v => fmt(v, 2), fx: v => fmt(v, 1) });
    s += barras(Q, 0, dx, fr, 'fg-barra-a', 0.08);
    if (ceros) s += rect(Q.sx(0) - 3, Q.sy(ceros / finales.length), 6, Q.sy(0) - Q.sy(ceros / finales.length), 'fg-barra-x');
    s += seg(Q.sx(mT), der.y, Q.sx(mT), der.y + der.h, 'fg-gv');
    return {
      svg: s,
      lecturas: [
        ['Media: datos vs λtE(Y)', `${num(media(finales))} vs ${num(mT)}`, 'v'],
        ['Varianza: datos vs λtE(Y^{2})', `${num(varianza(finales))} vs ${num(e.lambda * T_COMP * S.EY2)}`, 'a'],
        ['P(X = 0): datos vs e^{−λt}', `${num(ceros / finales.length, 3)} vs ${num(Math.exp(-e.lambda * T_COMP), 3)}`, 'x'],
        ['Severidad', S.nombre]
      ]
    };
  }
};

/* ============================================================ mixto (tick 8) */

const REPS_MIX = 600;
export const MEZCLAS = {
  dos: { nombre: 'Tranquilo (2) u estrés (10)', E: 3.6, V: 10.24, sortear: rng => (rng() < 0.8 ? 2 : 10) },
  gama: { nombre: 'Gama de media 4 y varianza 8', E: 4, V: 8, sortear: rng => expo(rng, 0.5) + expo(rng, 0.5) },
  fija: { nombre: 'Sin mezcla: λ = 4', E: 4, V: 0, sortear: () => 4 }
};

function simMixto(mz, semilla) {
  return memo(`mix|${mz}|${semilla}`, () => {
    const M = MEZCLAS[mz], rng = azar(sem(semilla, 31));
    const a = [], b = [];
    for (let k = 0; k < REPS_MIX; k++) { const L = M.sortear(rng); a.push(contar(rng, L)); b.push(contar(rng, L)); }
    return { a, b };
  });
}

export const mixto = {
  alt: 'Impagos por año de un Poisson mixto contra un Poisson con la misma media, y la nube de pares de años consecutivos con la misma tasa.',
  proporcion: w => (w < 560 ? 1.15 : 0.5),
  altoMin: 330, altoMax: 480,
  inicial: () => ({ mezcla: 'dos', semilla: 1 }),
  controles: [
    { id: 'mezcla', tipo: 'opciones', etq: 'Mezclante Λ', opciones: [['dos', 'Dos regímenes'], ['gama', 'Gama'], ['fija', 'Sin mezcla']] },
    { id: 'otra', tipo: 'botones', etq: 'Simular', opciones: [['otra', 'Otros 600 años']], alElegir: e => { e.semilla = (e.semilla % 997) + 1; } }
  ],

  dibujar(e, ctx) {
    const M = MEZCLAS[e.mezcla] || MEZCLAS.dos;
    const { a, b } = simMixto(e.mezcla in MEZCLAS ? e.mezcla : 'dos', e.semilla);
    const nMax = 20;
    const frec = new Array(nMax + 1).fill(0);
    a.forEach(x => { frec[Math.min(nMax, x)]++; });
    const fr = frec.map(f => f / a.length);
    let pMax = 0; for (let k = 0; k <= nMax; k++) pMax = Math.max(pMax, fr[k], pmf(k, M.E));
    const { izq, der } = dosPaneles(ctx, 0.55);
    const P = plano(ctx, izq, [-0.5, nMax + 0.5], [0, pMax * 1.15], 'mx1');
    const Q = plano(ctx, der, [-0.5, nMax + 0.5], [-0.5, nMax + 0.5], 'mx2');
    let s = `<defs>${P.defs()}${Q.defs()}</defs>`;
    s += P.ejes({ xt: [0, 5, 10, 15, 20], yt: 3, lx: 'impagos en un año', fy: v => fmt(v, 2) });
    s += barras(P, -0.5, 1, fr, 'fg-barra-a', 0.2);
    for (let k = 0; k <= nMax; k++) s += circ(P.sx(k), P.sy(pmf(k, M.E)), 3, 'fg-pv');
    s += texto(izq.x + izq.w, izq.y + 10, 'puntos: Poisson de la misma media', 'fg-tk', 'end');
    s += Q.ejes({ xt: [0, 10, 20], yt: [0, 10, 20], lx: 'año 1', ly: 'año 2' });
    const rng = azar(7);
    s += Q.abrir();
    for (let k = 0; k < a.length; k++) s += circ(Q.sx(Math.min(nMax, a[k]) + (rng() - 0.5) * 0.6), Q.sy(Math.min(nMax, b[k]) + (rng() - 0.5) * 0.6), 1.8, 'fg-pa', 'opacity="0.55"');
    s += Q.cerrar();
    const ma = media(a), mb = media(b);
    let cov = 0; for (let k = 0; k < a.length; k++) cov += (a[k] - ma) * (b[k] - mb);
    cov /= a.length - 1;
    return {
      svg: s,
      lecturas: [
        ['Media: datos vs E(Λ)', `${num(ma)} vs ${num(M.E)}`],
        ['Varianza: datos vs E(Λ) + Var(Λ)', `${num(varianza(a))} vs ${num(M.E + M.V)}`, 'a'],
        ['Cov(año 1, año 2): datos vs Var(Λ)', `${num(cov)} vs ${num(M.V)}`, 'v'],
        ['P(0): datos vs Poisson', `${num(fr[0], 3)} vs ${num(pmf(0, M.E), 3)}`, 'x']
      ]
    };
  }
};

/* ============================================================ plano (tick 9) */

const LADO = 3, CIUDADES = 300;

function ciudad(rng, lambda) {
  const N = contar(rng, lambda * LADO * LADO);
  const pts = [];
  for (let i = 0; i < N; i++) pts.push([rng() * LADO, rng() * LADO]);
  return pts;
}
function masCercano(pts) {
  let best = Infinity, j = -1;
  pts.forEach(([x, y], i) => { const d = (x - LADO / 2) ** 2 + (y - LADO / 2) ** 2; if (d < best) { best = d; j = i; } });
  return { r2: best, j };
}
function simPlano(lambda, semilla) {
  return memo(`plano|${lambda.toFixed(2)}|${semilla}`, () => {
    const rng = azar(sem(semilla, 37));
    const una = ciudad(rng, lambda);
    const r2s = [];
    for (let k = 0; k < CIUDADES; k++) { const c = masCercano(ciudad(rng, lambda)); if (isFinite(c.r2)) r2s.push(c.r2); }
    return { una, r2s };
  });
}

export const planoFig = {
  alt: 'Cajeros automáticos repartidos como un proceso de Poisson espacial en un cuadrado de 3 por 3 km, el círculo vacío hasta el más cercano al centro y el histograma de la distancia al cuadrado.',
  proporcion: w => (w < 560 ? 1.25 : 0.52),
  altoMin: 340, altoMax: 500,
  inicial: () => ({ lambda: 2, semilla: 1 }),
  controles: [
    { id: 'lambda', tipo: 'rango', etq: 'λ', min: 0.5, max: 8, fmt: v => fmt(v, 1) + ' /km²' },
    { id: 'otra', tipo: 'botones', etq: 'Ciudad', opciones: [['otra', 'Otra ciudad']], alElegir: e => { e.semilla = (e.semilla % 997) + 1; } }
  ],

  dibujar(e, ctx) {
    const { una, r2s } = simPlano(e.lambda, e.semilla);
    const { izq, der } = dosPaneles(ctx, 0.48);
    const lado = Math.min(izq.w, izq.h);
    const caja = { x: izq.x + (izq.w - lado) / 2, y: izq.y, w: lado, h: lado };
    const P = plano(ctx, caja, [0, LADO], [0, LADO], 'pl1');
    const uMax = Math.max(3 / (e.lambda * Math.PI), 0.05);
    const NB = 15, dx = uMax / NB;
    const frec = new Array(NB).fill(0);
    r2s.forEach(u => { if (u < uMax) frec[Math.floor(u / dx)]++; });
    const dens = frec.map(f => (r2s.length ? f / r2s.length / dx : 0));
    const lp = e.lambda * Math.PI;
    const Q = plano(ctx, der, [0, uMax], [0, Math.max(lp, ...dens) * 1.12], 'pl2');
    let s = `<defs>${P.defs()}${Q.defs()}</defs>`;
    s += rect(caja.x, caja.y, caja.w, caja.h, 'fg-a4') + rect(caja.x, caja.y, caja.w, caja.h, 'fg-marco');
    const c = masCercano(una);
    const cx = P.sx(LADO / 2), cy = P.sy(LADO / 2);
    if (isFinite(c.r2)) {
      const rpx = Math.sqrt(c.r2) * caja.w / LADO;
      s += P.abrir() + circ(cx, cy, rpx, 'fg-a3') + circ(cx, cy, rpx, 'fg-anillo') + P.cerrar();
      s += seg(cx, cy, P.sx(una[c.j][0]), P.sy(una[c.j][1]), 'fg-gl');
    }
    una.forEach(([x, y], i) => { s += circ(P.sx(x), P.sy(y), i === c.j ? 4.6 : 2.8, i === c.j ? 'fg-po' : 'fg-lleno'); });
    s += circ(cx, cy, 4, 'fg-px');
    s += texto(caja.x, caja.y + caja.h + 16, `${una.length} cajeros en 9 km² (esperados ${num(9 * e.lambda, 0)})`, 'fg-tk');
    s += Q.ejes({ xt: 3, yt: 3, lx: 'R² (km²)', fx: v => fmt(v, 2), fy: v => fmt(v, 1) });
    s += barras(Q, 0, dx, dens, 'fg-barra-a', 0.1);
    const pts = []; for (let i = 0; i <= 80; i++) { const u = uMax * i / 80; pts.push([Q.sx(u), Q.sy(lp * Math.exp(-lp * u))]); }
    s += Q.abrir() + linea(pts, 'fg-c2') + Q.cerrar();
    return {
      svg: s,
      lecturas: [
        ['Distancia al más cercano', isFinite(c.r2) ? `${num(Math.sqrt(c.r2) * 1000, 0)} m` : '—', 'o'],
        ['E(R²): datos vs 1/(λπ)', `${num(media(r2s), 3)} vs ${num(1 / lp, 3)} km²`, 'v'],
        ['E(R): datos vs 1/(2√λ)', `${num(media(r2s.map(Math.sqrt)), 3)} vs ${num(1 / (2 * Math.sqrt(e.lambda)), 3)} km`],
        ['Ciudades simuladas', String(r2s.length)]
      ]
    };
  }
};
