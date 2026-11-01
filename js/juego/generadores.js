/* ============================================================
   juego/generadores.js — los problemas del arcade, fabricados al vuelo

   Todo es PURO y con semilla (un rng de viz/util.js): la misma semilla da
   la misma partida, y pruebas/probar_modelos.mjs comprueba que cada
   problema fabricado tiene la respuesta que dice tener.

     · filaQ(rng, nivel)        una fila de generador con un hueco
     · preguntaRapida(rng)      una cuenta del cronómetro
     · rondaApuesta(rng)        tres relojes y las cuotas de la casa
     · analizarApuesta(ronda)   la probabilidad y el valor esperado de cada opción
     · MECHA                    las tasas de las rondas de la mecha
   ============================================================ */

import { fraccion } from '../viz/cadenas.js';

const elige = (rng, a) => a[Math.floor(rng() * a.length)];
const ent = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));

/* ------------------------------------------------------------ lluvia de filas */

/**
 * Una fila con un hueco. Los tipos aparecen con el nivel:
 *   1 'diag'   falta q_ii (= −suma de las otras);
 *   2 'fuera'  falta una q_ij fuera de la diagonal (dada la diagonal);
 *   3 'vr'     dado v_i y una r_ij, ¿cuánto vale q_ij?;
 *   4 'r'      dada la fila, ¿cuánto vale r_ij?
 * `forzado` fija el tipo. Devuelve { tipo, estado, n, celdas (texto; el hueco
 * es '?'), hueco, respuesta, pide }.
 */
export function filaQ(rng, nivel = 1, forzado = null) {
  const tipos = ['diag'].concat(nivel >= 2 ? ['fuera', 'diag'] : [], nivel >= 3 ? ['vr'] : [], nivel >= 4 ? ['r'] : []);
  const tipo = forzado || elige(rng, tipos);
  const n = nivel >= 5 && rng() < 0.4 ? 4 : nivel >= 2 && rng() < 0.3 ? 2 : 3;
  const i = ent(rng, 0, n - 1);
  const tope = nivel >= 5 ? 7 : 4;

  if (tipo === 'vr') {
    const v = elige(rng, [2, 3, 4, 6, 8, 12]);
    const divisores = [1, 2, 3, 4, 6, 12].filter(d => v % d === 0 && d > 1);
    const d = elige(rng, divisores.length ? divisores : [1]);
    const k = ent(rng, 1, d - 1 || 1);
    const j = (i + ent(rng, 1, n - 1)) % n;
    return {
      tipo, estado: i, n,
      celdas: [`v${sub(i)} = ${v}`, `r${sub(i)}${sub(j)} = ${fraccion(k / d)}`],
      hueco: null, respuesta: v * k / d,
      pide: `q${sub(i)}${sub(j)}`
    };
  }

  const fila = new Array(n).fill(0);
  let suma = 0;
  for (let j = 0; j < n; j++) {
    if (j === i) continue;
    fila[j] = ent(rng, 0, tope);
    suma += fila[j];
  }
  if (suma === 0) { const j = (i + 1) % n; fila[j] = ent(rng, 1, tope); suma = fila[j]; }
  fila[i] = -suma;

  if (tipo === 'diag') {
    return { tipo, estado: i, n, celdas: fila.map((x, j) => (j === i ? '?' : fraccion(x))), hueco: i, respuesta: fila[i], pide: `q${sub(i)}${sub(i)}` };
  }
  /* Para preguntar por r_ij conviene que haya al menos dos destinos. */
  if (tipo === 'r' && n >= 3 && fila.filter((x, k) => k !== i && x > 0).length < 2) {
    suma = 0;
    for (let k = 0; k < n; k++) if (k !== i) { fila[k] = Math.max(1, fila[k]); suma += fila[k]; }
    fila[i] = -suma;
  }
  /* Un destino con tasa positiva. */
  const destinos = fila.map((x, j) => (j !== i && x > 0 ? j : -1)).filter(j => j >= 0);
  const j = elige(rng, destinos);
  if (tipo === 'fuera') {
    return { tipo, estado: i, n, celdas: fila.map((x, k) => (k === j ? '?' : fraccion(x))), hueco: j, respuesta: fila[j], pide: `q${sub(i)}${sub(j)}` };
  }
  return { tipo: 'r', estado: i, n, celdas: fila.map(x => fraccion(x)), hueco: null, respuesta: fila[j] / suma, pide: `r${sub(i)}${sub(j)}` };
}

const SUB = '₀₁₂₃₄₅₆₇₈₉';
export function sub(k) { return String(k).split('').map(c => SUB[+c] || c).join(''); }

/* ------------------------------------------------------------ cronómetro */

const TIPOS_RAPIDOS = ['media', 'tasa', 'cola', 'minimo', 'r', 'diag', 'camino', 'tiempo', 'h', 'pi'];

/** Una cuenta rápida: { tipo, md (con $…$), respuesta, muestra }. */
export function preguntaRapida(rng, tipo = elige(rng, TIPOS_RAPIDOS)) {
  switch (tipo) {
    case 'media': {
      const m = elige(rng, [5, 6, 10, 12, 15, 20, 30]);
      return { tipo, md: `La permanencia dura en media $${m}$ minutos. ¿Tasa de salida **por hora**?`, respuesta: 60 / m };
    }
    case 'tasa': {
      const v = elige(rng, [2, 3, 4, 5, 6, 10, 12]);
      return { tipo, md: `$v_i=${v}$ por hora. ¿Permanencia media en **minutos**?`, respuesta: 60 / v };
    }
    case 'cola': {
      const v = elige(rng, [1, 2, 3, 4]), t = elige(rng, [0.25, 0.5, 1]);
      return { tipo, md: `$T\\sim\\exp(${v})$. ¿$P(T>${fmt(t)})$?`, respuesta: Math.exp(-v * t), muestra: `e^-${String(Math.round(v * t * 1000) / 1000).replace('.', ',')}` };
    }
    case 'minimo': {
      const q = [ent(rng, 1, 4), ent(rng, 1, 4), ent(rng, 1, 3)];
      const j = ent(rng, 0, 2), v = q[0] + q[1] + q[2];
      return rng() < 0.5
        ? { tipo, md: `Tres relojes exponenciales de tasas $${q.join(',\\ ')}$. ¿Tasa del primero en sonar?`, respuesta: v }
        : { tipo, md: `Relojes de tasas $${q.join(',\\ ')}$. ¿Probabilidad de que suene primero el de tasa $${q[j]}$ (el ${'1.º 2.º 3.º'.split(' ')[j]})?`, respuesta: q[j] / v };
    }
    case 'r': {
      const fila = filaQ(rng, 4, 'r');
      return { tipo, md: `Fila del estado ${fila.estado} de $Q$: $(${tex(fila.celdas)})$. ¿$${pide(fila.pide)}$?`, respuesta: fila.respuesta };
    }
    case 'diag': {
      const f = filaQ(rng, 1);
      return { tipo, md: `Fila de $Q$: $(${tex(f.celdas)})$. ¿Qué va en el $?$`, respuesta: f.respuesta };
    }
    case 'camino': {
      const a = elige(rng, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]), b = elige(rng, [[1, 2], [1, 3], [2, 3], [1, 1]]);
      return { tipo, md: `$r_{01}=${frac(a)}$ y $r_{12}=${frac(b)}$. ¿$P(\\text{primeros saltos }0\\to1\\to2)$?`, respuesta: (a[0] / a[1]) * (b[0] / b[1]) };
    }
    case 'tiempo': {
      const v0 = elige(rng, [1, 2, 3, 4]), v1 = elige(rng, [1, 2, 4, 5]);
      return { tipo, md: `$v_0=${v0}$, $v_1=${v1}$. Dado el camino $0\\to1\\to2$, ¿tiempo esperado hasta el segundo salto?`, respuesta: 1 / v0 + 1 / v1 };
    }
    case 'h': {
      const q = elige(rng, [2, 3, 4, 5]), h = elige(rng, [0.01, 0.02]);
      return rng() < 0.5
        ? { tipo, md: `$q_{12}=${q}$, $h=${fmt(h)}$. Aproxima $p_{12}(h)$.`, respuesta: q * h }
        : { tipo, md: `$v_1=${q}$, $h=${fmt(h)}$. Aproxima $p_{11}(h)$.`, respuesta: 1 - q * h };
    }
    case 'pi':
    default: {
      const a = ent(rng, 1, 5), b = ent(rng, 1, 5);
      return { tipo: 'pi', md: `$Q=\\begin{pmatrix}-${a}&${a}\\\\${b}&-${b}\\end{pmatrix}$. ¿$\\pi_0$ a la larga?`, respuesta: b / (a + b) };
    }
  }
}

/** Celdas de una fila, para TeX: el menos de verdad y las fracciones como \\tfrac. */
function tex(celdas) {
  return celdas.map(c => c.replace('−', '-').replace(/^(-?)(\d+)\/(\d+)$/, '$1\\tfrac{$2}{$3}')).join(',\\ ');
}

function fmt(x) { return String(Math.round(x * 1000) / 1000).replace('.', '{,}'); }
function frac([p, q]) { return q === 1 ? String(p) : `\\tfrac{${p}}{${q}}`; }
function pide(s) { return s.replace(/([qr])([₀-₉])([₀-₉])/, (_, l, a, b) => `${l}_{${SUB.indexOf(a)}${SUB.indexOf(b)}}`); }

/* ------------------------------------------------------------ carrera de relojes */

const TASAS = [0.5, 1, 1.5, 2, 3, 4];

/** Tres relojes, una cuota por reloj y una apuesta a «suena antes de t*». */
export function rondaApuesta(rng) {
  const q = [elige(rng, TASAS), elige(rng, TASAS), elige(rng, TASAS)];
  const v = q[0] + q[1] + q[2];
  const u = 0.3 + 0.4 * rng();
  const tEstrella = Math.max(0.05, Math.round(-Math.log(1 - u) / v * 100) / 100);
  const pAntes = 1 - Math.exp(-v * tEstrella);
  const cuota = p => Math.max(1.1, Math.round((1 / p) * (0.72 + 0.58 * rng()) * 10) / 10);
  return { q, v, tEstrella, cuotas: q.map(x => cuota(x / v)), cuotaAntes: cuota(pAntes) };
}

/** Las opciones de una ronda con su probabilidad y su valor esperado por ficha apostada. */
export function analizarApuesta(R) {
  const ops = R.q.map((x, j) => ({ id: String(j), p: x / R.v, cuota: R.cuotas[j] }));
  ops.push({ id: 'antes', p: 1 - Math.exp(-R.v * R.tEstrella), cuota: R.cuotaAntes });
  ops.forEach(o => { o.ve = o.p * o.cuota - 1; });
  const mejorVE = Math.max(...ops.map(o => o.ve));
  return { ops, mejorVE };
}

/** ¿Fue buena la decisión? Apostar a lo de mayor VE (si es positivo), o pasar si nada lo es. */
export function buenaDecision(R, eleccion) {
  const { ops, mejorVE } = analizarApuesta(R);
  if (eleccion === 'pasar') return mejorVE <= 0.02;
  const o = ops.find(x => x.id === eleccion);
  return !!o && o.ve > 0 && o.ve >= mejorVE - 0.05;
}

/* ------------------------------------------------------------ la mecha */

/** Las tasas de las cinco rondas (por segundo): las mismas para todos, para comparar puntajes. */
export const MECHA = { tasas: [0.5, 1, 0.25, 0.8, 0.4], puntosPorSegundo: 10 };

/** Lo que se espera ganar plantándose en t: g·t·e^{−λt}; su máximo, en t = 1/λ. */
export function esperanzaMecha(lambda, t, g = MECHA.puntosPorSegundo) { return g * t * Math.exp(-lambda * t); }
