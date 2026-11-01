/* ============================================================
   pruebas/probar_modelos.mjs — las matemáticas, contra el apunte

   Lo que calculan las figuras y lo que responden los desafíos, cotejado
   con las fórmulas de Alegría (§12–§18) y con cuentas independientes:
     · cada cadena de ejemplo es un generador; (v, r) ⇄ Q ida y vuelta;
     · e^{Qt} contra la fórmula cerrada de dos estados y contra Euler;
     · Chapman–Kolmogorov, P(0) = I, filas de P(t) que suman 1;
     · backward = forward;
     · πQ = 0 de cada jefe = la respuesta de su bonus;
     · las respuestas numéricas de los jefes salen de su Q;
     · las cotas de §10 encierran a p_ij(h);
     · la simulación (frecuencias y ocupación) cae cerca de lo teórico;
     · la música: toda frecuencia en Re pentatónica, R_ACORDES estocástica,
       el generador musical es un generador.
     node pruebas/probar_modelos.mjs
   ============================================================ */

import * as C from '../js/viz/cadenas.js';
import { cotas } from '../js/viz/generador.js';
import { vidaResidual, DISTRIBUCIONES } from '../js/viz/relojes.js';
import { azar } from '../js/viz/util.js';
import { jefe } from '../content/jefes.js';
import { grado, enModo, semitonos } from '../js/sonido/escala.js';
import { ACORDES, R_ACORDES, CAMPANAS, generadorMusical } from '../js/sonido/ambiente.js';
import { MOTIVOS } from '../js/sonido/interfaz.js';
import { leerNumero, cerca } from '../js/juego/numero.js';
import * as G from '../js/juego/generadores.js';
import { MINIJUEGOS, PAREJAS, medallasDe } from '../content/minijuegos.js';

let ok = 0, mal = 0;
function prueba(nombre, cond, extra = '') { if (cond) ok++; else { mal++; console.log('  ✗ ' + nombre + (extra ? ' — ' + extra : '')); } }
const casi = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;

/* Generadores y el par (v, r). */
for (const [k, cad] of Object.entries(C.CADENAS)) {
  prueba(`${k}: es generador`, C.esGenerador(cad.Q));
  const Q2 = C.desdeVR(C.tasas(cad.Q), C.saltos(cad.Q));
  prueba(`${k}: (v, r) → Q ida y vuelta`, C.distancia(Q2, cad.Q) < 1e-12);
  for (const t of [0, 0.1, 0.7, 3]) {
    const Pt = C.P(cad.Q, t);
    prueba(`${k}: filas de P(${t}) suman 1`, Pt.every(f => casi(f.reduce((a, x) => a + x, 0), 1, 1e-9)));
    prueba(`${k}: P(${t}) ≥ 0`, Pt.every(f => f.every(x => x > -1e-12)));
  }
  prueba(`${k}: P(0) = I`, C.distancia(C.P(cad.Q, 0), C.identidad(cad.Q.length)) < 1e-15);
  const A = C.P(cad.Q, 0.4), B = C.P(cad.Q, 1.1);
  prueba(`${k}: Chapman–Kolmogorov`, C.distancia(C.mul(A, B), C.P(cad.Q, 1.5)) < 1e-10);
  prueba(`${k}: backward = forward`, C.distancia(C.mul(cad.Q, A), C.mul(A, cad.Q)) < 1e-10);
  /* Euler fino contra e^{Qt}. */
  let E = C.identidad(cad.Q.length);
  const pasos = 20000, h = 1 / pasos;
  for (let i = 0; i < pasos; i++) E = C.sumar(E, C.escalar(C.mul(cad.Q, E), h));
  prueba(`${k}: e^{Q} contra Euler`, C.distancia(E, C.P(cad.Q, 1)) < 2e-3, String(C.distancia(E, C.P(cad.Q, 1))));
}

/* Dos estados: la fórmula cerrada de §18. */
for (const [a, b] of [[1, 0.5], [3, 1], [0.2, 4]]) for (const t of [0, 0.3, 2]) {
  prueba(`dos estados a=${a} b=${b} t=${t}`, C.distancia(C.dosEstados(a, b, t), C.P([[-a, a], [b, -b]], t)) < 1e-10);
}

/* Las respuestas de los jefes, desde su Q. */
const pi = id => C.estacionaria(C.CADENAS[id].Q);
const fase = (j, f) => jefe(j).fases.find(x => x.id === `${j}/${f}`).respuesta;
prueba('central: bonus = π₂', casi(fase('j-central', 'bonus'), pi('central')[2]));
prueba('central: Q de la fase 6', C.distancia(fase('j-central', 'f6'), C.CADENAS.central.Q) < 1e-12);
prueba('jesse: bonus = π_D', casi(fase('j-jesse', 'bonus'), pi('jesse')[2]));
prueba('jesse: Q', C.distancia(fase('j-jesse', 'f4'), C.CADENAS.jesse.Q) < 1e-12);
prueba('jesse: v_C, v_D', casi(fase('j-jesse', 'f1'), C.tasas(C.CADENAS.jesse.Q)[0]) && casi(fase('j-jesse', 'f2'), C.tasas(C.CADENAS.jesse.Q)[2]));
prueba('barbería: bonus = π₂', casi(fase('j-barberia', 'bonus'), pi('barberia')[2]));
prueba('barbería: Q', C.distancia(fase('j-barberia', 'f4'), C.CADENAS.barberia.Q) < 1e-12);
prueba('barbería: v₁', casi(fase('j-barberia', 'f2'), C.tasas(C.CADENAS.barberia.Q)[1]));
prueba('fábrica: bonus = π₂', casi(fase('j-fabrica', 'bonus'), pi('fabrica')[2]));
prueba('fábrica: Q', C.distancia(fase('j-fabrica', 'f4'), C.CADENAS.fabrica.Q) < 1e-12);
const Q2 = C.CADENAS.ayud2.Q, v2 = C.tasas(Q2), r2 = C.saltos(Q2);
prueba('ayud2: v₂', casi(fase('j-generador', 'f2'), v2[1]));
prueba('ayud2: r₂₁', casi(fase('j-generador', 'f3'), r2[1][0]));
prueba('ayud2: absorbente = 3', C.absorbentes(Q2).length === 1 && C.absorbentes(Q2)[0] === 2);
prueba('ayud2: P(T₁>1) = e^{−v₁}', casi(fase('j-generador', 'f5'), Math.exp(-v2[0])));
prueba('ayud2: P(2→1→3) = r₂₁ r₁₃', casi(fase('j-generador', 'f6'), r2[1][0] * r2[0][2]));
prueba('ayud2: E = 1/v₂ + 1/v₁', casi(fase('j-generador', 'f7'), 1 / v2[1] + 1 / v2[0]));
prueba('ayud2: p₁₂(h) ≈ q₁₂h', casi(fase('j-generador', 'f8'), Q2[0][1] * 0.01));
prueba('ayud2: p₁₁(h) ≈ 1 + q₁₁h', casi(fase('j-generador', 'f9'), 1 + Q2[0][0] * 0.01));
prueba('ayud2: absorción desde 1 en tiempo medio 1 (p₁₃(t) = 1 − e^{−t})', [0.3, 1, 2.5].every(t => casi(C.P(Q2, t)[0][2], 1 - Math.exp(-t), 1e-10)) && fase('j-generador', 'bonus') === 1);
/* Ayud 2(b) por simulación: el tiempo medio del camino 2→1→3. */
{
  const rng = azar(42); let n = 0, s = 0;
  for (let k = 0; k < 60000; k++) {
    const tr = C.simular(Q2, 1, 1e9, rng, 3);
    if (tr.x[1] === 0 && tr.x[2] === 2) { n++; s += tr.t[2]; }
  }
  prueba('ayud2: simulación de P(2→1→3)', Math.abs(n / 60000 - 1 / 3) < 0.01, String(n / 60000));
  prueba('ayud2: simulación de E(tiempo | camino)', Math.abs(s / n - 5 / 6) < 0.02, String(s / n));
}
const Qc = C.CADENAS.canal.Q;
prueba('canal: p₀₀(0,1) exacto', casi(fase('j-canal', 'f3'), C.P(Qc, 0.1)[0][0], 1e-12));
prueba('canal: I + tQ en 0,5', casi(fase('j-canal', 'f4'), C.sumaParcial(Qc, 0.5, 1)[0][0]));
prueba('canal: segundo orden en 0,5 = 1', casi(fase('j-canal', 'f5'), C.sumaParcial(Qc, 0.5, 2)[0][0]));
prueba('canal: lím p₀₀ = π₀', casi(fase('j-canal', 'f2'), pi('canal')[0]));

/* Las cotas de §10. */
for (const [i, j] of [[0, 0], [0, 1], [1, 0], [0, 2], [1, 1]]) for (const h of [0.001, 0.01, 0.1, 0.5]) {
  const [lo, hi] = cotas(Q2, i, j, h), p = C.P(Q2, h)[i][j];
  prueba(`cotas §10 (${i},${j}) h=${h}`, lo <= p + 1e-12 && p <= hi + 1e-12, `${lo} ≤ ${p} ≤ ${hi}`);
}

/* Simulación: ocupación → π y relojes → q/v. */
{
  const tr = C.simular(C.CADENAS.jesse.Q, 0, 40000, azar(7), 200000);
  const occ = C.ocupacion(tr, 3);
  prueba('jesse: ocupación → π', occ.every((x, k) => Math.abs(x - pi('jesse')[k]) < 0.02), occ.join(' '));
  const rng = azar(9), w = [0, 0, 0]; let s = 0;
  for (let k = 0; k < 40000; k++) { const c = C.carrera(rng, [1, 2, 3]); w[c.ganador]++; s += c.min; }
  prueba('relojes: gana j con q_j/v', w.every((x, k) => Math.abs(x / 40000 - [1, 2, 3][k] / 6) < 0.01));
  prueba('relojes: E(mín) = 1/v', Math.abs(s / 40000 - 1 / 6) < 0.005);
}

/* Sin memoria: la vida residual de la exponencial es su media, siempre. */
for (const s of [0, 0.5, 2]) prueba(`exponencial sin memoria (s=${s})`, Math.abs(vidaResidual(DISTRIBUCIONES.expo, s) - 1) < 2e-3);
prueba('uniforme envejece', vidaResidual(DISTRIBUCIONES.unif, 1) < vidaResidual(DISTRIBUCIONES.unif, 0));
prueba('mezcla rejuvenece', vidaResidual(DISTRIBUCIONES.mezcla, 1.5) > vidaResidual(DISTRIBUCIONES.mezcla, 0));
for (const d of Object.values(DISTRIBUCIONES)) prueba(`${d.nombre}: media 1`, Math.abs(vidaResidual(d, 0) - 1) < 2e-3);

/* La música: en la escala, y una cadena de verdad. */
prueba('escala: grado 0 = Re4, 5 = Re5', casi(grado(0), 293.66) && casi(grado(5), 587.32));
for (let i = -12; i <= 16; i++) prueba(`grado ${i} en la escala`, enModo(grado(i)));
ACORDES.forEach(a => [...a.voces, a.bajo].forEach(s => prueba(`${a.nombre}: ${s} en la escala`, enModo(146.83 * Math.pow(2, s / 12)))));
CAMPANAS.forEach(g => prueba(`campana ${g}`, enModo(grado(g))));
Object.entries(MOTIVOS).forEach(([k, m]) => m.forEach(g => prueba(`motivo ${k}`, enModo(grado(g)))));
prueba('R_ACORDES estocástica con r_ii = 0', R_ACORDES.every((f, i) => casi(f.reduce((a, x) => a + x, 0), 1) && f[i] === 0));
prueba('generador musical (calma y jefe)', C.esGenerador(generadorMusical('calma')) && C.esGenerador(generadorMusical('jefe')));
prueba('jefe duplica las tasas', casi(-generadorMusical('jefe')[0][0], 2 * -generadorMusical('calma')[0][0]));
prueba('semitonos(-1) = Si3', semitonos(-1) === -3);

/* El lector de números. */
for (const [s, v] of [['5/6', 5 / 6], ['0,8333', 0.8333], ['e^-2', Math.exp(-2)], ['exp(-2)', Math.exp(-2)], ['(2/3)(1/2)', 1 / 3], ['1 - 2*0,01', 0.98], ['-3', -3], ['2·3', 6]]) {
  prueba(`leerNumero(${s})`, casi(leerNumero(s), v, 1e-12));
}
for (const s of ['abc', '', '1,2,3', '2+']) prueba(`leerNumero(${JSON.stringify(s)}) = NaN`, Number.isNaN(leerNumero(s)));
prueba('cerca: 0,833 ≈ 5/6', cerca(0.833, 5 / 6) && !cerca(0.82, 5 / 6));

/* El arcade: cada problema fabricado tiene la respuesta que dice tener. */
{
  const rng = azar(2026);
  for (let nivel = 1; nivel <= 7; nivel++) for (let k = 0; k < 300; k++) {
    const f = G.filaQ(rng, nivel);
    const n = s => Number(String(s).replace('−', '-').split('/').reduce((a, b) => a / b));
    if (f.tipo === 'diag' || f.tipo === 'fuera') {
      const fila = f.celdas.map((c, j) => (j === f.hueco ? f.respuesta : n(c)));
      prueba(`filaQ ${f.tipo}: la fila suma cero`, casi(fila.reduce((a, x) => a + x, 0), 0));
      prueba(`filaQ ${f.tipo}: fuera de la diagonal ≥ 0`, fila.every((x, j) => j === f.estado || x >= 0) && fila[f.estado] < 0);
    } else if (f.tipo === 'r') {
      const fila = f.celdas.map(n);
      const j = Number('₀₁₂₃₄₅₆₇₈₉'.indexOf(f.pide.slice(-1)));
      prueba('filaQ r: r_ij = q_ij / v_i', casi(f.respuesta, fila[j] / -fila[f.estado]) && f.respuesta > 0 && f.respuesta <= 1);
      prueba('filaQ r: la fila suma cero', casi(fila.reduce((a, x) => a + x, 0), 0));
    } else if (f.tipo === 'vr') {
      const v = n(f.celdas[0].split('= ')[1]), r = n(f.celdas[1].split('= ')[1]);
      prueba('filaQ vr: q = v·r', casi(f.respuesta, v * r) && r > 0 && r < 1);
    } else prueba('filaQ: tipo conocido', false, f.tipo);
  }
  const tipos = ['media', 'tasa', 'cola', 'minimo', 'r', 'diag', 'camino', 'tiempo', 'h', 'pi'];
  for (const t of tipos) for (let k = 0; k < 120; k++) {
    const p = G.preguntaRapida(rng, t);
    prueba(`cronómetro ${t}: respuesta finita`, Number.isFinite(p.respuesta));
    prueba(`cronómetro ${t}: sin «\${»`, !p.md.includes('${'));
    if (['cola', 'r', 'pi', 'camino'].includes(t)) prueba(`cronómetro ${t}: es una probabilidad`, p.respuesta > 0 && p.respuesta <= 1);
    if (t === 'media' || t === 'tasa') prueba(`cronómetro ${t}: 60/x`, Number.isFinite(p.respuesta) && p.respuesta > 0);
    if (p.muestra) prueba(`cronómetro ${t}: la muestra se lee igual`, casi(leerNumero(p.muestra), p.respuesta, 2e-3), p.muestra);
  }
  for (let k = 0; k < 400; k++) {
    const R = G.rondaApuesta(rng);
    const { ops, mejorVE } = G.analizarApuesta(R);
    prueba('relojes: P(gana j) suman 1', casi(ops.slice(0, 3).reduce((a, o) => a + o.p, 0), 1));
    prueba('relojes: P(antes) = 1 − e^{−vt*}', casi(ops[3].p, 1 - Math.exp(-R.v * R.tEstrella)));
    prueba('relojes: VE = p·cuota − 1', ops.every(o => casi(o.ve, o.p * o.cuota - 1)));
    const mejor = ops.find(o => o.ve === mejorVE);
    prueba('relojes: la mejor opción es buena si su VE > 0', mejorVE > 0.02 ? G.buenaDecision(R, mejor.id) && !G.buenaDecision(R, 'pasar') : G.buenaDecision(R, 'pasar'));
    prueba('relojes: una opción de VE negativo nunca es buena', ops.filter(o => o.ve < 0).every(o => !G.buenaDecision(R, o.id)));
  }
  /* Simulación: la carrera respeta lo que analizarApuesta dice. */
  {
    const R = { q: [1, 2, 3], v: 6, tEstrella: 0.12, cuotas: [6, 3, 2], cuotaAntes: 2 };
    const r2 = azar(5), w = [0, 0, 0]; let antes = 0;
    for (let k = 0; k < 30000; k++) { const c = C.carrera(r2, R.q); w[c.ganador]++; if (c.min <= R.tEstrella) antes++; }
    const { ops } = G.analizarApuesta(R);
    prueba('relojes: simulación de P(antes)', Math.abs(antes / 30000 - ops[3].p) < 0.01);
    prueba('relojes: simulación de P(gana j)', w.every((x, j) => Math.abs(x / 30000 - ops[j].p) < 0.01));
  }
  for (const l of G.MECHA.tasas) {
    let mejorT = 0, mejorE = -1;
    for (let t = 0.01; t < 20; t += 0.01) { const e = G.esperanzaMecha(l, t); if (e > mejorE) { mejorE = e; mejorT = t; } }
    prueba(`mecha λ=${l}: el óptimo es t = 1/λ`, Math.abs(mejorT - 1 / l) < 0.02, String(mejorT));
  }
  PAREJAS.forEach(p => prueba(`memorama ${p.id}: es generador`, C.esGenerador(p.Q)));
  prueba('memorama: generadores distintos', new Set(PAREJAS.map(p => JSON.stringify(p.Q))).size === PAREJAS.length);
  MINIJUEGOS.forEach(m => {
    prueba(`${m.id}: umbrales en orden`, m.mejor === 'menor' ? m.medallas[0] >= m.medallas[1] && m.medallas[1] >= m.medallas[2] : m.medallas[0] <= m.medallas[1] && m.medallas[1] <= m.medallas[2]);
    prueba(`${m.id}: medallasDe`, medallasDe(m, m.medallas[2]) === 3 && medallasDe(m, m.mejor === 'menor' ? 1e9 : -1) === 0);
  });
}

console.log(`  ${mal ? '✗' : '✓'} modelos: ${ok} comprobaciones, ${mal} fallos`);
process.exit(mal ? 1 : 0);
