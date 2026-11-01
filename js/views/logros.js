/* ============================================================
   views/logros.js — la partida: rango, estrellas, jefes y logros

   Todo lo que se lleva ganado, y el botón para empezar de cero (pide
   confirmación: se pulsa dos veces). La partida vive en este navegador
   (juego/progreso.js); aquí se dice, para que nadie se sorprenda.
   ============================================================ */

import { mdInline, esc, tipografiar } from '../math.js';
import { LOGROS, retosDe, fasesVida, nivelesDe, jefesDe, MUNDOS } from '../../content/index.js';
import * as P from '../juego/progreso.js';
import { utilidades } from '../juego/logros.js';
import { celebrarTodo, pintarMarcador } from '../juego/aviso.js';
import * as ui from '../sonido/interfaz.js';
import { titular } from './comun.js';
import { icono } from './ornamentos.js';

const ESTRELLAS = n => [0, 1, 2].map(k => `<span class="est${k < n ? ' on' : ''}">${icono('estrella')}</span>`).join('');

function contenido() {
  const p = P.partida();
  const r = P.rango(p.xp);
  const u = utilidades(p);
  const pct = r.hasta ? (p.xp - r.desde) / (r.hasta - r.desde) : 1;
  return `
    <section class="lg-rango">
      <span class="etq">Rango ${r.indice + 1} de ${P.RANGOS.length}</span>
      <span class="lg-rango-nom">${esc(r.nombre)}</span>
      <span class="po-jug-barra" aria-hidden="true"><i style="transform:scaleX(${Math.max(0.02, pct).toFixed(3)})"></i></span>
      <span class="lg-rango-xp">${p.xp} XP${r.siguiente ? ` · faltan ${r.hasta - p.xp} para «${esc(r.siguiente)}»` : ''}</span>
      <ol class="lg-escalera">${P.RANGOS.map(([xp, nom], i) => `<li class="${i <= r.indice ? 'on' : ''}"><span>${xp}</span> ${esc(nom)}</li>`).join('')}</ol>
    </section>

    ${MUNDOS.map(M => `
    <h2 class="h-seccion"><span class="h-seccion-num">${M.chip}</span> ${M.nombre} · ${M.unidad === 'Tick' ? 'ticks' : 'estados'}</h2>
    <ul class="lg-lista">${nivelesDe(M.id).map(n => {
      const ids = retosDe(n).map(d => d.id);
      return `<li><a href="#/nivel/${n.id}"><span class="lg-n">${n.num}</span><span class="lg-t">${mdInline(n.titulo)}</span>
        <span class="lg-c">${P.resueltos(ids)}/${ids.length}</span><span class="nv-estrellas">${ESTRELLAS(u.estrellas(n.id))}</span></a></li>`;
    }).join('')}</ul>

    <h2 class="h-seccion"><span class="h-seccion-num">${icono('corona')}</span> ${M.nombre} · jefes</h2>
    <ul class="lg-lista">${jefesDe(M.id).map(j => {
      const v = fasesVida(j), g = v.filter(f => P.desafio(f.id).ok).length;
      return `<li><a href="#/jefe/${j.id}"><span class="lg-n">${u.vencido(j.id) ? '✓' : '·'}</span><span class="lg-t">${mdInline(j.nombre)}</span>
        <span class="lg-c">${g}/${v.length} fases</span><span class="lg-f">${mdInline(j.fuente)}</span></a></li>`;
    }).join('')}</ul>`).join('')}

    <h2 class="h-seccion"><span class="h-seccion-num">${icono('trofeo')}</span> Logros</h2>
    <div class="lg-logros">${LOGROS.map(l => `<div class="lg-logro${p.logros[l.id] ? ' on' : ''}">
      <span class="lg-logro-ico">${icono(p.logros[l.id] ? 'trofeo' : 'candado')}</span>
      <span class="lg-logro-tit">${esc(l.titulo)}</span>
      <span class="lg-logro-como">${esc(l.como)}</span>
    </div>`).join('')}</div>

    <section class="lg-partida">
      <p class="muted">Tu partida se guarda solo en este navegador (no en una cuenta ni en un servidor). En una ventana privada dura hasta cerrarla.</p>
      <button type="button" class="btn pg-reiniciar">Borrar la partida y empezar de cero</button>
    </section>`;
}

export function vistaLogros(host) {
  titular('Logros', 'Tu partida');
  host.innerHTML = `
  <div class="pagina-media logros">
    <header class="cab-pagina">
      <span class="sobre etq">${icono('trofeo')} La partida</span>
      <h1 class="titulo-display">Logros</h1>
    </header>
    <div data-logros>${contenido()}</div>
  </div>`;
  let armado = 0;
  host.querySelector('.logros').addEventListener('click', ev => {
    const b = ev.target && ev.target.closest ? ev.target.closest('.pg-reiniciar') : null;
    if (!b) return;
    if (!armado) {
      armado = setTimeout(() => { armado = 0; b.textContent = 'Borrar la partida y empezar de cero'; b.classList.remove('armado'); }, 4000);
      b.textContent = '¿Seguro? Pulsa otra vez para borrar todo';
      b.classList.add('armado');
      ui.aviso();
      return;
    }
    clearTimeout(armado); armado = 0;
    P.reiniciar();
    ui.rebobinar();
    host.querySelector('[data-logros]').innerHTML = contenido();
    pintarMarcador();
    tipografiar([host]);
  });
  celebrarTodo();
  tipografiar([host]);
}
