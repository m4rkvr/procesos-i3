/* ============================================================
   juego/mercado.js — los problemas del arcade del mercado (mundo 2)

   Puro y con semilla, como juego/generadores.js; pruebas/probar_modelos.mjs
   comprueba miles de problemas fabricados.

     · cintasRonda(rng)        tres cintas de una hora: una Poisson, una
                               regular (un algoritmo que opera a ritmo fijo)
                               y una en ráfagas (noticias que desatan racimos);
     · coefVariacion(tiempos)  el CV de las esperas: 1 en un Poisson;
     · rondaSobreBajo(rng)     «más de k» o «k o menos» eventos en una
                               ventana, con las cuotas de la casa;
     · analizarSobreBajo(R)    la probabilidad y el valor esperado de cada opción;
     · preguntaMercado(rng)    una cuenta de la pizarra.
   ============================================================ */

import { fraccion } from '../viz/cadenas.js';

const elige = (rng, a) => a[Math.floor(rng() * a.length)];
const ent = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
const expo = (rng, l) => -Math.log(1 - rng()) / l;

function fact(n) { let f = 1; for (let k = 2; k <= n; k++) f *= k; return f; }
export function pmf(k, m) { return Math.exp(-m) * Math.pow(m, k) / fact(k); }
export function acumulada(k, m) { let s = 0; for (let j = 0; j <= k; j++) s += pmf(j, m); return s; }

/* ------------------------------------------------------------ ¿es Poisson? */

export const HORA = 60;

/** Esperas gama(forma k entera, media `m`): suma de k exponenciales. */
function gama(rng, k, m) { let s = 0; for (let i = 0; i < k; i++) s += expo(rng, k / m); return s; }

/**
 * Una cinta de `tipo` en [0, HORA) con unas `n` operaciones esperadas:
 *   'poisson'  esperas exp: CV = 1;
 *   'regular'  esperas gama de forma 9 (un algoritmo TWAP con algo de ruido): CV = 1/3;
 *   'rafagas'  racimos: un Poisson de «noticias» y tras cada una una ráfaga
 *              geométrica de operaciones muy seguidas: CV bastante mayor que 1.
 */
export function cinta(rng, tipo, n) {
  const m = HORA / n;
  const o = [];
  if (tipo === 'rafagas') {
    const porRafaga = 4;                                 // media de la geométrica
    let t = expo(rng, n / porRafaga / HORA);
    while (t < HORA && o.length < 400) {
      let u = t;
      do { o.push(u); u += expo(rng, 1 / (0.06 * m)); } while (rng() > 1 / porRafaga && u < HORA);
      t += expo(rng, n / porRafaga / HORA);
    }
    return o.filter(x => x < HORA).sort((a, b) => a - b);
  }
  let t = tipo === 'regular' ? rng() * m : expo(rng, 1 / m);
  while (t < HORA && o.length < 400) {
    o.push(t);
    t += tipo === 'regular' ? gama(rng, 9, m) : expo(rng, 1 / m);
  }
  return o;
}

/** El coeficiente de variación de las esperas entre operaciones. */
export function coefVariacion(tiempos) {
  const g = [];
  for (let i = 1; i < tiempos.length; i++) g.push(tiempos[i] - tiempos[i - 1]);
  if (g.length < 2) return NaN;
  const m = g.reduce((a, b) => a + b, 0) / g.length;
  const v = g.reduce((a, b) => a + (b - m) * (b - m), 0) / (g.length - 1);
  return Math.sqrt(v) / m;
}

/** Tres cintas barajadas: { cintas: [{ tipo, tiempos, cv }], correcta }. */
export function cintasRonda(rng) {
  const n = ent(rng, 22, 34);
  const tipos = ['poisson', 'regular', 'rafagas'];
  for (let i = 2; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [tipos[i], tipos[j]] = [tipos[j], tipos[i]]; }
  const cintas = tipos.map(tipo => { const tiempos = cinta(rng, tipo, n); return { tipo, tiempos, cv: coefVariacion(tiempos) }; });
  return { n, cintas, correcta: tipos.indexOf('poisson') };
}

/* ------------------------------------------------------------ más o menos */

export const ESCENARIOS = [
  { que: 'bloques de Bitcoin', tasa: 1 / 10, unidad: 'min', ventanas: [20, 30, 40, 60] },
  { que: 'operaciones en bloque de una acción', tasa: 1 / 15, unidad: 'min', ventanas: [30, 45, 60, 90] },
  { que: 'siniestros grandes de una aseguradora', tasa: 1 / 2, unidad: 'días', ventanas: [4, 6, 8, 10] },
  { que: 'órdenes de un cliente institucional', tasa: 3, unidad: 'h', ventanas: [1, 1.5, 2] }
];

/** Una ronda: λ, t, la línea k y las cuotas por «más de k» y «k o menos». */
export function rondaSobreBajo(rng) {
  const E = elige(rng, ESCENARIOS);
  const t = elige(rng, E.ventanas);
  const m = E.tasa * t;
  const k = Math.max(0, Math.round(m + (rng() - 0.5) * 2.2));
  const pMenos = acumulada(k, m), pMas = 1 - pMenos;
  const cuota = p => Math.max(1.1, Math.round((1 / Math.max(p, 0.02)) * (0.74 + 0.56 * rng()) * 10) / 10);
  return { escenario: E, t, m, k, pMas, pMenos, cuotaMas: cuota(pMas), cuotaMenos: cuota(pMenos) };
}

export function analizarSobreBajo(R) {
  const ops = [
    { id: 'mas', p: R.pMas, cuota: R.cuotaMas },
    { id: 'menos', p: R.pMenos, cuota: R.cuotaMenos }
  ];
  ops.forEach(o => { o.ve = o.p * o.cuota - 1; });
  return { ops, mejorVE: Math.max(...ops.map(o => o.ve)) };
}

/** Apostar a la de mayor VE si es positivo; pasar si ninguna lo es (con un margen de 0,02). */
export function buenaSobreBajo(R, eleccion) {
  const { ops, mejorVE } = analizarSobreBajo(R);
  if (eleccion === 'pasar') return mejorVE <= 0.02;
  const o = ops.find(x => x.id === eleccion);
  return !!o && o.ve > 0 && o.ve >= mejorVE - 0.05;
}

/** Simula la ventana: los instantes de los eventos en [0, t). */
export function simularVentana(rng, R) {
  const o = [];
  let s = expo(rng, R.escenario.tasa);
  while (s < R.t && o.length < 200) { o.push(s); s += expo(rng, R.escenario.tasa); }
  return o;
}

/* ------------------------------------------------------------ la pizarra */

const TIPOS = ['media', 'cero', 'k', 'wn', 'suma', 'primero', 'adelgazar', 'binomial', 'wk', 'compuesto', 'varcomp', 'mixto', 'nohomo', 'inspeccion'];

const d = x => String(Math.round(x * 1000) / 1000).replace('.', '{,}');

/** Una cuenta rápida del mercado: { tipo, md, respuesta, muestra? }. */
export function preguntaMercado(rng, tipo = elige(rng, TIPOS)) {
  switch (tipo) {
    case 'media': {
      const l = elige(rng, [2, 3, 4, 5, 6]), t = elige(rng, [0.5, 1.5, 2, 3]);
      return { tipo, md: `Órdenes a $\\lambda=${l}$ por minuto. ¿$E(N_{${d(t)}})$?`, respuesta: l * t };
    }
    case 'cero': {
      const l = elige(rng, [1, 2, 3, 4]), t = elige(rng, [0.5, 1, 2]);
      const x = l * t;
      return { tipo, md: `$\\lambda=${l}$. ¿$P(N_{${d(t)}}=0)$?`, respuesta: Math.exp(-x), muestra: `e^-${String(x).replace('.', ',')}` };
    }
    case 'k': {
      const m = elige(rng, [1, 2, 3]), k = ent(rng, 1, 3);
      return { tipo, md: `$N_t\\sim\\text{Poisson}(${m})$. ¿$P(N_t=${k})$?`, respuesta: pmf(k, m), muestra: `e^-${m}·${m}^${k}/${k}!` };
    }
    case 'wn': {
      const l = elige(rng, [2, 4, 5, 10]), n = ent(rng, 2, 6);
      return { tipo, md: `$\\lambda=${l}$ por hora. ¿$E(W_{${n}})$ en horas?`, respuesta: n / l };
    }
    case 'suma': {
      const a = ent(rng, 1, 6), b = ent(rng, 1, 6);
      return { tipo, md: `NYSE a $${a}$ y Nasdaq a $${b}$ por segundo, independientes. ¿Tasa del consolidado?`, respuesta: a + b };
    }
    case 'primero': {
      const a = ent(rng, 1, 5), b = ent(rng, 1, 5);
      return { tipo, md: `Compras a $${a}$, ventas a $${b}$ por segundo. ¿$P(\\text{la próxima es compra})$?`, respuesta: a / (a + b) };
    }
    case 'adelgazar': {
      const l = elige(rng, [10, 20, 30, 40]), p = elige(rng, [0.1, 0.2, 0.25, 0.4, 0.5]);
      return { tipo, md: `$\\lambda=${l}$ órdenes por minuto; cada una es «informada» con prob. $${d(p)}$. ¿Tasa de las informadas?`, respuesta: l * p };
    }
    case 'binomial': {
      const n = ent(rng, 2, 5);
      return { tipo, md: `En una hora hubo $${n}$ bloques. ¿$P(\\text{todos en la primera media hora})$?`, respuesta: Math.pow(0.5, n) };
    }
    case 'wk': {
      const n = ent(rng, 2, 5), k = ent(rng, 1, n), t = elige(rng, [6, 12, 30]);
      return { tipo, md: `$N_{${t}}=${n}$. ¿$E(W_{${k}}\\mid N_{${t}}=${n})$?`, respuesta: k * t / (n + 1) };
    }
    case 'compuesto': {
      const l = elige(rng, [2, 5, 10, 20]), m = elige(rng, [2, 3, 5]);
      return { tipo, md: `Siniestros a $\\lambda=${l}$ por año, cada uno de media $${m}$. ¿$E(X_1)$?`, respuesta: l * m };
    }
    case 'varcomp': {
      const l = elige(rng, [2, 4, 5]), m = elige(rng, [1, 2, 3]), s = elige(rng, [1, 2]);
      return { tipo, md: `Compuesto con $\\lambda=${l}$, $E(Y)=${m}$, $\\operatorname{Var}(Y)=${s * s}$. ¿$\\operatorname{Var}(X_1)$?`, respuesta: l * (m * m + s * s) };
    }
    case 'mixto': {
      const a = elige(rng, [1, 2, 3]), b = elige(rng, [5, 7, 9]);
      return rng() < 0.5
        ? { tipo, md: `$\\Lambda=${a}$ o $${b}$ con prob. $\\tfrac12$ cada una. ¿$E(X_1)$?`, respuesta: (a + b) / 2 }
        : { tipo, md: `$\\Lambda=${a}$ o $${b}$ con prob. $\\tfrac12$. ¿$\\operatorname{Var}(X_1)$?`, respuesta: (a + b) / 2 + Math.pow((b - a) / 2, 2) };
    }
    case 'nohomo': {
      const c = elige(rng, [2, 4, 6]), T = elige(rng, [1, 2, 3]);
      return { tipo, md: `$\\lambda(t)=${c}t$. ¿$E(N_{${T}})$?`, respuesta: c * T * T / 2 };
    }
    case 'inspeccion':
    default: {
      const m = elige(rng, [5, 10, 20]);
      return { tipo: 'inspeccion', md: `Un bloque cada $${m}$ min en promedio. ¿Largo medio del intervalo que contiene un instante cualquiera?`, respuesta: 2 * m };
    }
  }
}

export { fraccion };
