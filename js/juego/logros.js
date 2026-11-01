/* ============================================================
   juego/logros.js — revisar qué logros se ganaron

   Las condiciones viven en content/index.js (LOGROS). Aquí solo se miran
   contra la partida y se entregan los nuevos; juego/aviso.js lo llama
   antes de celebrar, así que basta con jugar.
   ============================================================ */

import * as P from './progreso.js';
import { LOGROS } from '../../content/index.js';

export function utilidades(p = P.partida()) {
  return {
    estrellas: id => p.niveles[id] || 0,
    vencido: id => !!(p.jefes[id] && p.jefes[id].vencido)
  };
}

export function revisarLogros() {
  const p = P.partida();
  const u = utilidades(p);
  LOGROS.forEach(l => { if (!p.logros[l.id] && l.cumple(p, u)) P.logro(l.id, l.titulo); });
}

/** Un logro que se gana con un gesto (escuchar la música, el relámpago perfecto). */
export function marcarLogro(id) {
  const l = LOGROS.find(x => x.id === id);
  if (l) P.logro(id, l.titulo);
}
