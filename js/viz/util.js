/* ============================================================
   viz/util.js — lo común de las figuras: números, SVG y azar

   Las figuras dibujan en PÍXELES (el viewBox se ajusta al ancho real de la
   pantalla), así que el texto mide siempre lo mismo y los trazos no se
   deforman en el móvil. Todo lo de aquí es puro: sin DOM, para que
   pruebas/probar_figuras.py lo ejecute tal cual. Un valor no finito sale
   como «NaN» en el SVG A PROPÓSITO: la prueba lo ve; un hueco silencioso no.
   ============================================================ */

export const TAU = Math.PI * 2;

export function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
export function mezcla(a, b, t) { return a + (b - a) * t; }

/** Número para un atributo SVG: dos decimales como mucho. */
export function n(x) {
  if (!isFinite(x)) return 'NaN';
  return String(Math.round(x * 100) / 100);
}

/** Número para leer (coma decimal, signo menos de verdad). */
export function fmt(x, dec = 2) {
  if (x === Infinity) return '∞';
  if (x === -Infinity) return '−∞';
  if (!isFinite(x)) return 'NaN';
  let s = x.toFixed(dec);
  if (/^-0(\.0+)?$/.test(s)) s = s.slice(1);
  return s.replace('-', '−').replace('.', ',');
}

/** Con `k` cifras significativas, sin notación científica salvo que haga falta. */
export function cifras(x, k = 3) {
  if (x === Infinity) return '∞';
  if (x === -Infinity) return '−∞';
  if (!isFinite(x)) return 'NaN';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e5 || a < 1e-4) {
    const [m, e] = x.toExponential(k - 1).split('e');
    return m.replace('.', ',').replace('-', '−') + '·10' + sup(String(+e));
  }
  const dec = Math.max(0, k - 1 - Math.floor(Math.log10(a)));
  return fmt(x, Math.min(dec, 8));
}

const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', '+': '' };
export function sup(s) { return String(s).split('').map(c => SUP[c] || c).join(''); }

/** Fracción como porcentaje entero o con un decimal. */
export function pct(x, dec = 0) { return fmt(x * 100, dec) + ' %'; }

/* ------------------------------------------------------------ numérica */

/** N+1 puntos equiespaciados de a a b. */
export function malla(a, b, N) {
  const o = new Array(N + 1);
  for (let i = 0; i <= N; i++) o[i] = a + (b - a) * i / N;
  return o;
}

/** Integral acumulada (trapecios) de ys sobre una malla de paso dx. */
export function acumular(ys, dx) {
  const o = new Array(ys.length);
  o[0] = 0;
  for (let i = 1; i < ys.length; i++) o[i] = o[i - 1] + 0.5 * (ys[i] + ys[i - 1]) * dx;
  return o;
}

/** Interpolación lineal de (xs, ys) en x; xs creciente. Fuera: el valor extremo. */
export function interp(xs, ys, x) {
  const N = xs.length - 1;
  if (x <= xs[0]) return ys[0];
  if (x >= xs[N]) return ys[N];
  let lo = 0, hi = N;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (xs[mid] <= x) lo = mid; else hi = mid;
  }
  const t = (x - xs[lo]) / (xs[hi] - xs[lo]);
  return ys[lo] + (ys[hi] - ys[lo]) * t;
}

/** Integral de fn en [a,b] por Simpson con N (par) subintervalos. */
export function integrar(fn, a, b, N = 200) {
  if (N % 2) N++;
  const h = (b - a) / N;
  let s = fn(a) + fn(b);
  for (let i = 1; i < N; i++) s += fn(a + i * h) * (i % 2 ? 4 : 2);
  return s * h / 3;
}

/** Generador pseudoaleatorio con semilla (mulberry32): mismas figuras siempre. */
export function azar(semilla) {
  let a = semilla >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Valor de un deslizador logarítmico: u en [0,1] entre min y max. */
export function enLog(min, max, u) { return min * Math.pow(max / min, u); }

/* ------------------------------------------------------------ marcas de eje */

/** Marcas «bonitas» entre a y b (unas `aprox`). */
export function marcas(a, b, aprox = 5) {
  const span = b - a;
  if (!(span > 0)) return [a];
  const crudo = span / aprox;
  const pot = Math.pow(10, Math.floor(Math.log10(crudo)));
  const f = crudo / pot;
  const paso = (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * pot;
  const o = [];
  for (let k = Math.ceil(a / paso - 1e-9); k * paso <= b + paso * 1e-9; k++) o.push(+(k * paso).toPrecision(12));
  return o;
}

function decimalesDe(paso) {
  let d = 0;
  while (d < 6 && Math.abs(paso * Math.pow(10, d) - Math.round(paso * Math.pow(10, d))) > 1e-9) d++;
  return d;
}

/* ------------------------------------------------------------ SVG */

export function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Un rótulo HTML (controles y lecturas): se escapa y «Γ^{δ}» / «K_{δ}» pasan a
 * <sup> / <sub>. Es el único «markup» que se admite fuera del SVG.
 */
export function rotulo(s) {
  return esc(s).replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>').replace(/_\{([^}]*)\}/g, '<sub>$1</sub>');
}

/**
 * Texto con subíndices y superíndices: «E_{α}», «x^{2}». Se hacen con `dy`
 * (baseline-shift no es fiable entre navegadores).
 */
export function tspans(s) {
  let sal = '', abiertos = 0, ult = 0;
  const re = /([_^])\{([^}]*)\}/g;
  let m;
  while ((m = re.exec(s))) {
    sal += esc(s.slice(ult, m.index));
    const baja = m[1] === '_';
    sal += `<tspan class="fg-sub" dy="${baja ? 3 : -5}">${esc(m[2])}</tspan><tspan dy="${baja ? -3 : 5}">`;
    abiertos++;
    ult = m.index + m[0].length;
  }
  sal += esc(s.slice(ult));
  return sal + '</tspan>'.repeat(abiertos);
}

/** Un <text>. `clase` es la de estilo; `ancla` start|middle|end. */
export function texto(x, y, s, clase = 'fg-t', ancla = 'start') {
  return `<text class="${clase}" x="${n(x)}" y="${n(y)}" text-anchor="${ancla}">${tspans(s)}</text>`;
}

export function ruta(pts) {
  let d = '';
  for (let i = 0; i < pts.length; i++) d += (i ? 'L' : 'M') + n(pts[i][0]) + ' ' + n(pts[i][1]);
  return d;
}

/** Una poligonal (abierta). */
export function linea(pts, clase = 'fg-c1', extra = '') {
  return `<path class="${clase}" d="${ruta(pts)}" ${extra}/>`;
}

/** Una poligonal cerrada y rellena. */
export function poligono(pts, clase = 'fg-a1', extra = '') {
  return `<path class="${clase}" d="${ruta(pts)}Z" ${extra}/>`;
}

/** Región entre una curva y la línea y = base (en píxeles): para sombrear áreas. */
export function bajoCurva(pts, base, clase = 'fg-a1', extra = '') {
  if (!pts.length) return '';
  const a = pts[0], b = pts[pts.length - 1];
  return `<path class="${clase}" d="M${n(a[0])} ${n(base)}${ruta(pts).replace(/^M/, 'L')}L${n(b[0])} ${n(base)}Z" ${extra}/>`;
}

export function seg(x1, y1, x2, y2, clase = 'fg-g', extra = '') {
  return `<line class="${clase}" x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" ${extra}/>`;
}

export function circ(cx, cy, r, clase = 'fg-pt', extra = '') {
  return `<circle class="${clase}" cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" ${extra}/>`;
}

export function rect(x, y, w, h, clase = 'fg-a1', extra = '') {
  return `<rect class="${clase}" x="${n(x)}" y="${n(y)}" width="${n(Math.max(0, w))}" height="${n(Math.max(0, h))}" ${extra}/>`;
}

/**
 * Un plano de coordenadas dentro de `caja` {x, y, w, h} (píxeles): rangos
 * rx=[a,b], ry=[c,d]. Devuelve las escalas, la inversa, un recorte y los ejes.
 * `id` distingue los recortes si una figura tiene varios planos.
 */
export function plano(ctx, caja, rx, ry, id = 'p') {
  const { x, y, w, h } = caja;
  const sx = v => x + (v - rx[0]) / (rx[1] - rx[0]) * w;
  const sy = v => y + h - (v - ry[0]) / (ry[1] - ry[0]) * h;
  const ix = px => rx[0] + (px - x) / w * (rx[1] - rx[0]);
  const iy = py => ry[0] + (y + h - py) / h * (ry[1] - ry[0]);
  const clipId = `${ctx.uid}-${id}`;
  const P = {
    caja, rx, ry, sx, sy, ix, iy, clipId,
    /** Puntos (xs[i], ys[i]) en píxeles. */
    pts: (xs, ys) => xs.map((v, i) => [sx(v), sy(ys[i])]),
    /** El recorte (va dentro de <defs>) y la apertura/cierre del grupo recortado. */
    defs: () => `<clipPath id="${clipId}"><rect x="${n(x)}" y="${n(y - 1)}" width="${n(w)}" height="${n(h + 2)}"/></clipPath>`,
    abrir: () => `<g clip-path="url(#${clipId})">`,
    cerrar: () => '</g>',
    /**
     * Los ejes: línea base abajo e izquierda, marcas y rejilla suave.
     * o.xt / o.yt: marcas (array) o número aproximado; o.fx / o.fy: formateadores;
     * o.lx / o.ly: títulos de los ejes; o.rejilla: false para quitarla;
     * o.cruzaX: abscisa donde dibujar una línea vertical de referencia.
     */
    ejes(o = {}) {
      let s = '';
      const xt = Array.isArray(o.xt) ? o.xt : marcas(rx[0], rx[1], o.xt || Math.max(3, Math.round(w / 90)));
      const yt = Array.isArray(o.yt) ? o.yt : marcas(ry[0], ry[1], o.yt || Math.max(2, Math.round(h / 55)));
      const dx = xt.length > 1 ? xt[1] - xt[0] : 1, dy = yt.length > 1 ? yt[1] - yt[0] : 1;
      const fx = o.fx || (v => fmt(v, decimalesDe(dx)));
      const fy = o.fy || (v => fmt(v, decimalesDe(dy)));
      if (o.rejilla !== false) {
        for (const v of xt) if (sx(v) > x + 1 && sx(v) < x + w - 1) s += seg(sx(v), y, sx(v), y + h, 'fg-rej');
        for (const v of yt) if (sy(v) > y + 1 && sy(v) < y + h - 1) s += seg(x, sy(v), x + w, sy(v), 'fg-rej');
      }
      if (o.cruzaX !== undefined) s += seg(sx(o.cruzaX), y, sx(o.cruzaX), y + h, 'fg-eje-fino');
      s += seg(x, y + h, x + w, y + h, 'fg-eje') + seg(x, y, x, y + h, 'fg-eje');
      for (const v of xt) {
        const px = sx(v);
        if (px < x - 1 || px > x + w + 1) continue;
        s += seg(px, y + h, px, y + h + 4, 'fg-eje');
        if (o.sinNumX !== true) s += texto(px, y + h + 16, fx(v), 'fg-tk', 'middle');
      }
      for (const v of yt) {
        const py = sy(v);
        if (py < y - 1 || py > y + h + 1) continue;
        s += seg(x - 4, py, x, py, 'fg-eje');
        if (o.sinNumY !== true) s += texto(x - 7, py + 3.5, fy(v), 'fg-tk', 'end');
      }
      if (o.lx) s += texto(x + w, y + h + 30, o.lx, 'fg-tk', 'end');
      if (o.ly) s += texto(x + 2, y - 4, o.ly, 'fg-tk', 'start');
      return s;
    }
  };
  return P;
}

/** Cadena de «clase» + atributo de estilo para una opacidad variable. */
export function op(a) { return `style="opacity:${n(clamp(a, 0, 1))}"`; }

/**
 * Dos paneles de dibujo: lado a lado si hay sitio (izq. más ancho según `frac`)
 * y uno sobre otro en pantallas estrechas. Para figuras que enseñan «el objeto»
 * y «la cantidad que sale de él».
 */
export function dosPaneles(ctx, frac = 0.58) {
  if (ctx.w >= 560) {
    const gap = 58, wl = Math.round((ctx.w - gap - 14) * frac);
    return {
      ancho: true,
      izq: { x: 40, y: 14, w: wl - 26, h: ctx.h - 14 - 34 },
      der: { x: wl + gap + 18, y: 14, w: ctx.w - wl - gap - 18 - 14, h: ctx.h - 14 - 34 }
    };
  }
  const hl = Math.round(ctx.h * 0.56);
  return {
    ancho: false,
    izq: { x: 40, y: 12, w: ctx.w - 40 - 12, h: hl - 12 - 26 },
    der: { x: 40, y: hl + 14, w: ctx.w - 40 - 12, h: ctx.h - hl - 14 - 32 }
  };
}
