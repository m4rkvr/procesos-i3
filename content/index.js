/* ============================================================
   content/index.js — el índice del contenido: niveles, mapas y referencias

   Junta los niveles (content/niveles/), los jefes y las piezas sueltas,
   y arma lo que las vistas consultan:
     · NIVELES y nivel(id); nivelesDe(mundo);
     · MAPAS: el orden de los nodos de cada mundo, que es el orden del
       juego; MAPA es la concatenación (el orden de «siguiente»);
     · REFS: id de un resultado → { nivel, bloque } (para #/ref/<id>, la
       tarjeta flotante y el formulario);
     · retosDe(nivel): los desafíos de un nivel, en orden;
     · LOGROS: los logros y la condición de cada uno.

   Tres mundos (content/mundos.js): «La cadena» (n0–n7, el Control 3),
   la historia previa de la I3, «El mercado» (p0–p9, el proceso de
   Poisson, cap. 4) y la I3, «La mesa de riesgo» (r0–r7, las cadenas de
   Markov a tiempo continuo de Rincón, cap. 5).
   ============================================================ */

import n0 from './niveles/n0.js';
import n1 from './niveles/n1.js';
import n2 from './niveles/n2.js';
import n3 from './niveles/n3.js';
import n4 from './niveles/n4.js';
import n5 from './niveles/n5.js';
import n6 from './niveles/n6.js';
import n7 from './niveles/n7.js';
import p0 from './niveles/p0.js';
import p1 from './niveles/p1.js';
import p2 from './niveles/p2.js';
import p3 from './niveles/p3.js';
import p4 from './niveles/p4.js';
import p5 from './niveles/p5.js';
import p6 from './niveles/p6.js';
import p7 from './niveles/p7.js';
import p8 from './niveles/p8.js';
import p9 from './niveles/p9.js';
import r0 from './niveles/r0.js';
import r1 from './niveles/r1.js';
import r2 from './niveles/r2.js';
import r3 from './niveles/r3.js';
import r4 from './niveles/r4.js';
import r5 from './niveles/r5.js';
import r6 from './niveles/r6.js';
import r7 from './niveles/r7.js';
import { JEFES, jefe, fasesVida } from './jefes.js';
import { RELAMPAGO, RELAMPAGO_MERCADO, RELAMPAGO_RIESGO } from './relampago.js';
import { MINIJUEGOS } from './minijuegos.js';
import { MUNDOS, mundo } from './mundos.js';

export const NIVELES = [n0, n1, n2, n3, n4, n5, n6, n7, p0, p1, p2, p3, p4, p5, p6, p7, p8, p9, r0, r1, r2, r3, r4, r5, r6, r7];
NIVELES.forEach(n => { if (!n.mundo) n.mundo = 'cadena'; });

export function nivel(id) { return NIVELES.find(n => n.id === id) || null; }
export function nivelesDe(m) { return NIVELES.filter(n => n.mundo === m); }
export function jefesDe(m) { return JEFES.filter(j => (j.mundo || 'cadena') === m); }

/** Los nodos de cada mapa, en el orden del juego. */
export const MAPAS = {
  cadena: [
    { id: 'n0', tipo: 'nivel' }, { id: 'n1', tipo: 'nivel' }, { id: 'n2', tipo: 'nivel' },
    { id: 'n3', tipo: 'nivel' }, { id: 'n4', tipo: 'nivel' },
    { id: 'j-central', tipo: 'jefe' }, { id: 'j-jesse', tipo: 'jefe' }, { id: 'j-barberia', tipo: 'jefe' },
    { id: 'j-fabrica', tipo: 'jefe' }, { id: 'j-generador', tipo: 'jefe' },
    { id: 'n5', tipo: 'nivel' }, { id: 'n6', tipo: 'nivel' }, { id: 'j-canal', tipo: 'jefe' },
    { id: 'n7', tipo: 'nivel' }, { id: 'relampago', tipo: 'arena' }
  ],
  mercado: [
    { id: 'p0', tipo: 'nivel' }, { id: 'p1', tipo: 'nivel' }, { id: 'j-mesa', tipo: 'jefe' }, { id: 'j-ventanilla', tipo: 'jefe' },
    { id: 'p2', tipo: 'nivel' }, { id: 'j-bloques', tipo: 'jefe' },
    { id: 'p3', tipo: 'nivel' }, { id: 'j-libro', tipo: 'jefe' },
    { id: 'p4', tipo: 'nivel' }, { id: 'j-auditor', tipo: 'jefe' },
    { id: 'p5', tipo: 'nivel' }, { id: 'p6', tipo: 'nivel' }, { id: 'j-intradia', tipo: 'jefe' },
    { id: 'p7', tipo: 'nivel' }, { id: 'j-knight', tipo: 'jefe' }, { id: 'j-catbond', tipo: 'jefe' },
    { id: 'p8', tipo: 'nivel' }, { id: 'j-creditrisk', tipo: 'jefe' }, { id: 'j-pin', tipo: 'jefe' },
    { id: 'p9', tipo: 'nivel' }, { id: 'relampago-mercado', tipo: 'arena' }
  ],
  riesgo: [
    { id: 'r0', tipo: 'nivel' }, { id: 'r1', tipo: 'nivel' }, { id: 'r2', tipo: 'nivel' }, { id: 'r3', tipo: 'nivel' },
    { id: 'j-145', tipo: 'jefe' }, { id: 'j-recesion', tipo: 'jefe' },
    { id: 'r4', tipo: 'nivel' }, { id: 'j-inventario', tipo: 'jefe' }, { id: 'j-motor', tipo: 'jefe' },
    { id: 'r5', tipo: 'nivel' }, { id: 'j-svb', tipo: 'jefe' }, { id: 'j-cartera', tipo: 'jefe' },
    { id: 'r6', tipo: 'nivel' }, { id: 'j-angel', tipo: 'jefe' },
    { id: 'r7', tipo: 'nivel' }, { id: 'relampago-riesgo', tipo: 'arena' }
  ]
};
Object.entries(MAPAS).forEach(([m, nodos]) => nodos.forEach(nd => { nd.mundo = m; }));

export const MAPA = MUNDOS.flatMap(m => MAPAS[m.id]);

/** El mundo de un nodo (nivel, jefe o arena) por su id; el primero si no se sabe. */
export function mundoDeNodo(id) {
  const nd = MAPA.find(x => x.id === id);
  return nd ? nd.mundo : 'cadena';
}

export function href(nodo) {
  if (nodo.tipo === 'nivel') return `#/nivel/${nodo.id}`;
  if (nodo.tipo === 'jefe') return `#/jefe/${nodo.id}`;
  return mundo(nodo.mundo).relampagoRuta;
}

/** El nombre corto de un nodo del mapa. */
export function nombreNodo(nodo) {
  if (nodo.tipo === 'nivel') return nivel(nodo.id).titulo;
  if (nodo.tipo === 'jefe') return jefe(nodo.id).nombre.replace(/ \(jefe secreto\)$/, '');
  return 'Relámpago';
}

/** El rótulo de un nivel: «Estado 3», «Tick 4». */
export function rotuloNivel(n) { return `${mundo(n.mundo).unidad} ${n.num}`; }

/** Las preguntas del relámpago de un mundo. */
const RELAMPAGOS = { cadena: RELAMPAGO, mercado: RELAMPAGO_MERCADO, riesgo: RELAMPAGO_RIESGO };
export function relampagoDe(m) { return RELAMPAGOS[m] || RELAMPAGO; }

/* ------------------------------------------------------------ referencias */

export const REFS = new Map();
NIVELES.forEach(n => n.bloques.forEach(b => {
  if (b.t === 'res' && b.id) REFS.set(b.id, { nivel: n, bloque: b });
}));

/** Los desafíos de un nivel (bloques 'reto'), en orden. */
export function retosDe(n) { return n.bloques.filter(b => b.t === 'reto'); }

/** Todos los desafíos por id: los de los niveles y las fases de los jefes. */
export const DESAFIOS = new Map();
NIVELES.forEach(n => retosDe(n).forEach(d => DESAFIOS.set(d.id, d)));
JEFES.forEach(j => j.fases.forEach(f => DESAFIOS.set(f.id, f)));

export const KINDS = {
  def: 'Definición', prop: 'Proposición', teo: 'Teorema', extra: 'Extra', formula: 'Fórmula'
};

/* ------------------------------------------------------------ logros */

const CADENA = nivelesDe('cadena'), MERCADO = nivelesDe('mercado'), RIESGO = nivelesDe('riesgo');
const JC = jefesDe('cadena'), JM = jefesDe('mercado'), JR = jefesDe('riesgo');
const maquinas = m => MINIJUEGOS.filter(x => (x.mundo || 'cadena') === m);

/**
 * Cada logro: id, título, qué hay que hacer, y `cumple(p, util)` con la
 * partida y unas utilidades ({ estrellas(nivelId), vencido(jefeId) }).
 * Los que dependen de un gesto (escuchar la música) los marca su vista.
 * `mundo` dice dónde se muestran (los sin mundo, en el primero).
 */
export const LOGROS = [
  { id: 'primer-salto', titulo: 'Primer salto', como: 'Entra a tu primer nivel.',
    cumple: p => Object.keys(p.visitados).some(k => k.startsWith('n')) },
  { id: 'sin-memoria', titulo: 'Sin memoria', como: 'Completa «El reloj sin memoria».',
    cumple: (p, u) => u.estrellas('n2') > 0 },
  { id: 'generador', titulo: 'Generador infinitesimal', como: 'Completa «El generador».',
    cumple: (p, u) => u.estrellas('n4') > 0 },
  { id: 'primer-jefe', titulo: 'Primera sangre', como: 'Vence a tu primer jefe.',
    cumple: (p, u) => JEFES.some(j => u.vencido(j.id)) },
  { id: 'central', titulo: 'Operador de la central', como: 'Vence a la central telefónica, el ejercicio del apunte.',
    cumple: (p, u) => u.vencido('j-central') },
  { id: 'perfecto', titulo: 'Tres estrellas', como: 'Termina un nivel sin un solo error.',
    cumple: (p, u) => NIVELES.some(n => u.estrellas(n.id) === 3) },
  { id: 'oido', titulo: 'Oído de Markov', como: 'Mira la música de fondo saltar tres veces de acorde.',
    cumple: () => false },
  { id: 'relampago', titulo: 'Relámpago', como: 'Acierta todo el test relámpago de la cadena en una ronda.',
    cumple: () => false },
  { id: 'arcade-oro', titulo: 'Récord de arcade', como: 'Gana una medalla de oro en cualquier minijuego.',
    cumple: p => Object.values(p.minijuegos || {}).some(m => m.medallas >= 3) },
  { id: 'coleccionista', titulo: 'Coleccionista', como: 'Gana al menos una medalla en las cinco máquinas de la cadena.',
    cumple: p => maquinas('cadena').every(m => ((p.minijuegos || {})[m.id] || {}).medallas >= 1) },
  { id: 'control', titulo: 'Listo para el control', como: 'Completa los niveles 0–4 y vence a los cinco jefes del control.',
    cumple: (p, u) => ['n0', 'n1', 'n2', 'n3', 'n4'].every(id => u.estrellas(id) > 0) &&
      JEFES.filter(j => j.control).every(j => u.vencido(j.id)) },
  { id: 'cadena-completa', titulo: 'Recurrente positivo', como: 'Completa todos los niveles de la cadena y vence a todos sus jefes, incluido el secreto.',
    cumple: (p, u) => CADENA.every(n => u.estrellas(n.id) > 0) && JC.every(j => u.vencido(j.id)) },

  /* ---- El mercado */
  { id: 'primer-tick', mundo: 'mercado', titulo: 'Primer tick', como: 'Entra al mundo del mercado.',
    cumple: p => Object.keys(p.visitados).some(k => /^p\d/.test(k)) },
  { id: 'cuenta-poisson', mundo: 'mercado', titulo: 'Contar es Poisson', como: 'Completa «Contar es Poisson».',
    cumple: (p, u) => u.estrellas('p1') > 0 },
  { id: 'confirmado', mundo: 'mercado', titulo: 'Seis confirmaciones', como: 'Vence a la cadena de bloques.',
    cumple: (p, u) => u.vencido('j-bloques') },
  { id: 'kill-switch', mundo: 'mercado', titulo: 'Interruptor de emergencia', como: 'Vence a Knight Capital.',
    cumple: (p, u) => u.vencido('j-knight') },
  { id: 'catastrofe', mundo: 'mercado', titulo: 'Reasegurado', como: 'Vence al bono catastrófico.',
    cumple: (p, u) => u.vencido('j-catbond') },
  { id: 'informado', mundo: 'mercado', titulo: 'Operador informado', como: 'Vence al jefe secreto: el modelo PIN.',
    cumple: (p, u) => u.vencido('j-pin') },
  { id: 'relampago-mercado', mundo: 'mercado', titulo: 'Relámpago en la rueda', como: 'Acierta todo el test relámpago del mercado en una ronda.',
    cumple: () => false },
  { id: 'mesa', mundo: 'mercado', titulo: 'Mesa de dinero', como: 'Gana al menos una medalla en las tres máquinas del mercado.',
    cumple: p => maquinas('mercado').every(m => ((p.minijuegos || {})[m.id] || {}).medallas >= 1) },
  { id: 'precuela', mundo: 'mercado', titulo: 'Historia previa', como: 'Completa los ticks 0–8 y vence a los jefes del mercado (el secreto no hace falta).',
    cumple: (p, u) => MERCADO.filter(n => !n.extra).every(n => u.estrellas(n.id) > 0) &&
      JM.filter(j => !j.secreto).every(j => u.vencido(j.id)) },

  /* ---- La mesa de riesgo (la I3) */
  { id: 'primer-salto-riesgo', mundo: 'riesgo', titulo: 'Primer salto en la mesa', como: 'Entra a la mesa de riesgo.',
    cumple: p => Object.keys(p.visitados).some(k => /^r\d/.test(k)) },
  { id: 'generador-g', mundo: 'riesgo', titulo: 'Lector de G', como: 'Completa «El generador G».',
    cumple: (p, u) => u.estrellas('r2') > 0 },
  { id: 'recesion', mundo: 'riesgo', titulo: 'Ciclo completo', como: 'Vence a «Expansión y recesión».',
    cumple: (p, u) => u.vencido('j-recesion') },
  { id: 'angel', mundo: 'riesgo', titulo: 'Ángel caído', como: 'Vence a «El ángel caído».',
    cumple: (p, u) => u.vencido('j-angel') },
  { id: 'corrida', mundo: 'riesgo', titulo: 'Corrida contenida', como: 'Vence a la corrida de SVB.',
    cumple: (p, u) => u.vencido('j-svb') },
  { id: 'motor', mundo: 'riesgo', titulo: 'Latencia cero', como: 'Vence al jefe secreto: el motor de calce.',
    cumple: (p, u) => u.vencido('j-motor') },
  { id: 'relampago-riesgo', mundo: 'riesgo', titulo: 'Relámpago en la mesa', como: 'Acierta todo el test relámpago de la mesa de riesgo en una ronda.',
    cumple: () => false },
  { id: 'listo-i3', mundo: 'riesgo', titulo: 'Listo para la I3', como: 'Completa los saltos 0–7 y vence a los jefes de la mesa de riesgo (el secreto no hace falta).',
    cumple: (p, u) => RIESGO.every(n => u.estrellas(n.id) > 0) && JR.filter(j => !j.secreto).every(j => u.vencido(j.id)) },
  { id: 'quant', mundo: 'riesgo', titulo: 'Quant', como: 'Todo: los tres mundos completos, con todos sus jefes.',
    cumple: (p, u) => NIVELES.every(n => u.estrellas(n.id) > 0) && JEFES.every(j => u.vencido(j.id)) }
];

export { JEFES, jefe, fasesVida, RELAMPAGO, RELAMPAGO_MERCADO, RELAMPAGO_RIESGO, MUNDOS, mundo };
