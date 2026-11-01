/* ============================================================
   juego/aviso.js — celebrar: los avisos que aparecen y el marcador

   Después de cada jugada, quien juega llama a `celebrarTodo()`: recoge
   lo que progreso.js dejó pendiente (XP ganada, un nivel completo, un
   jefe vencido, un logro, un rango nuevo) y lo muestra como avisos que
   entran por la esquina y se van solos, cada uno con su sonido. También
   repinta el MARCADOR de la cabecera (rango, XP y la barra hacia el
   próximo rango).
   ============================================================ */

import * as P from './progreso.js';
import { revisarLogros } from './logros.js';
import * as ui from '../sonido/interfaz.js';
import { icono } from '../views/ornamentos.js';
import { esc } from '../math.js';

function caja() {
  let c = document.getElementById('avisos');
  if (!c) {
    c = document.createElement('div');
    c.id = 'avisos';
    c.className = 'avisos';
    c.setAttribute('aria-live', 'polite');
    document.body.appendChild(c);
  }
  return c;
}

/** Un aviso suelto. tipo: 'xp' | 'nivel' | 'jefe' | 'logro' | 'rango' | 'info'. */
export function avisar({ tipo = 'info', titulo, texto = '', dura = 3400 }) {
  if (typeof document === 'undefined') return;
  const el = document.createElement('div');
  el.className = 'aviso aviso-' + tipo;
  const ico = tipo === 'xp' ? '' : icono(tipo === 'logro' || tipo === 'rango' || tipo === 'nivel' ? 'estrella' : tipo === 'jefe' ? 'corona' : 'bien', 'aviso-ico');
  el.innerHTML = `${ico}<div class="aviso-txt"><span class="aviso-tit">${esc(titulo)}</span>${texto ? `<span class="aviso-sub">${esc(texto)}</span>` : ''}</div>`;
  const c = caja();
  c.appendChild(el);
  while (c.children.length > 4) c.firstElementChild.remove();
  setTimeout(() => { el.classList.add('saliendo'); }, dura);
  setTimeout(() => { el.remove(); }, dura + 450);
}

const ESTRELLAS = n => '★'.repeat(n) + '☆'.repeat(3 - n);

/** Muestra lo pendiente. `callado` evita los sonidos (si la vista ya sonó su propio motivo). */
export function celebrarTodo({ callado = false } = {}) {
  revisarLogros();
  const lista = P.porCelebrar();
  let xp = 0;
  const resto = [];
  lista.forEach(a => { if (a.tipo === 'xp') xp += a.cuanto; else resto.push(a); });
  if (xp > 0) {
    avisar({ tipo: 'xp', titulo: `+${xp} XP`, dura: 1800 });
    if (!callado) ui.xp(xp, 0.22);
  }
  resto.forEach((a, k) => {
    const t0 = 0.5 + k * 0.6;
    if (a.tipo === 'nivel') {
      avisar({ tipo: 'nivel', titulo: 'Nivel completo', texto: `${a.titulo} · ${ESTRELLAS(a.estrellas)}`, dura: 4200 });
      ui.nivel(t0);
    } else if (a.tipo === 'jefe') {
      avisar({ tipo: 'jefe', titulo: '¡Jefe vencido!', texto: a.titulo, dura: 4600 });
    } else if (a.tipo === 'logro') {
      avisar({ tipo: 'logro', titulo: 'Logro', texto: a.titulo, dura: 4200 });
      ui.logro(t0);
    } else if (a.tipo === 'medalla') {
      avisar({ tipo: 'logro', titulo: ['', 'Medalla de bronce', 'Medalla de plata', 'Medalla de oro'][a.medallas], texto: a.nombre, dura: 4200 });
      ui.estrella(t0);
    } else if (a.tipo === 'rango') {
      avisar({ tipo: 'rango', titulo: 'Rango nuevo', texto: a.nombre, dura: 4200 });
      ui.estrella(t0);
    }
  });
  pintarMarcador();
}

/** El marcador de la cabecera. */
export function pintarMarcador() {
  if (typeof document === 'undefined') return;
  const m = document.getElementById('marcador');
  if (!m) return;
  const p = P.partida();
  const r = P.rango(p.xp);
  const u = r.hasta ? (p.xp - r.desde) / (r.hasta - r.desde) : 1;
  m.innerHTML = `<span class="mc-rango">${esc(r.nombre)}</span>
    <span class="mc-xp"><span class="mc-num">${p.xp}</span> XP</span>
    <span class="mc-barra" aria-hidden="true"><i style="transform:scaleX(${Math.max(0.02, Math.min(1, u)).toFixed(3)})"></i></span>`;
  m.title = r.siguiente ? `${r.nombre} · ${p.xp} XP · faltan ${r.hasta - p.xp} XP para «${r.siguiente}»` : `${r.nombre} · ${p.xp} XP · el rango más alto`;
  m.setAttribute('aria-label', m.title);
}
