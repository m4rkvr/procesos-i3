/* ============================================================
   pruebas/probar_riesgo.mjs — la mesa de riesgo (la I3: Rincón, cap. 5),
   contra cuentas independientes y contra simulación

     · cada respuesta numérica de los saltos 0–7 se recalcula aquí con
       fórmulas escritas aparte, con una e^{tG} y un resolvedor lineal
       propios (no los de js/viz/cadenas.js);
     · cada fase de cada jefe, igual, y además por SIMULACIÓN de la cadena
       desde sus estancias exponenciales y sus saltos;
     · el comité de riesgo: respuestas finitas, «muestra» legible y
       algunos tipos recalculados;
     · las figuras: la escalera de notas es un generador, los tiempos de
       absorción y las estacionarias que anuncian;
     · la música: el régimen pasa 15/55 del tiempo volátil.
     node pruebas/probar_riesgo.mjs
   ============================================================ */

import { azar } from '../js/viz/util.js';
import { NIVELES, jefe, DESAFIOS } from '../content/index.js';
import { leerNumero, cerca } from '../js/juego/numero.js';
import { preguntaRiesgo, TIPOS_RIESGO } from '../js/juego/riesgo.js';
import { G_NOTAS, G_TRES, tiemposAbsorcion, CADENAS_ST, estacionariaSaltos } from '../js/viz/riesgo.js';
import { REGIMEN } from '../js/sonido/ambiente.js';

let ok = 0, mal = 0;
function prueba(nombre, cond, extra = '') { if (cond) ok++; else { mal++; console.log('  ✗ ' + nombre + (extra ? ' — ' + extra : '')); } }
function sim(nombre, est, valor, tol) { prueba(`${nombre}: simulado ${est.toFixed(4)} ≈ ${valor.toFixed(4)}`, Math.abs(est - valor) <= tol); }

/* ------------------------------------------------------------ álgebra propia */

const mul = (A, B) => A.map(f => B[0].map((_, j) => f.reduce((s, x, k) => s + x * B[k][j], 0)));
const I = n => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => +(i === j)));
/** e^{tG} por Taylor con escalamiento (2^20) y cuadrados: independiente de cadenas.js. */
function expm(G, t) {
  const n = G.length, s = 20, h = t / Math.pow(2, s);
  let E = I(n), T = I(n);
  for (let k = 1; k <= 12; k++) { T = mul(T, G).map(f => f.map(x => x * h / k)); E = E.map((f, i) => f.map((x, j) => x + T[i][j])); }
  for (let k = 0; k < s; k++) E = mul(E, E);
  return E;
}
/** Resuelve A x = b (Gauss–Jordan con pivoteo). */
function resolver(A, b) {
  const n = A.length, M = A.map((f, i) => f.concat([b[i]]));
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  return M.map((f, i) => f[n] / f[i]);
}
/** πG = 0, Σπ = 1. */
function estacionaria(G) {
  const n = G.length;
  const A = Array.from({ length: n }, (_, i) => (i === n - 1 ? new Array(n).fill(1) : G.map(f => f[i])));
  const b = new Array(n).fill(0); b[n - 1] = 1;
  return resolver(A, b);
}
const lnG = z => { let s = 0; for (let k = 2; k < z; k++) s += Math.log(k); return s; }; // ln((z−1)!) para z entero
const P = (k, m) => Math.exp(-m + k * Math.log(m) - lnG(k + 1));

/* ------------------------------------------------------------ simulación propia */

const rng = azar(20261112);
const ex = l => (l > 0 ? -Math.log(1 - rng()) / l : Infinity);
/** Una trayectoria de la cadena de G desde i hasta T (o hasta el absorbente). */
function trayectoria(G, i, T, tope = 1e6) {
  const t = [0], x = [i];
  let ahora = 0, e = i;
  for (let n = 0; n < tope; n++) {
    const l = -G[e][e]; const w = ex(l);
    if (ahora + w >= T) break;
    ahora += w;
    let u = rng() * l, j = 0;
    for (; j < G.length; j++) { if (j === e) continue; u -= G[e][j]; if (u < 0) break; }
    e = Math.min(j, G.length - 1); t.push(ahora); x.push(e);
  }
  return { t, x, T };
}
const estado = (tr, s) => { let k = 0; while (k + 1 < tr.t.length && tr.t[k + 1] <= s) k++; return tr.x[k]; };
function ocupacion(tr, n) { const o = new Array(n).fill(0); for (let k = 0; k < tr.t.length; k++) o[tr.x[k]] += (k + 1 < tr.t.length ? tr.t[k + 1] : tr.T) - tr.t[k]; return o.map(z => z / tr.T); }

/* ------------------------------------------------------------ comparar con el contenido */

function respuesta(id, esperado, tol = 1e-6) {
  const d = DESAFIOS.get(id);
  if (!d) { prueba(`${id}: existe`, false); return; }
  prueba(`${id}: ${d.respuesta} = ${esperado}`, Math.abs(d.respuesta - esperado) <= tol * Math.max(1, Math.abs(esperado)));
  prueba(`${id}: el lector acepta la respuesta`, cerca(d.respuesta, d.respuesta, d.tol));
  (d.trampas || []).forEach(t => prueba(`${id}: trampa ${t.valor} no se confunde`, !cerca(t.valor, d.respuesta, d.tol)));
}
const fase = (j, f) => `${j}/${f}`;

/* ------------------------------------------------------------ saltos 0–7 */

respuesta('r0-d1', 1 / 0.25); respuesta('r0-d2', Math.exp(-0.25 * 2)); respuesta('r0-d3', 0.6 * 0.25); respuesta('r0-d4', 4 + 2); respuesta('r0-d5', 1 - Math.exp(-0.02 * 5));
{
  const P1 = [[0.9, 0.1], [0.2, 0.8]], P2 = mul(P1, P1);
  respuesta('r1-d1', P2[0][1]); respuesta('r1-d2', P2[0][0]);
  const Q1 = [[0.95, 0.04, 0.01], [0.10, 0.80, 0.10], [0, 0, 1]];
  respuesta('r1-d3', mul(Q1, Q1)[0][2]); respuesta('r1-d5', 1);
}
{
  const d = DESAFIOS.get('r2-d1');
  prueba('r2-d1: G desde (λ, p)', JSON.stringify(d.respuesta) === JSON.stringify([[-0.05, 0.05, 0], [0.05 * 0 + 0.15 * 2 / 3, -0.15, 0.15 / 3], [0, 0, 0]].map(f => f.map(x => Math.round(x * 1e6) / 1e6))));
  respuesta('r2-d2', 0.06 / (0.02 + 0.06 + 0.02)); respuesta('r2-d3', 48 / 1200); respuesta('r2-d4', 90 / 1200); respuesta('r2-d5', 0.04 / 365);
}
{
  const G = [[-0.2, 0.2], [1.2, -1.2]];
  respuesta('r3-d1', expm(G, 1)[0][1]); respuesta('r3-d2', estacionaria(G)[1]); respuesta('r3-d4', expm(G, 0.5)[1][0]);
  respuesta('r3-d5', -2); respuesta('r3-d7', 1 / 1.4);
}
respuesta('r4-d1', 10); respuesta('r4-d2', 4 / 10); respuesta('r4-d3', 1 - 0.8); respuesta('r4-d4', 0.8 / 0.2);
respuesta('r4-d5', estacionaria([[-3, 3, 0], [2, -5, 3], [0, 2, -2]])[2]);
{
  respuesta('r5-d1', 10 * Math.exp(0.5 * 4)); respuesta('r5-d2', Math.log(2) / 0.5);
  respuesta('r5-d3', 3 * Math.exp(-2) * (1 - Math.exp(-1)) ** 2); respuesta('r5-d4', Math.exp(-0.5 * 10));
  respuesta('r5-d5', 1 / (5 * 0.1)); let H = 0; for (let k = 1; k <= 5; k++) H += 1 / (0.1 * k); respuesta('r5-d6', H); respuesta('r5-d7', 5 / 0.1);
}
{
  const m = resolver([[0.05, -0.05], [-0.10, 0.15]], [1, 1]);
  respuesta('r6-d2', 2 / 3); respuesta('r6-d3', m[0]); respuesta('r6-d4', 1 / (1 / 3));
  prueba('r6: m_HY = 60', Math.abs(m[1] - 60) < 1e-9);
}
{
  const G = [[-0.2, 0.2], [1.2, -1.2]], pi = estacionaria(G);
  respuesta('r7-d1', pi[1]); respuesta('r7-d2', 10 * pi[0] * 0.2);
  const G3 = [[-0.5, 0.4, 0.1], [0.5, -1, 0.5], [0.2, 0.8, -1]];
  respuesta('r7-d3', estacionaria(G3)[0]);
  respuesta('r7-d4', (0.5 / 1) / (0.5 / 1 + 0.5 / 4)); respuesta('r7-d5', P(2, 3));
  const p3 = estacionaria(G3);
  prueba('r7-d3: el porqué cita π = (10/23, 8/23, 5/23)', Math.abs(p3[0] - 10 / 23) < 1e-12 && Math.abs(p3[1] - 8 / 23) < 1e-12 && Math.abs(p3[2] - 5 / 23) < 1e-12, p3.join(', '));
}
/* Ningún desafío numérico de la mesa quedó sin revisar. */
{
  const revisados = new Set(['r0-d1', 'r0-d2', 'r0-d3', 'r0-d4', 'r0-d5', 'r1-d1', 'r1-d2', 'r1-d3', 'r1-d5', 'r2-d2', 'r2-d3', 'r2-d4', 'r2-d5',
    'r3-d1', 'r3-d2', 'r3-d4', 'r3-d5', 'r3-d7', 'r4-d1', 'r4-d2', 'r4-d3', 'r4-d4', 'r4-d5', 'r5-d1', 'r5-d2', 'r5-d3', 'r5-d4', 'r5-d5', 'r5-d6', 'r5-d7',
    'r6-d2', 'r6-d3', 'r6-d4', 'r7-d1', 'r7-d2', 'r7-d3', 'r7-d4', 'r7-d5']);
  NIVELES.filter(n => n.mundo === 'riesgo').forEach(n => n.bloques.filter(b => b.t === 'reto' && b.tipo === 'numero')
    .forEach(b => prueba(`${b.id}: revisado aquí`, revisados.has(b.id))));
}

/* ------------------------------------------------------------ jefes */

function jf(j, f, esperado, tol = 1e-6) { respuesta(fase(j, f), esperado, tol); }

/* Rincón 145. */
jf('j-145', 'f4', P(2, 2)); jf('j-145', 'f5', Math.exp(-1)); jf('j-145', 'bonus', 6);
['f1', 'f2', 'f3'].forEach(f => prueba(`j-145/${f}: correcta la primera`, DESAFIOS.get(fase('j-145', f)).correcta === 0));
{
  let dos = 0; const R = 200000;
  for (let k = 0; k < R; k++) { let t = ex(10), x = 0; while (t < 1) { if (rng() < 0.2) x++; t += ex(10); } if (x === 2) dos++; }
  sim('j-145: P(X_1 − X_0 = 2) con marcas', dos / R, P(2, 2), 0.004);
}

/* Expansión y recesión. */
{
  const G = [[-0.2, 0.2], [1.2, -1.2]], pi = estacionaria(G);
  prueba('j-recesion/f1: G', JSON.stringify(DESAFIOS.get('j-recesion/f1').respuesta) === JSON.stringify(G));
  jf('j-recesion', 'f2', expm(G, 1)[0][1]); jf('j-recesion', 'f3', pi[1]); jf('j-recesion', 'f4', 10 * pi[0] * 0.2);
  jf('j-recesion', 'f5', Math.exp(-1.2 * 0.5)); jf('j-recesion', 'bonus', expm(G, 2)[0][0]);
  const tr = trayectoria(G, 0, 200000);
  const occ = ocupacion(tr, 2);
  let entradas = 0; for (let k = 1; k < tr.x.length; k++) if (tr.x[k] === 1) entradas++;
  sim('j-recesion: fracción del tiempo en R', occ[1], 1 / 7, 0.005);
  sim('j-recesion: recesiones por década', 10 * entradas / tr.T, 10 * pi[0] * 0.2, 0.03);
  let n = 0, si = 0;
  for (let k = 0; k < 100000; k++) { const t = trayectoria(G, 0, 1); n++; if (estado(t, 1) === 1) si++; }
  sim('j-recesion: p_ER(1)', si / n, expm(G, 1)[0][1], 0.004);
}

/* El inventario. */
{
  const G = [[-3, 3, 0, 0, 0], [2, -5, 3, 0, 0], [0, 2, -5, 3, 0], [0, 0, 2, -5, 3], [0, 0, 0, 2, -2]];
  prueba('j-inventario/f1: G', JSON.stringify(DESAFIOS.get('j-inventario/f1').respuesta) === JSON.stringify(G));
  const pi = estacionaria(G);
  jf('j-inventario', 'f2', 3 / 5); jf('j-inventario', 'f3', pi[4]); jf('j-inventario', 'f4', pi.reduce((s, p, k) => s + p * (k - 2), 0));
  const m = resolver([[3, -3, 0, 0], [-2, 5, -3, 0], [0, -2, 5, -3], [0, 0, -2, 5]], [1, 1, 1, 1]);
  jf('j-inventario', 'f5', m[2]); jf('j-inventario', 'bonus', 1 - pi[0] - pi[4]);
  const tr = trayectoria(G, 2, 100000);
  sim('j-inventario: fracción en +2', ocupacion(tr, 5)[4], pi[4], 0.006);
  let suma = 0; const R = 40000;
  for (let k = 0; k < R; k++) { let e = 2, t = 0; while (e !== 4) { const l = -G[e][e]; t += ex(l); e = rng() < G[e][e + 1] / l ? e + 1 : e - 1; } suma += t; }
  sim('j-inventario: tiempo de 0 a +2', suma / R, m[2], 0.03);
}

/* SVB: Yule. */
{
  jf('j-svb', 'f1', 10 * Math.exp(5)); jf('j-svb', 'f2', Math.sqrt(10 * Math.exp(10) * (1 - Math.exp(-5))));
  jf('j-svb', 'f3', Math.exp(-5)); jf('j-svb', 'f4', 2 * Math.log(2));
  let T = 0; for (let n = 10; n < 1000; n++) T += 1 / (0.5 * n); jf('j-svb', 'f5', T);
  jf('j-svb', 'bonus', Math.sqrt((1 - Math.exp(-5)) / 10));
  /* Simulación: media y varianza a las 4 horas (k = 10, λ = 0,5). */
  const R = 20000, xs = [];
  for (let k = 0; k < R; k++) { let n = 10, t = ex(0.5 * n); while (t < 4) { n++; t += ex(0.5 * n); } xs.push(n); }
  const mx = xs.reduce((s, x) => s + x, 0) / R, vx = xs.reduce((s, x) => s + (x - mx) ** 2, 0) / (R - 1);
  sim('Yule: E(X_4)', mx, 10 * Math.exp(2), 0.6);
  sim('Yule: Var(X_4)', vx, 10 * Math.exp(4) * (1 - Math.exp(-2)), 20);
  let suma = 0; for (let k = 0; k < 3000; k++) { let t = 0; for (let n = 10; n < 1000; n++) t += ex(0.5 * n); suma += t; }
  sim('Yule: tiempo de 10 a 1000', suma / 3000, T, 0.05);
}

/* La canasta. */
{
  jf('j-cartera', 'f1', 2); jf('j-cartera', 'f2', Math.exp(-0.5)); let H = 0; for (let k = 1; k <= 5; k++) H += 1 / (0.1 * k);
  jf('j-cartera', 'f3', H); jf('j-cartera', 'f4', 50); jf('j-cartera', 'f5', 1 / 0.3); jf('j-cartera', 'bonus', 0.2);
  let area = 0, fin = 0; const R = 60000;
  for (let r = 0; r < R; r++) { const vidas = Array.from({ length: 5 }, () => ex(0.1)); area += vidas.reduce((s, x) => s + x, 0); fin += Math.max(...vidas); }
  sim('canasta: área = suma de vidas', area / R, 50, 0.4);
  sim('canasta: el último impago', fin / R, H, 0.25);
}

/* El ángel caído. */
{
  const m = resolver([[0.05, -0.05], [-0.10, 0.15]], [1, 1]);
  jf('j-angel', 'f1', 20); jf('j-angel', 'f2', 1 / 3); jf('j-angel', 'f3', 0.05 / 12); jf('j-angel', 'f4', m[0]); jf('j-angel', 'f5', 3);
  jf('j-angel', 'bonus', expm(G_TRES, 1)[0][1], 1e-6);
  prueba('j-angel: el porqué de (c) cita el exacto 0,00414', Math.abs(expm(G_TRES, 1 / 12)[1][2] - 0.00414) < 5e-6);
  let suma = 0, caidas = 0; const R = 40000;
  for (let r = 0; r < R; r++) { const tr = trayectoria(G_TRES, 0, Infinity); suma += tr.t[tr.t.length - 1]; caidas += tr.x.filter(x => x === 1).length; }
  sim('ángel: tiempo medio hasta el impago', suma / R, 80, 1.2);
  sim('ángel: caídas a HY', caidas / R, 3, 0.05);
}

/* El motor de calce. */
{
  jf('j-motor', 'f1', 0.1); jf('j-motor', 'f2', 9); jf('j-motor', 'f3', 0.9 ** 11); jf('j-motor', 'f4', 99); jf('j-motor', 'bonus', 10);
  prueba('j-motor/f5: sin estacionaria con ρ ≥ 1', DESAFIOS.get('j-motor/f5').correcta === 0);
  prueba('j-motor: es secreto', jefe('j-motor').secreto === true);
  /* M/M/1 simulada: fracción vacía y media. */
  let t = 0, n = 0, vacio = 0, area = 0;
  for (let k = 0; k < 2000000; k++) { const l = 0.9 + (n > 0 ? 1 : 0), w = ex(l); if (n === 0) vacio += w; area += n * w; t += w; n += rng() < 0.9 / l ? 1 : -1; }
  sim('M/M/1: fracción vacía', vacio / t, 0.1, 0.01);
  sim('M/M/1: número medio', area / t, 9, 0.6);
}

/* ------------------------------------------------------------ comité */

{
  const r = azar(41);
  for (let k = 0; k < 4000; k++) {
    const q = preguntaRiesgo(r);
    prueba(`comité ${k} (${q.tipo}): respuesta finita`, Number.isFinite(q.respuesta));
    if (q.muestra) prueba(`comité ${k} (${q.tipo}): la muestra «${q.muestra}» se lee igual`, cerca(leerNumero(q.muestra), q.respuesta));
  }
  TIPOS_RIESGO.forEach(t => prueba(`comité: tipo ${t}`, preguntaRiesgo(azar(3), t).tipo === t));
  /* Algunos tipos, recalculados desde su enunciado. */
  const nums = s => [...s.matchAll(/-?\d+(?:\{,\}\d+)?/g)].map(m => Number(m[0].replace('{,}', '.')));
  for (let k = 0; k < 300; k++) {
    const rr = azar(1000 + k);
    const a = preguntaRiesgo(rr, 'dos-pi'), x = nums(a.md);
    prueba(`comité dos-pi ${k}`, Math.abs(a.respuesta - x[0] / (x[0] + x[1])) < 1e-9, a.md);
    const b = preguntaRiesgo(rr, 'primer-paso'), y = nums(b.md);
    prueba(`comité primer-paso ${k}`, Math.abs(b.respuesta - (1 / y[0] + 1 / y[1])) < 1e-9, b.md);
  }
}

/* ------------------------------------------------------------ figuras y música */

prueba('escalera: G es generador', G_NOTAS.every((f, i) => f.every((x, j) => i === j || x >= 0) && Math.abs(f.reduce((s, x) => s + x, 0)) < 1e-12));
prueba('escalera: D absorbente y alcanzable', G_NOTAS[6].every(x => x === 0) && expm(G_NOTAS, 500).every((f, i) => i === 6 || f[6] > 0.5));
{
  const m = tiemposAbsorcion(G_TRES);
  prueba('figura absorción: m = (80, 60, 0)', Math.abs(m[0] - 80) < 1e-9 && Math.abs(m[1] - 60) < 1e-9 && m[2] === 0);
  const mE = tiemposAbsorcion(G_NOTAS), mE2 = resolver(G_NOTAS.slice(0, 6).map(f => f.slice(0, 6).map(x => -x)), new Array(6).fill(1));
  prueba('figura absorción: la escalera contra un resolvedor propio', mE.slice(0, 6).every((x, i) => Math.abs(x - mE2[i]) < 1e-6));
}
Object.entries(CADENAS_ST).forEach(([k, c]) => {
  const psi = estacionariaSaltos(c.G), pi = estacionaria(c.G), lam = c.G.map((f, i) => -f[i]);
  const z = psi.reduce((s, p, i) => s + p / lam[i], 0);
  prueba(`saltos-tiempo ${k}: π ∝ ψ/λ`, pi.every((p, i) => Math.abs(p - psi[i] / lam[i] / z) < 1e-9));
});
prueba('ciclo: ψ = (½, ½)', estacionariaSaltos(CADENAS_ST.ciclo.G).every(p => Math.abs(p - 0.5) < 1e-12));
{
  const piV = REGIMEN.mediaVolatil / (REGIMEN.mediaCalma + REGIMEN.mediaVolatil);
  const G = [[-1 / REGIMEN.mediaCalma, 1 / REGIMEN.mediaCalma], [1 / REGIMEN.mediaVolatil, -1 / REGIMEN.mediaVolatil]];
  prueba('música de la mesa: π_volátil = 15/55', Math.abs(estacionaria(G)[1] - piV) < 1e-12 && Math.abs(piV - 15 / 55) < 1e-12);
}

console.log(`  ${mal ? '✗' : '✓'} riesgo: ${ok} comprobaciones, ${mal} fallos`);
process.exit(mal ? 1 : 0);
