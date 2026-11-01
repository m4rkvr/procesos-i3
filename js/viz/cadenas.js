/* ============================================================
   viz/cadenas.js — el modelo: cadenas de Markov a tiempo continuo

   Todo lo que las figuras calculan sale de aquí, y es PURO (sin DOM):
   pruebas/probar_modelos.mjs lo ejecuta tal cual y lo coteja con las
   fórmulas del apunte (Alegría §5–§18) y de la Ayudantía 10.

     · las cadenas de ejemplo (CADENAS): las del apunte, las de la
       ayudantía y la central telefónica, con su generador numérico;
     · el par (v, r) ⇄ Q (§12–§13);
     · P(t) = e^{Qt} (§17), por escalamiento y cuadrados, y las sumas
       parciales de su serie (Ayudantía 10, Ej 3c);
     · la distribución estacionaria, πQ = 0 (§18);
     · la construcción por saltos (§7): una trayectoria con su semilla.

   Convención de índices: los estados son 0..n−1 en el código; cada
   cadena trae sus `nombres` para mostrarlos («C», «J», «D» o «1», «2», «3»).
   ============================================================ */

/* ------------------------------------------------------------ las cadenas de ejemplo */

const t3 = 1 / 3;

export const CADENAS = {
  dos: {
    nombre: 'Dos estados (máquina)', corto: 'Dos estados',
    nombres: ['0', '1'], rotulos: ['funciona', 'en reparación'],
    Q: [[-1, 1], [0.5, -0.5]],
    fuente: 'Alegría §18'
  },
  central: {
    nombre: 'Central telefónica (λ = 3, μ = 2)', corto: 'Central',
    nombres: ['0', '1', '2'], rotulos: ['libres', 'una ocupada', 'ambas ocupadas'],
    Q: [[-3, 3, 0], [2, -5, 3], [0, 4, -4]],
    fuente: 'Alegría, ejercicio'
  },
  jesse: {
    nombre: 'Jesse, el bebé', corto: 'Jesse',
    nombres: ['C', 'J', 'D'], rotulos: ['comiendo', 'jugando', 'durmiendo'],
    Q: [[-2, 1, 1], [0.5, -1, 0.5], [0, t3, -t3]],
    fuente: 'Ayudantía 10, 1(a)'
  },
  barberia: {
    nombre: 'La barbería', corto: 'Barbería',
    nombres: ['0', '1', '2'], rotulos: ['vacía', 'uno en la silla', 'llena'],
    Q: [[-3, 3, 0], [4, -7, 3], [0, 4, -4]],
    fuente: 'Ayudantía 10, 1(b)'
  },
  fabrica: {
    nombre: 'La fábrica', corto: 'Fábrica',
    nombres: ['0', '1', '2'], rotulos: ['ninguna funciona', 'una funciona', 'las dos funcionan'],
    Q: [[-2, 2, 0], [1, -3, 2], [0, 2, -2]],
    fuente: 'Ayudantía 10, 1(c)'
  },
  ayud2: {
    nombre: 'El generador de la Ayudantía 10, Ej 2', corto: 'Ayud. Ej 2',
    nombres: ['1', '2', '3'], rotulos: ['estado 1', 'estado 2', 'absorbente'],
    Q: [[-2, 1, 1], [2, -3, 1], [0, 0, 0]],
    fuente: 'Ayudantía 10, 2'
  },
  canal: {
    nombre: 'El canal libre/ocupado', corto: 'Canal',
    nombres: ['0', '1'], rotulos: ['libre', 'ocupado'],
    Q: [[-3, 3], [1, -1]],
    fuente: 'Ayudantía 10, 3'
  },
  poisson: {
    nombre: 'Proceso de Poisson (λ = 1,5), cortado en 5', corto: 'Poisson',
    nombres: ['0', '1', '2', '3', '4', '5'], rotulos: ['0', '1', '2', '3', '4', '5 o más'],
    Q: [
      [-1.5, 1.5, 0, 0, 0, 0], [0, -1.5, 1.5, 0, 0, 0], [0, 0, -1.5, 1.5, 0, 0],
      [0, 0, 0, -1.5, 1.5, 0], [0, 0, 0, 0, -1.5, 1.5], [0, 0, 0, 0, 0, 0]
    ],
    fuente: 'Alegría §8, §14',
    nota: 'El estado 5 junta «5 o más» para que quepa: ahí la figura deja de contar.'
  }
};

/* ------------------------------------------------------------ álgebra chica */

export function identidad(n) {
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
}

export function mul(A, B) {
  const n = A.length, m = B[0].length, k = B.length;
  const C = Array.from({ length: n }, () => new Array(m).fill(0));
  for (let i = 0; i < n; i++) for (let l = 0; l < k; l++) {
    const a = A[i][l];
    if (a === 0) continue;
    for (let j = 0; j < m; j++) C[i][j] += a * B[l][j];
  }
  return C;
}

export function escalar(A, c) { return A.map(f => f.map(x => x * c)); }
export function sumar(A, B) { return A.map((f, i) => f.map((x, j) => x + B[i][j])); }

/** Vector fila por matriz: πA. */
export function vecMat(p, A) {
  const n = A[0].length, o = new Array(n).fill(0);
  for (let i = 0; i < p.length; i++) for (let j = 0; j < n; j++) o[j] += p[i] * A[i][j];
  return o;
}

export function normaInf(A) {
  return Math.max(...A.map(f => f.reduce((s, x) => s + Math.abs(x), 0)));
}

export function distancia(A, B) {
  let d = 0;
  A.forEach((f, i) => f.forEach((x, j) => { d = Math.max(d, Math.abs(x - B[i][j])); }));
  return d;
}

/* ------------------------------------------------------------ (v, r) ⇄ Q  (§12–§13) */

/** Las tasas de salida: v_i = −q_ii. */
export function tasas(Q) { return Q.map((f, i) => -f[i]); }

/** La cadena de saltos: r_ij = q_ij / v_i (fila nula si i es absorbente). */
export function saltos(Q) {
  return Q.map((f, i) => {
    const v = -f[i];
    return f.map((x, j) => (i === j || !(v > 0) ? 0 : x / v));
  });
}

/** El generador a partir del par: q_ij = v_i r_ij, q_ii = −v_i. */
export function desdeVR(v, r) {
  return r.map((f, i) => f.map((x, j) => (i === j ? -v[i] : v[i] * x)));
}

export function sumasFilas(Q) { return Q.map(f => f.reduce((s, x) => s + x, 0)); }

/** ¿Es un generador? Fuera de la diagonal ≥ 0 y cada fila suma cero. */
export function esGenerador(Q, tol = 1e-9) {
  return Q.every((f, i) => f.every((x, j) => i === j || x >= -tol) &&
    Math.abs(f.reduce((s, x) => s + x, 0)) < tol);
}

export function absorbentes(Q) {
  return tasas(Q).map((v, i) => (Math.abs(v) < 1e-12 ? i : -1)).filter(i => i >= 0);
}

/* ------------------------------------------------------------ P(t) = e^{Qt}  (§17) */

/**
 * e^{A} por escalamiento y cuadrados: A/2^s tiene norma ≤ 1/2, ahí la
 * serie de Taylor converge en pocas vueltas, y se eleva al cuadrado s veces.
 */
export function expm(A) {
  const n = A.length;
  const nm = normaInf(A);
  const s = nm > 0.5 ? Math.ceil(Math.log2(nm / 0.5)) : 0;
  const B = escalar(A, Math.pow(2, -s));
  let E = identidad(n), T = identidad(n);
  for (let k = 1; k <= 18; k++) {
    T = escalar(mul(T, B), 1 / k);
    E = sumar(E, T);
  }
  for (let i = 0; i < s; i++) E = mul(E, E);
  return E;
}

/** La matriz de transición en el instante t. */
export function P(Q, t) { return expm(escalar(Q, t)); }

/** Suma parcial de la serie: Σ_{k≤N} (tQ)^k / k!  (N = 1 es I + tQ). */
export function sumaParcial(Q, t, N) {
  const n = Q.length;
  let E = identidad(n), T = identidad(n);
  const A = escalar(Q, t);
  for (let k = 1; k <= N; k++) {
    T = escalar(mul(T, A), 1 / k);
    E = sumar(E, T);
  }
  return E;
}

/** Dos estados, Q = [[−a, a], [b, −b]]: las fórmulas cerradas de §18. */
export function dosEstados(a, b, t) {
  const s = a + b, e = Math.exp(-s * t);
  return [[b / s + (a / s) * e, (a / s) * (1 - e)], [(b / s) * (1 - e), a / s + (b / s) * e]];
}

/* ------------------------------------------------------------ πQ = 0  (§18) */

/** Resuelve πQ = 0, Σπ = 1 por eliminación gaussiana (la última ecuación se cambia por la suma). */
export function estacionaria(Q) {
  const n = Q.length;
  /* Sistema Qᵀ πᵀ = 0, con la fila n−1 reemplazada por (1, …, 1). */
  const A = Array.from({ length: n }, (_, i) => Array.from({ length: n + 1 }, (_, j) =>
    j === n ? (i === n - 1 ? 1 : 0) : (i === n - 1 ? 1 : Q[j][i])));
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let i = c + 1; i < n; i++) if (Math.abs(A[i][c]) > Math.abs(A[piv][c])) piv = i;
    if (Math.abs(A[piv][c]) < 1e-14) return null;
    [A[c], A[piv]] = [A[piv], A[c]];
    for (let i = 0; i < n; i++) {
      if (i === c) continue;
      const f = A[i][c] / A[c][c];
      if (f) for (let j = c; j <= n; j++) A[i][j] -= f * A[c][j];
    }
  }
  return A.map((f, i) => f[n] / f[i] + 0);
}

/* ------------------------------------------------------------ construcción por saltos  (§7) */

/** Una exponencial de tasa v (Infinity si v = 0: el estado absorbente no se deja). */
export function expo(rng, v) {
  if (!(v > 0)) return Infinity;
  return -Math.log(1 - rng()) / v;
}

/** Un índice según las probabilidades p (que suman 1). */
export function elegir(rng, p) {
  let u = rng(), acum = 0;
  for (let j = 0; j < p.length; j++) {
    acum += p[j];
    if (u < acum) return j;
  }
  for (let j = p.length - 1; j >= 0; j--) if (p[j] > 0) return j;
  return 0;
}

/**
 * Una trayectoria en [0, tMax] desde x0: se espera T ~ exp(v_i) y se salta
 * según la fila i de la cadena de saltos. Devuelve los instantes de salto
 * (`t[0] = 0`), los estados visitados y las esperas.
 */
export function simular(Q, x0, tMax, rng, maxSaltos = 4000) {
  const v = tasas(Q), r = saltos(Q);
  const t = [0], x = [x0], esperas = [];
  let ahora = 0, i = x0;
  while (t.length < maxSaltos) {
    const T = expo(rng, v[i]);
    esperas.push(T);
    if (ahora + T >= tMax) break;
    ahora += T;
    i = elegir(rng, r[i]);
    t.push(ahora); x.push(i);
  }
  return { t, x, esperas, tMax };
}

/** El estado de una trayectoria en el instante s. */
export function estadoEn(tray, s) {
  let lo = 0, hi = tray.t.length - 1;
  if (s >= tray.t[hi]) return tray.x[hi];
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (tray.t[m] <= s) lo = m; else hi = m;
  }
  return tray.x[lo];
}

/** Fracción del tiempo de [0, hasta] que la trayectoria pasa en cada estado. */
export function ocupacion(tray, n, hasta = tray.tMax) {
  const o = new Array(n).fill(0);
  for (let k = 0; k < tray.t.length; k++) {
    const a = tray.t[k];
    if (a >= hasta) break;
    const b = Math.min(k + 1 < tray.t.length ? tray.t[k + 1] : tray.tMax, hasta);
    o[tray.x[k]] += Math.max(0, b - a);
  }
  return hasta > 0 ? o.map(z => z / hasta) : o;
}

/** Cuántos saltos hubo hasta el instante s. */
export function saltosHasta(tray, s) {
  let k = 0;
  while (k + 1 < tray.t.length && tray.t[k + 1] <= s) k++;
  return k;
}

/* ------------------------------------------------------------ relojes que compiten */

/**
 * Una carrera: un reloj exponencial por destino, de tasas `q`. Gana el que
 * suena primero. Devuelve los tiempos de todos, el ganador y el mínimo.
 */
export function carrera(rng, q) {
  const tiempos = q.map(a => expo(rng, a));
  let g = 0;
  tiempos.forEach((s, j) => { if (s < tiempos[g]) g = j; });
  return { tiempos, ganador: g, min: tiempos[g] };
}

/* ------------------------------------------------------------ formatos de matriz */

/** Una fracción «bonita» si x es p/q con q ≤ 12; si no, decimal con coma. */
export function fraccion(x, dec = 3) {
  if (!isFinite(x)) return x > 0 ? '∞' : 'NaN';
  if (Math.abs(x) < 1e-12) return '0';
  const s = x < 0 ? '−' : '';
  const a = Math.abs(x);
  for (let q = 1; q <= 12; q++) {
    const p = Math.round(a * q);
    if (p > 0 && Math.abs(a - p / q) < 1e-9) return s + (q === 1 ? String(p) : `${p}/${q}`);
  }
  return s + a.toFixed(dec).replace(/0+$/, '').replace(/\.$/, '').replace('.', ',');
}
