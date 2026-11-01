/* ============================================================
   pruebas/probar_contenido.mjs — el contenido, sin navegador

   Carga content/ y exige:
     · ningún carácter de control (un «\b» en una cadena entre comillas
       simples se come la barra y deja un retroceso: así se caza);
     · «$» y llaves cerradas en cada texto, y ningún «${» suelto;
     · todo comando de TeX en la lista revisada (la de MathJax de
       index.html más los estándar): uno nuevo falla hasta que alguien lo mire;
     · todo enlace [[…]] resuelve: resultados, niveles (y su ancla),
       jefes y cajas del formulario;
     · ids únicos; cada figura registrada se usa una vez;
     · cada desafío es coherente con su tipo (índices, matrices
       cuadradas cuyas filas suman cero, trampas distintas de la respuesta)
       y trae enunciado y porqué;
     · cada caja del formulario apunta a un resultado; el mapa, a nodos reales.
     node pruebas/probar_contenido.mjs
   ============================================================ */

import fs from 'fs';
import { NIVELES, JEFES, MAPA, MAPAS, REFS, DESAFIOS, LOGROS, RELAMPAGO, RELAMPAGO_MERCADO, RELAMPAGO_RIESGO, MUNDOS, nivel, jefe, retosDe, relampagoDe } from '../content/index.js';
import { CAJAS, SI_PIDEN, SI_PIDEN_MERCADO, SI_PIDEN_RIESGO, SI_PIDEN_DE, caja } from '../content/formulario.js';
import { preguntaMercado } from '../js/juego/mercado.js';
import { preguntaRiesgo } from '../js/juego/riesgo.js';
import { FIGURAS } from '../js/viz/figuras.js';
import { MINIJUEGOS, PAREJAS } from '../content/minijuegos.js';
import { preguntaRapida } from '../js/juego/generadores.js';
import { azar } from '../js/viz/util.js';

let ok = 0, mal = 0;
function prueba(nombre, cond, extra = '') { if (cond) ok++; else { mal++; console.log('  ✗ ' + nombre + (extra ? ' — ' + extra : '')); } }

/* Las macros de index.html. */
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const bloque = html.slice(html.indexOf('macros: {'), html.indexOf('svg:', html.indexOf('macros: {')));
const MACROS = new Set([...bloque.matchAll(/(\w+):\s*['[]/g)].map(m => m[1]));
const ESTANDAR = new Set(('mid ne le ge leq geq lt gt neq to infty sum prod int lim limits displaystyle textstyle frac dfrac tfrac sqrt ' +
  'cdot cdots ldots dots vdots ddots times quad qquad text textbf mathbf mathrm mathbb operatorname exp ln log min max sup inf ' +
  'lambda mu pi rho sigma delta varepsilon epsilon alpha beta gamma tau ' +
  'left right big Big bigl bigr Bigl Bigr langle rangle in notin subseteq subset cup cap emptyset forall exists ' +
  'Rightarrow Leftarrow iff implies rightarrow leftarrow uparrow downarrow mapsto ' +
  'begin end pmatrix matrix bmatrix cases checkmark approx sim equiv propto partial nabla bar hat tilde vec overline underline ' +
  'diag ll gg pm mp setminus ldots colon longrightarrow tfrac ' +
  /* Revisados para el mundo 2 (el proceso de Poisson). */
  'binom cosh Delta ell Lambda overset perp theta wedge xrightarrow ' +
  /* Revisados para la mesa de riesgo (cap. 5). */
  'underbrace psi nu leftrightarrow').split(/\s+/));

/* Todos los textos del contenido, con de dónde vienen. */
const TEXTOS = [];
function recoger(o, donde) {
  if (typeof o === 'string') { TEXTOS.push([donde, o]); return; }
  if (Array.isArray(o)) { o.forEach((x, i) => recoger(x, `${donde}[${i}]`)); return; }
  if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (typeof v !== 'function') recoger(v, `${donde}.${k}`);
}
NIVELES.forEach(n => recoger(n, n.id));
JEFES.forEach(j => recoger(j, j.id));
recoger(MINIJUEGOS.map(m => ({ entrena: m.entrena, resumen: m.resumen })), 'arcade'); recoger(PAREJAS.map(p => p.escenario), 'parejas');
{ const r = azar(9); for (let k = 0; k < 400; k++) recoger(preguntaRapida(r).md, 'cronómetro'); }
{ const r = azar(19); for (let k = 0; k < 600; k++) recoger(preguntaMercado(r).md, 'pizarra'); }
{ const r = azar(29); for (let k = 0; k < 600; k++) recoger(preguntaRiesgo(r).md, 'comité'); }
recoger(CAJAS, 'formulario'); recoger(SI_PIDEN, 'si-piden'); recoger(RELAMPAGO, 'relampago'); recoger(LOGROS.map(l => ({ titulo: l.titulo, como: l.como })), 'logros');
recoger(SI_PIDEN_MERCADO, 'si-piden-mercado'); recoger(RELAMPAGO_MERCADO, 'relampago-mercado');
recoger(SI_PIDEN_RIESGO, 'si-piden-riesgo'); recoger(RELAMPAGO_RIESGO, 'relampago-riesgo'); recoger(MUNDOS.map(m => ({ bajada: m.bajada, resumen: m.resumen })), 'mundos');

const ANCLAS = new Map(NIVELES.map(n => [n.id, new Set(n.bloques.map(b => b.id).filter(Boolean).concat(n.bloques.filter(b => b.t === 'musica').map(() => 'musica')))]));

for (const [donde, t] of TEXTOS) {
  prueba(`${donde}: sin caracteres de control`, !/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(t), JSON.stringify(t.slice(0, 60)));
  prueba(`${donde}: sin «\${»`, !t.includes('${'));
  const sinDobles = t.replace(/\$\$[\s\S]*?\$\$/g, ' ');
  prueba(`${donde}: «$» pareados`, ((sinDobles.match(/(^|[^\\])\$/g) || []).length % 2) === 0, t.slice(0, 80));
  const formulas = [...t.matchAll(/\$\$([\s\S]+?)\$\$|\$((?:\\.|[^$\\])+?)\$/g)].map(m => m[1] || m[2]);
  for (const f of formulas) {
    let d = 0, minimo = 0;
    for (let i = 0; i < f.length; i++) {
      if (f[i] === '\\') { i++; continue; }
      if (f[i] === '{') d++; else if (f[i] === '}') { d--; minimo = Math.min(minimo, d); }
    }
    prueba(`${donde}: llaves cerradas`, d === 0 && minimo === 0, f.slice(0, 60));
    for (const m of f.matchAll(/\\\\|\\([A-Za-z]+)/g)) if (m[1]) prueba(`${donde}: \\${m[1]} conocido`, ESTANDAR.has(m[1]) || MACROS.has(m[1]), f.slice(0, 60));
    for (const m of f.matchAll(/(^|[^\\A-Za-z])(lambda|frac|dfrac|tfrac|sum|infty|cdot|operatorname|mathbf|text|Lambda|theta|sim|mid|le|ge|approx|int)(?![A-Za-z])/g)) {
      prueba(`${donde}: «${m[2]}» con su barra`, false, f.slice(0, 60));
    }
  }
  /* Enlaces. */
  for (const m of t.matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)) {
    const ref = m[1];
    if (ref.startsWith('nivel:')) {
      const [n, a] = ref.slice(6).split('#');
      prueba(`${donde}: [[nivel:${ref.slice(6)}]]`, !!nivel(n) && (!a || ANCLAS.get(n).has(a)));
    } else if (ref.startsWith('jefe:')) prueba(`${donde}: [[${ref}]]`, !!jefe(ref.slice(5)));
    else if (ref.startsWith('caja:')) prueba(`${donde}: [[${ref}]]`, !!caja(ref.slice(5)));
    else prueba(`${donde}: [[${ref}]] es un resultado`, REFS.has(ref));
  }
}

/* Ids únicos. */
const ids = [];
NIVELES.forEach(n => n.bloques.forEach(b => { if (b.id) ids.push(b.id); }));
JEFES.forEach(j => { ids.push(j.id); j.fases.forEach(f => ids.push(f.id)); });
prueba('ids únicos', new Set(ids).size === ids.length, ids.filter((x, i) => ids.indexOf(x) !== i).join(', '));

/* Figuras: cada una, una vez. */
const usadas = NIVELES.flatMap(n => n.bloques.filter(b => b.t === 'fig').map(b => b.fig));
Object.keys(FIGURAS).forEach(f => prueba(`figura ${f} usada una vez`, usadas.filter(x => x === f).length === 1));
usadas.forEach(f => prueba(`figura ${f} registrada`, !!FIGURAS[f]));

/* Desafíos. */
const cuadrada = M => Array.isArray(M) && M.every(f => Array.isArray(f) && f.length === M.length);
for (const [id, d] of DESAFIOS) {
  prueba(`${id}: enunciado y porqué`, !!d.md && !!d.porque);
  if (d.tipo === 'opcion') prueba(`${id}: correcta en rango`, Number.isInteger(d.correcta) && d.correcta >= 0 && d.correcta < d.opciones.length);
  else if (d.tipo === 'vf') prueba(`${id}: vf booleano`, typeof d.correcta === 'boolean');
  else if (d.tipo === 'numero') {
    prueba(`${id}: respuesta finita`, Number.isFinite(d.respuesta));
    (d.trampas || []).forEach(t => prueba(`${id}: trampa ${t.valor} distinta`, Math.abs(t.valor - d.respuesta) > 1e-6 && !!t.md));
  } else if (d.tipo === 'matriz') {
    prueba(`${id}: matriz cuadrada`, cuadrada(d.respuesta));
    if (d.generador !== false) prueba(`${id}: filas suman cero`, d.respuesta.every(f => Math.abs(f.reduce((a, x) => a + x, 0)) < 1e-9));
    if (d.nombres) prueba(`${id}: nombres`, d.nombres.length === d.respuesta.length);
  } else prueba(`${id}: tipo conocido`, false, d.tipo);
}
NIVELES.forEach(n => prueba(`${n.id}: tiene desafíos`, retosDe(n).length >= 3));
JEFES.forEach(j => prueba(`${j.id}: fases, desarrollo, compacto, trampas`, j.fases.filter(f => !f.bonus).length >= 3 && j.desarrollo.length >= 3 && !!j.compacto && j.trampas.length >= 2));

/* Formulario, relámpago, mapa. */
CAJAS.forEach(g => g.cajas.forEach(c => prueba(`caja ${c.id}: ref ${c.ref}`, REFS.has(c.ref))));
CAJAS.forEach(g => prueba(`grupo «${g.grupo}»: mundo`, MUNDOS.some(m => m.id === g.mundo)));
CAJAS.forEach(g => g.cajas.forEach(c => prueba(`caja ${c.id}: del mundo de su resultado`, !REFS.has(c.ref) || REFS.get(c.ref).nivel.mundo === g.mundo)));
RELAMPAGO.forEach(q => prueba(`${q.id}: caja ${q.caja}`, !!caja(q.caja) && typeof q.v === 'boolean'));
MUNDOS.filter(M => M.id !== 'cadena').forEach(M => relampagoDe(M.id).forEach(q => prueba(`${q.id}: caja ${q.caja} de ${M.id}`, !!caja(q.caja) && typeof q.v === 'boolean' && CAJAS.find(g => g.cajas.includes(caja(q.caja))).mundo === M.id)));
{ const todas = MUNDOS.flatMap(M => relampagoDe(M.id)); prueba('relámpago: ids únicos entre mundos', new Set(todas.map(q => q.id)).size === todas.length); }
MUNDOS.forEach(M => { const R = relampagoDe(M.id); prueba(`relámpago de ${M.id}: 16 y de ambos valores`, R.length === 16 && R.some(q => q.v) && R.some(q => !q.v)); });
MUNDOS.forEach(M => prueba(`${M.id}: tabla «si piden»`, Array.isArray(SI_PIDEN_DE[M.id]) && SI_PIDEN_DE[M.id].length >= 8));
MUNDOS.forEach(M => prueba(`${M.id}: su relámpago en el mapa`, MAPAS[M.id].some(nd => nd.tipo === 'arena')));
/* Mundos: cada nivel y cada jefe en el mapa de su mundo; los mapas no se mezclan. */
NIVELES.forEach(n => prueba(`${n.id}: en el mapa de su mundo`, MAPAS[n.mundo].some(m => m.id === n.id)));
JEFES.forEach(j => prueba(`${j.id}: en el mapa de su mundo`, MAPAS[j.mundo].some(m => m.id === j.id)));
Object.entries(MAPAS).forEach(([m, nodos]) => prueba(`mapa ${m}: una arena al final`, nodos[nodos.length - 1].tipo === 'arena' && nodos.filter(x => x.tipo === 'arena').length === 1));
MUNDOS.forEach(M => prueba(`${M.id}: niveles numerados 0…`, NIVELES.filter(n => n.mundo === M.id).every((n, i) => n.num === i)));
JEFES.filter(j => j.mundo !== 'cadena').forEach(j => prueba(`${j.id}: un caso real trae contexto o es de libro`, !!j.contexto || /Alegría|Rincón/.test(j.fuente)));
MUNDOS.forEach(M => prueba(`${M.id}: datos del mundo`, !!M.etiqueta && !!M.unidad && !!M.relampagoRuta && !!M.logroRelampago && !!M.siPiden && LOGROS.some(l => l.id === M.logroRelampago)));
MINIJUEGOS.forEach(m => prueba(`arcade ${m.id}: módulo y niveles`, fs.existsSync(new URL(`../js/minijuegos/${m.id}.js`, import.meta.url)) && m.niveles.every(n => !!nivel(n))));
MAPA.forEach(m => prueba(`mapa: ${m.id}`, m.tipo === 'arena' || (m.tipo === 'nivel' ? !!nivel(m.id) : !!jefe(m.id))));
prueba('mapa: todos los niveles y jefes', NIVELES.every(n => MAPA.some(m => m.id === n.id)) && JEFES.every(j => MAPA.some(m => m.id === j.id)));

console.log(`  ${mal ? '✗' : '✓'} contenido: ${TEXTOS.length} textos, ${DESAFIOS.size} desafíos, ${ok} comprobaciones, ${mal} fallos`);
process.exit(mal ? 1 : 0);
