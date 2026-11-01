/* ============================================================
   content/index.js — el índice del contenido: niveles, mapa y referencias

   Junta los niveles (content/niveles/), los jefes y las piezas sueltas,
   y arma lo que las vistas consultan:
     · NIVELES y nivel(id);
     · MAPA: el orden de los nodos del mapa, que es el orden del juego;
     · REFS: id de un resultado → { nivel, bloque } (para #/ref/<id>, la
       tarjeta flotante y el formulario);
     · retosDe(nivel): los desafíos de un nivel, en orden;
     · LOGROS: los logros y la condición de cada uno.
   ============================================================ */

import n0 from './niveles/n0.js';
import n1 from './niveles/n1.js';
import n2 from './niveles/n2.js';
import n3 from './niveles/n3.js';
import n4 from './niveles/n4.js';
import n5 from './niveles/n5.js';
import n6 from './niveles/n6.js';
import n7 from './niveles/n7.js';
import { JEFES, jefe, fasesVida } from './jefes.js';
import { RELAMPAGO } from './relampago.js';
import { MINIJUEGOS } from './minijuegos.js';

export const NIVELES = [n0, n1, n2, n3, n4, n5, n6, n7];

export function nivel(id) { return NIVELES.find(n => n.id === id) || null; }

/** Los nodos del mapa, en el orden del juego. */
export const MAPA = [
  { id: 'n0', tipo: 'nivel' }, { id: 'n1', tipo: 'nivel' }, { id: 'n2', tipo: 'nivel' },
  { id: 'n3', tipo: 'nivel' }, { id: 'n4', tipo: 'nivel' },
  { id: 'j-central', tipo: 'jefe' }, { id: 'j-jesse', tipo: 'jefe' }, { id: 'j-barberia', tipo: 'jefe' },
  { id: 'j-fabrica', tipo: 'jefe' }, { id: 'j-generador', tipo: 'jefe' },
  { id: 'n5', tipo: 'nivel' }, { id: 'n6', tipo: 'nivel' }, { id: 'j-canal', tipo: 'jefe' },
  { id: 'n7', tipo: 'nivel' }, { id: 'relampago', tipo: 'arena' }
];

export function href(nodo) {
  if (nodo.tipo === 'nivel') return `#/nivel/${nodo.id}`;
  if (nodo.tipo === 'jefe') return `#/jefe/${nodo.id}`;
  return '#/relampago';
}

/** El nombre corto de un nodo del mapa. */
export function nombreNodo(nodo) {
  if (nodo.tipo === 'nivel') return nivel(nodo.id).titulo;
  if (nodo.tipo === 'jefe') return jefe(nodo.id).nombre.replace(/ \(jefe secreto\)$/, '');
  return 'Relámpago';
}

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

/**
 * Cada logro: id, título, qué hay que hacer, y `cumple(p, util)` con la
 * partida y unas utilidades ({ estrellas(nivelId), vencido(jefeId) }).
 * Los que dependen de un gesto (escuchar la música) los marca su vista.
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
  { id: 'relampago', titulo: 'Relámpago', como: 'Acierta todo el test relámpago en una ronda.',
    cumple: () => false },
  { id: 'arcade-oro', titulo: 'Récord de arcade', como: 'Gana una medalla de oro en cualquier minijuego.',
    cumple: p => Object.values(p.minijuegos || {}).some(m => m.medallas >= 3) },
  { id: 'coleccionista', titulo: 'Coleccionista', como: 'Gana al menos una medalla en los cinco minijuegos.',
    cumple: p => MINIJUEGOS.every(m => ((p.minijuegos || {})[m.id] || {}).medallas >= 1) },
  { id: 'control', titulo: 'Listo para el control', como: 'Completa los niveles 0–4 y vence a los cinco jefes del control.',
    cumple: (p, u) => ['n0', 'n1', 'n2', 'n3', 'n4'].every(id => u.estrellas(id) > 0) &&
      JEFES.filter(j => j.control).every(j => u.vencido(j.id)) },
  { id: 'cadena-completa', titulo: 'Recurrente positivo', como: 'Completa todos los niveles y vence a todos los jefes, incluido el secreto.',
    cumple: (p, u) => NIVELES.every(n => u.estrellas(n.id) > 0) && JEFES.every(j => u.vencido(j.id)) }
];

export { JEFES, jefe, fasesVida, RELAMPAGO };
