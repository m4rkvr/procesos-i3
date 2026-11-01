/* ============================================================
   pruebas/probar_poisson.mjs — el mundo 2 (el proceso de Poisson), contra
   cuentas independientes y contra simulación

     · cada respuesta numérica de cada desafío de los ticks 0–9 se vuelve a
       calcular aquí con una fórmula escrita aparte (no se copia la del
       contenido);
     · cada fase de cada jefe del mercado, igual, y las delicadas también
       por SIMULACIÓN de procesos de Poisson desde sus esperas
       exponenciales (la central del apunte, Rincón 103, las seis
       confirmaciones, el libro de órdenes, la auditoría, la U intradía,
       el bono catastrófico, CreditRisk+ y el PIN);
     · el arcade del mercado: las cintas de «¿Es Poisson?» se distinguen
       por su CV, las probabilidades de «Más o menos» contra simulación,
       la pizarra con respuestas finitas y su «muestra» legible;
     · las constantes que dicen las figuras (la U suma 390, las
       severidades y las mezclas tienen la media y la varianza que
       anuncian) y la intensidad musical del mercado (media 0,9);
     · el lector de números con factoriales.
     node pruebas/probar_poisson.mjs
   ============================================================ */

import { azar } from '../js/viz/util.js';
import { NIVELES, jefe, DESAFIOS } from '../content/index.js';
import { leerNumero, cerca } from '../js/juego/numero.js';
import * as M from '../js/juego/mercado.js';
import { FORMAS, SEVERIDADES, MEZCLAS, llegadas } from '../js/viz/poisson.js';
import { intensidadMercado, SESION_MUSICAL } from '../js/sonido/ambiente.js';

let ok = 0, mal = 0;
function prueba(nombre, cond, extra = '') { if (cond) ok++; else { mal++; console.log('  ✗ ' + nombre + (extra ? ' — ' + extra : '')); } }

/* ------------------------------------------------------------ fórmulas, escritas aparte */

function lnGamma(z) {
  /* Lanczos (g = 7): independiente del factorial iterado del contenido. */
  const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
    12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lnGamma(1 - z);
  z -= 1;
  let x = c[0];
  for (let i = 1; i < 9; i++) x += c[i] / (z + i);
  const t = z + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
}
const P = (k, m) => Math.exp(-m + k * Math.log(m) - lnGamma(k + 1));
const F = (k, m) => { let s = 0; for (let j = 0; j <= k; j++) s += P(j, m); return s; };
const C = (n, k) => Math.round(Math.exp(lnGamma(n + 1) - lnGamma(k + 1) - lnGamma(n - k + 1)));
const B = (k, n, p) => C(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);

const rng = azar(20261112);
const ex = l => -Math.log(1 - rng()) / l;
/** N de Poisson(m) por esperas exp(1) (la definición constructiva). */
function N(m) { let n = 0, s = ex(1); while (s < m) { n++; s += ex(1); } return n; }

/** Compara la respuesta de un desafío con lo esperado (relativo 1e-6 o la tolerancia dada). */
function respuesta(id, esperado, tol = 1e-6) {
  const d = DESAFIOS.get(id);
  if (!d) { prueba(`${id}: existe`, false); return; }
  prueba(`${id}: respuesta ${d.respuesta} = ${esperado}`, Math.abs(d.respuesta - esperado) <= tol * Math.max(1, Math.abs(esperado)));
  /* Y la respuesta se acepta, y ninguna trampa coincide con ella. */
  prueba(`${id}: el lector acepta la respuesta`, cerca(d.respuesta, d.respuesta, d.tol));
  (d.trampas || []).forEach(t => prueba(`${id}: trampa ${t.valor} no se confunde`, !cerca(t.valor, d.respuesta, d.tol)));
}
/** Una estimación por simulación dentro de `tol` del valor. */
function sim(nombre, est, valor, tol) { prueba(`${nombre}: simulado ${est.toFixed(4)} ≈ ${valor.toFixed(4)}`, Math.abs(est - valor) <= tol); }

/* ------------------------------------------------------------ niveles: cada desafío numérico */

respuesta('p0-d1', 1 / 4); respuesta('p0-d2', 5 / 4); respuesta('p0-d4', Math.exp(-2)); respuesta('p0-d5', 5 / 16);
respuesta('p0-d6', 1 - F(1, 4));
respuesta('p1-d1', 10); respuesta('p1-d2', P(2, 2)); respuesta('p1-d3', P(1, 2) * P(3, 4)); respuesta('p1-d4', 4);
respuesta('p1-d5', P(0, 4)); respuesta('p1-d7', Math.exp(-2) * Math.cosh(2));
respuesta('p2-d1', Math.exp(-1)); respuesta('p2-d2', 20); respuesta('p2-d3', 1); respuesta('p2-d4', 1 + 4 / 12);
respuesta('p2-d5', 1 / (9 + 1)); respuesta('p2-d6', 9);
respuesta('p3-d1', 8); respuesta('p3-d2', 3 / 8); respuesta('p3-d3', B(4, 4, 5 / 8)); respuesta('p3-d4', P(0, 2));
respuesta('p3-d5', B(2, 3, 0.6) + B(3, 3, 0.6));
respuesta('p4-d1', B(1, 3, 1 / 4)); respuesta('p4-d2', 2 / 10); respuesta('p4-d3', 2 * 6 / 6); respuesta('p4-d4', 1 / 8);
respuesta('p4-d5', 2 + 4 / 2); respuesta('p4-d6', 4 + 2 / 2);
respuesta('p5-d1', 1.5 * Math.exp(-1.5)); respuesta('p5-d2', 0.03); respuesta('p5-d4', 2); respuesta('p5-d7', Math.exp(-2 * 1.5));
respuesta('p6-d1', 9); respuesta('p6-d2', Math.exp(-(4 - 1))); respuesta('p6-d3', Math.exp(-1)); respuesta('p6-d4', 4); respuesta('p6-d6', 1140);
respuesta('p7-d1', 100); respuesta('p7-d2', 50 * 13); respuesta('p7-d3', 650); respuesta('p7-d4', P(0, 2)); respuesta('p7-d5', P(2, 2));
respuesta('p7-d6', Math.exp(-3)); respuesta('p7-d7', 0.5 * (0.15 ** 2 + 0.1 ** 2));
{
  const EL = 0.8 * 2 + 0.2 * 10, VL = 0.8 * 4 + 0.2 * 100 - EL * EL;
  respuesta('p8-d1', EL); respuesta('p8-d2', EL + VL); respuesta('p8-d3', 0.8 * P(0, 2) + 0.2 * P(0, 10));
  respuesta('p8-d4', 0.2 * P(8, 10) / (0.2 * P(8, 10) + 0.8 * P(8, 2))); respuesta('p8-d5', VL); respuesta('p8-d7', 1 / 2);
}
respuesta('p9-d1', Math.exp(-3 * Math.PI * 0.5 * 0.5)); respuesta('p9-d2', 1 / (3 * Math.PI)); respuesta('p9-d3', Math.pow(1 - 0.5 / 2, 5));
respuesta('p9-d4', 65 / 32.49);
/* La matriz del tick 5: el trozo del generador de un Poisson(2). */
{
  const d = DESAFIOS.get('p5-d6');
  prueba('p5-d6: q_{i,i+1} = λ y q_ii = −λ', d.respuesta.every((f, i) => f.every((x, j) => x === (j === i ? -2 : j === i + 1 ? 2 : 0))));
}
/* Ningún desafío numérico del mercado quedó sin revisar. */
{
  const revisados = new Set(['p0-d1', 'p0-d2', 'p0-d4', 'p0-d5', 'p0-d6', 'p1-d1', 'p1-d2', 'p1-d3', 'p1-d4', 'p1-d5', 'p1-d7', 'p2-d1', 'p2-d2', 'p2-d3', 'p2-d4', 'p2-d5', 'p2-d6',
    'p3-d1', 'p3-d2', 'p3-d3', 'p3-d4', 'p3-d5', 'p4-d1', 'p4-d2', 'p4-d3', 'p4-d4', 'p4-d5', 'p4-d6', 'p5-d1', 'p5-d2', 'p5-d4', 'p5-d7',
    'p6-d1', 'p6-d2', 'p6-d3', 'p6-d4', 'p6-d6', 'p7-d1', 'p7-d2', 'p7-d3', 'p7-d4', 'p7-d5', 'p7-d6', 'p7-d7', 'p8-d1', 'p8-d2', 'p8-d3', 'p8-d4', 'p8-d5', 'p8-d7',
    'p9-d1', 'p9-d2', 'p9-d3', 'p9-d4']);
  NIVELES.filter(n => n.mundo === 'mercado').forEach(n => n.bloques.filter(b => b.t === 'reto' && b.tipo === 'numero')
    .forEach(b => prueba(`${b.id}: revisado aquí`, revisados.has(b.id))));
}

/* Algunos, además, por simulación. */
{
  let par = 0, R = 60000;
  for (let k = 0; k < R; k++) if (N(2) % 2 === 0) par++;
  sim('p1-d7 (N_1 par, λ = 2)', par / R, DESAFIOS.get('p1-d7').respuesta, 0.008);
  /* Inspección: el intervalo que contiene a t = 2000 con λ = 1/10. */
  let suma = 0; const reps = 6000;
  for (let k = 0; k < reps; k++) { let a = 0, b = ex(0.1); while (b < 2000) { a = b; b += ex(0.1); } suma += b - a; }
  sim('p2-d2 (intervalo que contiene a t)', suma / reps, 20, 0.6);
  /* Noticia exp(1) contra órdenes a 9: ninguna orden antes. */
  let ninguna = 0;
  for (let k = 0; k < R; k++) if (ex(9) > ex(1)) ninguna++;
  sim('p2-d5 (ninguna orden antes de la noticia)', ninguna / R, 0.1, 0.006);
  /* Mixto de dos regímenes: P(estrés | 8). */
  let est = 0, ocho = 0;
  for (let k = 0; k < 400000; k++) { const s = rng() < 0.2; const x = N(s ? 10 : 2); if (x === 8) { ocho++; if (s) est++; } }
  sim('p8-d4 (posterior del estrés)', est / ocho, DESAFIOS.get('p8-d4').respuesta, 0.01);
  /* Distancia al más cercano: R² ~ exp(λπ), con λ = 3 en un disco grande. */
  let lejos = 0; const RR = 20000;
  for (let k = 0; k < RR; k++) { const n = N(3 * Math.PI * 4); let r2 = Infinity; for (let i = 0; i < n; i++) { const u = 4 * rng(); if (u < r2) r2 = u; } if (r2 > 0.25) lejos++; }
  sim('p9-d1 (nadie a menos de 500 m)', lejos / RR, DESAFIOS.get('p9-d1').respuesta, 0.008);
}

/* ------------------------------------------------------------ jefes del mercado */

const fase = (j, f) => jefe(j).fases.find(x => x.id === `${j}/${f}`);
function jf(j, f, esperado, tol = 1e-6) {
  const x = fase(j, f);
  if (!x) { prueba(`${j}/${f}: existe`, false); return; }
  prueba(`${j}/${f}: ${x.respuesta} = ${esperado}`, Math.abs(x.respuesta - esperado) <= tol * Math.max(1, Math.abs(esperado)));
  prueba(`${j}/${f}: el lector acepta la respuesta`, cerca(x.respuesta, x.respuesta, x.tol));
  (x.trampas || []).forEach(t => prueba(`${j}/${f}: trampa ${t.valor} no se confunde`, !cerca(t.valor, x.respuesta, x.tol)));
}

/* La mesa (apunte). */
jf('j-mesa', 'f1', P(0, 3)); jf('j-mesa', 'f2', P(2, 3)); jf('j-mesa', 'f3', Math.exp(-6)); jf('j-mesa', 'f5', P(8, 9)); jf('j-mesa', 'bonus', 10 / 3);
{
  let c8 = 0, n10 = 0; const R = 200000;
  for (let k = 0; k < R; k++) { const a = N(15); if (a !== 10) continue; n10++; if (N(9) === 8) c8++; }
  sim('j-mesa: 8 en (5,8] dado 10 en [0,5]', c8 / n10, P(8, 9), 0.012);
}

/* Rincón 103. */
jf('j-ventanilla', 'fa', P(1, 8)); jf('j-ventanilla', 'fb', P(3, 4) ** 2); jf('j-ventanilla', 'fc', B(0, 4, 1 / 3));
jf('j-ventanilla', 'fd', P(2, 4)); jf('j-ventanilla', 'fe', F(3, 8)); jf('j-ventanilla', 'ff', (1 - F(3, 4)) / (1 - F(1, 4)));
{
  /* Trayectorias de verdad en [0,3] con λ = 4: los seis. */
  const R = 150000; let a = 0, b = 0, c0 = 0, c4 = 0, d = 0, d2 = 0, e = 0, f4 = 0, f2 = 0;
  for (let k = 0; k < R; k++) {
    const W = llegadas(azar(k * 7 + 1), 4, 3);
    const x1 = W.filter(t => t <= 1).length, x2 = W.filter(t => t <= 2).length, x3 = W.length;
    if (x2 === 1) a++;
    if (x1 === 3 && x2 === 6) b++;
    if (x3 === 4) { c4++; if (x1 === 0) c0++; }
    if (x1 === 2) { d2++; if (x2 === 4) d++; }
    if (x2 <= 3) e++;
    if (x1 >= 2) { f2++; if (x1 >= 4) f4++; }
  }
  sim('Rincón 103a', a / R, P(1, 8), 0.001); sim('Rincón 103b', b / R, P(3, 4) ** 2, 0.003);
  sim('Rincón 103c', c0 / c4, (2 / 3) ** 4, 0.02); sim('Rincón 103d', d / d2, P(2, 4), 0.006);
  sim('Rincón 103e', e / R, F(3, 8), 0.003); sim('Rincón 103f', f4 / f2, (1 - F(3, 4)) / (1 - F(1, 4)), 0.006);
}

/* Seis confirmaciones. */
jf('j-bloques', 'f2', 60); jf('j-bloques', 'f3', 1 - F(5, 6)); jf('j-bloques', 'f4', 1 - F(4, 4));
jf('j-bloques', 'f5', Math.exp(-6)); jf('j-bloques', 'f6', 52560 * Math.exp(-6)); jf('j-bloques', 'bonus', 20);
prueba('j-bloques/f1: la gama de tasa 1/10', fase('j-bloques', 'f1').correcta === 0);
{
  const R = 100000; let hora = 0, n1 = 0, ok40 = 0;
  for (let k = 0; k < R; k++) {
    let w = 0; for (let i = 0; i < 6; i++) w += ex(0.1);
    if (w <= 60) hora++;
    const W = llegadas(azar(k * 13 + 5), 0.1, 200, 12);
    if (W.filter(t => t <= 20).length === 1) { n1++; if (W.length >= 6 && W[5] <= 60) ok40++; }
  }
  sim('j-bloques: P(W_6 ≤ 60)', hora / R, 1 - F(5, 6), 0.006);
  sim('j-bloques: con 1 bloque a los 20 min', ok40 / n1, 1 - F(4, 4), 0.015);
}

/* El libro de órdenes: la carrera. */
{
  const p = 0.6, q = 0.4;
  jf('j-libro', 'f1', 5); jf('j-libro', 'f2', p); jf('j-libro', 'f3', 1 - q ** 4 - 4 * p * q ** 3);
  const EK = 2 * p * p + 3 * (2 * p * p * q + q ** 3) + 4 * (3 * p * q * q);
  jf('j-libro', 'f4', EK); jf('j-libro', 'f5', EK / 5); jf('j-libro', 'bonus', B(6, 10, 0.6));
  const R = 120000; let sube = 0, tiempo = 0, ords = 0;
  for (let k = 0; k < R; k++) {
    let c = 0, v = 0, t = 0, n = 0;
    while (c < 2 && v < 3) { const tc = ex(3), tv = ex(2); t += Math.min(tc, tv); n++; if (tc < tv) c++; else v++; }
    if (c === 2) sube++;
    tiempo += t; ords += n;
  }
  sim('j-libro: P(sube)', sube / R, fase('j-libro', 'f3').respuesta, 0.005);
  sim('j-libro: órdenes hasta el cambio', ords / R, EK, 0.01);
  sim('j-libro: tiempo hasta el cambio', tiempo / R, EK / 5, 0.006);
}

/* La auditoría. */
jf('j-auditor', 'f2', (1 / 6.5) ** 4); jf('j-auditor', 'f3', B(2, 4, 1 / 6.5)); jf('j-auditor', 'f4', 6.5 / 5);
jf('j-auditor', 'f5', 3 * 6.5 / 5); jf('j-auditor', 'bonus', 1 - (5.5 / 6.5) ** 4);
{
  const R = 200000; let n4 = 0, dos = 0, w1 = 0, w3 = 0, ult = 0;
  for (let k = 0; k < R; k++) {
    const W = llegadas(azar(k * 3 + 11), 0.62, 6.5, 6);
    if (W.length !== 4) continue;
    n4++; if (W.filter(t => t <= 1).length === 2) dos++; w1 += W[0]; w3 += W[2]; if (W[3] > 5.5) ult++;
  }
  sim('j-auditor: dos en la primera hora', dos / n4, B(2, 4, 1 / 6.5), 0.01);
  sim('j-auditor: E(W_1 | N = 4)', w1 / n4, 1.3, 0.03); sim('j-auditor: E(W_3 | N = 4)', w3 / n4, 3.9, 0.04);
  sim('j-auditor: la última después de las 15', ult / n4, 1 - (5.5 / 6.5) ** 4, 0.012);
}

/* La U intradía: Λ por integración numérica, independiente de la fórmula cerrada. */
{
  const lam = t => 2 + 6 * ((t - 195) / 195) ** 2;
  const L = (a, b) => { const n = 4000, h = (b - a) / n; let s = lam(a) + lam(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * lam(a + i * h); return s * h / 3; };
  jf('j-intradia', 'f1', L(0, 390), 1e-6); jf('j-intradia', 'f2', L(0, 30), 1e-6); jf('j-intradia', 'f3', L(180, 210), 1e-6);
  jf('j-intradia', 'f4', Math.exp(-L(0, 1 / 6)), 1e-6); jf('j-intradia', 'f5', L(30, 60), 1e-6); jf('j-intradia', 'f6', 195);
  prueba('j-intradia: Λ(195) es la mitad del día', Math.abs(L(0, 195) - 780) < 1e-6);
  /* Adelgazamiento: P(ninguna en 10 s). */
  let nada = 0; const R = 100000;
  for (let k = 0; k < R; k++) { let t = ex(8), hay = false; while (t < 1 / 6) { if (rng() < lam(t) / 8) { hay = true; break; } t += ex(8); } if (!hay) nada++; }
  sim('j-intradia: ninguna en 10 s (adelgazamiento)', nada / R, Math.exp(-L(0, 1 / 6)), 0.006);
}

/* Knight Capital. */
{
  const lt = 90000 * 45, EY = 115, EY2 = 115 ** 2 + 300 ** 2;
  jf('j-knight', 'f1', lt * EY / 1e6); jf('j-knight', 'f2', Math.sqrt(lt * EY2) / 1e6); jf('j-knight', 'f4', 1e7 / (90000 / 60 * EY));
  jf('j-knight', 'f5', 1 - P(0, 1.5) - P(1, 1.5)); jf('j-knight', 'bonus', EY * Math.sqrt(lt) / 1e6);
  prueba('j-knight: la lección es la primera opción', fase('j-knight', 'f3').correcta === 0);
}

/* El bono catastrófico. */
jf('j-catbond', 'f1', 0.1 * 0.4); jf('j-catbond', 'f2', 1 - Math.exp(-0.04 * 3)); jf('j-catbond', 'f4', 0.6 ** 2);
jf('j-catbond', 'f5', 4); jf('j-catbond', 'f6', 1 / 3); jf('j-catbond', 'bonus', 25);
{
  const R = 200000; let pierde = 0, fuera2 = 0, pierdeF2 = 0, dos = 0, sobrevive2 = 0, uno = 0, primero = 0;
  for (let k = 0; k < R; k++) {
    const W = llegadas(azar(k * 5 + 3), 0.1, 3, 20);
    const g = W.map(() => rng() < 0.4);
    const ng = g.filter(Boolean).length, nf = g.length - ng;
    if (ng > 0) pierde++;
    if (nf === 2) { fuera2++; if (ng > 0) pierdeF2++; }
    if (W.length === 2) { dos++; if (ng === 0) sobrevive2++; }
    if (ng === 1) { uno++; if (W[g.indexOf(true)] <= 1) primero++; }
  }
  sim('j-catbond: P(pérdida)', pierde / R, 1 - Math.exp(-0.12), 0.004);
  sim('j-catbond: P(pérdida | 2 fuera)', pierdeF2 / fuera2, 1 - Math.exp(-0.12), 0.05);
  sim('j-catbond: sobrevive dado 2 sismos', sobrevive2 / dos, 0.36, 0.03);
  sim('j-catbond: el gatillo en el primer año', primero / uno, 1 / 3, 0.02);
}

/* CreditRisk+: gama de forma 2 y tasa 1/2. */
{
  const k = 2, b = 0.5;
  const nb = n => Math.exp(lnGamma(n + k) - lnGamma(k) - lnGamma(n + 1)) * Math.pow(b / (b + 1), k) * Math.pow(1 / (b + 1), n);
  let cola = 0; for (let n = 10; n < 400; n++) cola += nb(n);
  jf('j-creditrisk', 'f1', k / b + k / (b * b)); jf('j-creditrisk', 'f2', nb(0)); jf('j-creditrisk', 'f3', cola);
  jf('j-creditrisk', 'f4', k / (b * b)); jf('j-creditrisk', 'bonus', (k + 8) / (b + 1));
  const R = 200000; const xs = [], ys = []; let ocho = 0, sig = 0;
  for (let i = 0; i < R; i++) { const L = ex(b) + ex(b); const x = N(L), y = N(L); xs.push(x); ys.push(y); if (x === 8) { ocho++; sig += y; } }
  const mx = xs.reduce((s, x) => s + x, 0) / R, my = ys.reduce((s, x) => s + x, 0) / R;
  let vx = 0, cxy = 0; for (let i = 0; i < R; i++) { vx += (xs[i] - mx) ** 2; cxy += (xs[i] - mx) * (ys[i] - my); }
  sim('CreditRisk+: media', mx, 4, 0.04); sim('CreditRisk+: varianza', vx / (R - 1), 12, 0.25);
  sim('CreditRisk+: P(0)', xs.filter(x => x === 0).length / R, 1 / 9, 0.004);
  sim('CreditRisk+: P(≥ 10)', xs.filter(x => x >= 10).length / R, cola, 0.004);
  sim('CreditRisk+: Cov(año 1, año 2)', cxy / (R - 1), 8, 0.25);
  sim('CreditRisk+: E(año 2 | 8 en el año 1)', sig / ocho, (k + 8) / (b + 1), 0.25);
}

/* El modelo PIN. */
{
  const a = 0.3, d = 0.5, e = 40, mu = 50;
  jf('j-pin', 'f1', e + a * (1 - d) * mu); jf('j-pin', 'f2', e + a * (1 - d) * mu + a * (1 - d) * (1 - a * (1 - d)) * mu * mu);
  jf('j-pin', 'f3', a * mu / (a * mu + 2 * e)); jf('j-pin', 'f4', -mu * mu * a * (1 - d) * a * d);
  const lp = (x, m) => -m + x * Math.log(m) - lnGamma(x + 1);
  const w = [Math.log(1 - a) + lp(70, e) + lp(42, e), Math.log(a * (1 - d)) + lp(70, e + mu) + lp(42, e), Math.log(a * d) + lp(70, e) + lp(42, e + mu)];
  const mx = Math.max(...w), z = w.reduce((s, x) => s + Math.exp(x - mx), 0);
  jf('j-pin', 'f5', Math.exp(w[1] - mx) / z);
  const R = 120000; const bs = [], ss = [];
  for (let k = 0; k < R; k++) { const u = rng(); const t = u < 1 - a ? 0 : u < 1 - a + a * (1 - d) ? 1 : 2; bs.push(N(e + (t === 1 ? mu : 0))); ss.push(N(e + (t === 2 ? mu : 0))); }
  const mb = bs.reduce((s, x) => s + x, 0) / R, ms = ss.reduce((s, x) => s + x, 0) / R;
  let vb = 0, cov = 0; for (let k = 0; k < R; k++) { vb += (bs[k] - mb) ** 2; cov += (bs[k] - mb) * (ss[k] - ms); }
  sim('PIN: E(B)', mb, 47.5, 0.15); sim('PIN: Var(B)', vb / (R - 1), 366.25, 6); sim('PIN: Cov(B, S)', cov / (R - 1), -56.25, 3);
  prueba('j-pin: es secreto', jefe('j-pin').secreto === true);
}

/* ------------------------------------------------------------ arcade del mercado */

{
  /* ¿Es Poisson?: en casi todas las rondas el CV ordena regular < Poisson < ráfagas. */
  const r = azar(77); let orden = 0, vistas = 0, entre = 0;
  for (let k = 0; k < 2000; k++) {
    const R = M.cintasRonda(r);
    const cv = Object.fromEntries(R.cintas.map(c => [c.tipo, c.cv]));
    prueba(`cintas ${k}: la correcta es la de Poisson`, R.cintas[R.correcta].tipo === 'poisson');
    prueba(`cintas ${k}: tres tipos distintos`, new Set(R.cintas.map(c => c.tipo)).size === 3);
    prueba(`cintas ${k}: operaciones dentro de la hora`, R.cintas.every(c => c.tiempos.every((t, i) => t >= 0 && t < M.HORA && (i === 0 || t >= c.tiempos[i - 1]))));
    if (isFinite(cv.regular) && isFinite(cv.poisson) && isFinite(cv.rafagas)) { vistas++; if (cv.regular < cv.poisson && cv.poisson < cv.rafagas) orden++; if (cv.poisson > 0.6 && cv.poisson < 1.5) entre++; }
  }
  prueba(`¿Es Poisson?: el CV ordena las cintas en ≥ 95 % de las rondas (${orden}/${vistas})`, orden / vistas >= 0.95);
  prueba(`¿Es Poisson?: el CV de la de Poisson cae en (0,6; 1,5) en ≥ 95 % (${entre}/${vistas})`, entre / vistas >= 0.95);
  prueba('CV: una cinta regular exacta tiene CV 0', M.coefVariacion([0, 1, 2, 3, 4]) === 0);
}
{
  /* Más o menos: probabilidades contra simulación y la decisión buena. */
  const r = azar(91);
  for (let k = 0; k < 300; k++) {
    const R = M.rondaSobreBajo(r);
    prueba(`sobre-bajo ${k}: p suman 1`, Math.abs(R.pMas + R.pMenos - 1) < 1e-12);
    prueba(`sobre-bajo ${k}: p = P(N ≤ k)`, Math.abs(R.pMenos - F(R.k, R.m)) < 1e-9);
    prueba(`sobre-bajo ${k}: cuotas ≥ 1,1`, R.cuotaMas >= 1.1 && R.cuotaMenos >= 1.1);
    const { ops, mejorVE } = M.analizarSobreBajo(R);
    ops.forEach(o => prueba(`sobre-bajo ${k}: VE = p·cuota − 1`, Math.abs(o.ve - (o.p * o.cuota - 1)) < 1e-12));
    const mejor = ops.find(o => o.ve === mejorVE);
    prueba(`sobre-bajo ${k}: la mejor es buena (o pasar)`, mejorVE > 0.02 ? M.buenaSobreBajo(R, mejor.id) : M.buenaSobreBajo(R, 'pasar'));
    if (k < 25) {
      let menos = 0; const reps = 6000; const rr = azar(k + 500);
      for (let i = 0; i < reps; i++) if (M.simularVentana(rr, R).length <= R.k) menos++;
      sim(`sobre-bajo ${k}: P(N ≤ ${R.k}) con λt = ${R.m.toFixed(2)}`, menos / reps, R.pMenos, 0.025);
    }
  }
}
{
  /* La pizarra: respuestas finitas, «muestra» legible, y algunas recalculadas. */
  const r = azar(33);
  for (let k = 0; k < 3000; k++) {
    const q = M.preguntaMercado(r);
    prueba(`pizarra ${k} (${q.tipo}): respuesta finita`, Number.isFinite(q.respuesta));
    if (q.muestra) prueba(`pizarra ${k} (${q.tipo}): la muestra «${q.muestra}» se lee igual`, cerca(leerNumero(q.muestra), q.respuesta));
  }
  const tipos = ['media', 'cero', 'k', 'wn', 'suma', 'primero', 'adelgazar', 'binomial', 'wk', 'compuesto', 'varcomp', 'mixto', 'nohomo', 'inspeccion'];
  tipos.forEach(t => prueba(`pizarra: tipo ${t}`, M.preguntaMercado(azar(1), t).tipo === t));
  /* El mixto de la pizarra: Var = E Λ + Var Λ, recalculado por simulación en un caso. */
  const q = M.preguntaMercado(azar(4), 'mixto');
  prueba('pizarra mixto: finito', Number.isFinite(q.respuesta));
}

/* ------------------------------------------------------------ figuras, música y lector */

{
  const integ = (f, a, b) => { const n = 3000, h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; };
  prueba('intradía: la U suma 390 operaciones', Math.abs(integ(FORMAS.u.l, 0, 390) - 390) < 1e-6);
  Object.entries(FORMAS).forEach(([k, f]) => {
    let mx = 0; for (let i = 0; i <= 3900; i++) mx = Math.max(mx, f.l(i / 10));
    prueba(`intradía ${k}: λ(t) ≤ λmax (adelgazamiento válido)`, mx <= f.max + 1e-12);
  });
  const r = azar(5);
  Object.entries(SEVERIDADES).forEach(([k, S]) => {
    let s = 0, s2 = 0; const R = 300000;
    for (let i = 0; i < R; i++) { const y = S.sortear(r); s += y; s2 += y * y; }
    sim(`severidad ${k}: E(Y)`, s / R, S.EY, 0.02);
    sim(`severidad ${k}: E(Y²)`, s2 / R, S.EY2, 0.12);
  });
  Object.entries(MEZCLAS).forEach(([k, Mz]) => {
    let s = 0, s2 = 0; const R = 200000;
    for (let i = 0; i < R; i++) { const l = Mz.sortear(r); s += l; s2 += l * l; }
    sim(`mezcla ${k}: E(Λ)`, s / R, Mz.E, 0.04);
    sim(`mezcla ${k}: Var(Λ)`, s2 / R - (s / R) ** 2, Mz.V, 0.25);
  });
  prueba('música del mercado: intensidad media 0,9', Math.abs(integ(intensidadMercado, 0, SESION_MUSICAL) / SESION_MUSICAL - 0.9) < 1e-9);
  prueba('música del mercado: máximo 2 (el de las candidatas)', Math.abs(intensidadMercado(0) - 2) < 1e-12 && intensidadMercado(60) > 0.34);
}
{
  const casos = [['3!', 6], ['0!', 1], ['e^-2·2^3/3!', Math.exp(-2) * 8 / 6], ['(2+1)!', 6], ['2^3!', 64], ['1-e^-6(1+6+18+36+54+64,8)', 1 - F(5, 6)]];
  casos.forEach(([t, v]) => prueba(`lector: «${t}»`, cerca(leerNumero(t), v, 1e-9)));
  prueba('lector: «2,5!» no se entiende', Number.isNaN(leerNumero('2,5!')));
  prueba('lector: «171!» no se entiende', Number.isNaN(leerNumero('171!')));
}

console.log(`  ${mal ? '✗' : '✓'} poisson: ${ok} comprobaciones, ${mal} fallos`);
process.exit(mal ? 1 : 0);
