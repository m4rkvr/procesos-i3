/* ============================================================
   views/bloques.js — cómo se pinta un bloque de la materia

   El de funcional-i3, con la misma regla: lo que dice el apunte del
   profesor y lo que añadimos nosotros no se mezclan.
     · Crema: el texto del apunte (bloques 'p' con fuente «Alegría §…») y
       los resultados con su número de sección.
     · Lila, AL MARGEN o en su caja: la idea en una frase, las notas de
       estudio, Rincón, las figuras, los desafíos. Es nuestro y lo dice.
     · Rosa: el «Ojo», lo que cuesta puntos.
   Cada demostración dice de dónde es: del apunte, de Rincón, reordenada
   o nuestra (cuando el apunte la da por sabida).

   La caja de un resultado es la de los formularios del usuario: Hip.,
   Tesis y Símb. El contenedor (.cuerpo) es una rejilla de dos columnas;
   el margen cae a la derecha del bloque en pantallas anchas y debajo en
   las angostas.
   ============================================================ */

import { md, mdInline } from '../math.js';
import { REFS, KINDS, jefe, fasesVida } from '../../content/index.js';
import { figuraHTML } from '../viz/figuras.js';
import { desafioHTML } from '../juego/desafio.js';
import { musicaHTML } from './musica.js';
import * as P from '../juego/progreso.js';
import { icono } from './ornamentos.js';

const ORIGENES = {
  apunte:     'del apunte',
  rincon:     'de Rincón',
  reordenada: 'reordenada: la del apunte, completada',
  nuestra:    'nuestra: el apunte la da por sabida',
  extension:  'nuestra: va más allá de Rincón y del apunte'
};

export function demoHTML(pasos, opciones = {}) {
  if (!pasos || !pasos.length) return '';
  const titulo = opciones.titulo || 'Demostración';
  const origen = opciones.origen ? ORIGENES[opciones.origen] || opciones.origen : '';
  const clase = opciones.origen === 'nuestra' || opciones.origen === 'extension' ? 'demo-origen es-nuestra' : 'demo-origen';
  return `<details class="demo"${opciones.abierta ? ' open' : ''}>
    <summary class="demo-sum">
      ${icono('plegar', 'demo-flecha')}
      <span class="demo-tit">${mdInline(titulo)}</span>
      ${origen ? `<span class="${clase}">${origen}</span>` : ''}
      <span class="demo-n">${pasos.length} ${pasos.length === 1 ? 'paso' : 'pasos'}</span>
    </summary>
    ${pasosHTML(pasos)}
  </details>`;
}

export function pasosHTML(pasos, clase = 'pasos') {
  return `<ol class="${clase}">${pasos.map(p => typeof p === 'string'
    ? `<li class="paso"><div class="paso-md">${md(p)}</div></li>`
    : `<li class="paso"><div class="paso-md">${md(p.md)}</div>${p.por ? `<span class="paso-por">[${mdInline(p.por)}]</span>` : ''}</li>`
  ).join('')}</ol>`;
}

export function fichaHTML(b) {
  const fila = (etq, txt, clase = '') => txt
    ? `<div class="ficha-fila${clase}"><dt>${etq}</dt><dd>${md(txt)}</dd></div>` : '';
  return `<dl class="ficha">
    ${fila('Hip.', b.hip)}
    ${fila('Tesis', b.tes)}
    ${fila('Símb.', b.sim, ' ficha-sim')}
  </dl>`;
}

function margenHTML(b) {
  const notas = [];
  if (b.idea) notas.push(`<div class="nota-m tono-idea"><span class="nota-m-etq">Idea</span>${md(b.idea)}</div>`);
  (b.notas || []).forEach(n => notas.push(
    `<div class="nota-m tono-trampa"><span class="nota-m-etq">${mdInline(n.titulo || 'Ojo')}</span>${md(n.md)}</div>`));
  (b.obs || []).forEach(o => notas.push(`<div class="nota-m tono-obs"><span class="nota-m-etq">Observación</span>${md(o)}</div>`));
  (b.rincon || []).forEach(c => notas.push(`<div class="nota-m tono-rincon"><span class="nota-m-etq">Rincón</span>${md(c)}</div>`));
  if (!notas.length) return '';
  return `<aside class="margen" aria-label="Notas de estudio">${notas.join('')}</aside>`;
}

function tablaHTML(b) {
  return `<div class="tabla-wrap">
    ${b.titulo ? `<div class="tabla-tit">${mdInline(b.titulo)}</div>` : ''}
    <table class="tabla">
      <thead><tr>${b.cols.map(c => `<th>${mdInline(c)}</th>`).join('')}</tr></thead>
      <tbody>${b.filas.map(f => `<tr>${f.map(c => `<td>${mdInline(c)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>
  </div>`;
}

/** El rótulo de un resultado: «Prop. · §4», o el genérico de su tipo. */
export function rotulo(b) { return b.rot || KINDS[b.kind] || 'Resultado'; }

export function resultadoHTML(b, opciones = {}) {
  const clases = ['res', 'k-' + (b.kind || 'prop')];
  const enlace = opciones.sinEnlace ? `<span class="res-rot">${mdInline(rotulo(b))}</span>`
    : `<a class="res-rot" href="#/ref/${b.id}">${mdInline(rotulo(b))}</a>`;
  return `<div class="${clases.join(' ')}"${opciones.conId === false ? '' : ` id="${b.id}"`}>
    <header class="res-cab">
      ${enlace}
      ${b.nombre ? `<h3 class="res-nombre">${mdInline(b.nombre)}</h3>` : ''}
      ${b.hot ? `<span class="res-hot" title="Central para el control">${icono('estrella')}</span>` : ''}
      ${b.control ? '<span class="res-control" title="Entra en el Control 3">C3</span>' : ''}
      ${b.i3 ? '<span class="res-control" title="Para la I3">I3</span>' : ''}
      ${b.fuente ? `<span class="res-fuente">${mdInline(b.fuente)}</span>` : ''}
    </header>
    ${b.def ? `<div class="res-def">${md(b.def)}</div>` : fichaHTML(b)}
    ${opciones.sinDemo ? '' : demoHTML(b.demo, { origen: b.origen || 'apunte', titulo: b.demo_titulo })}
  </div>`;
}

/** La tarjeta de un jefe dentro de un nivel (o en la lista de jefes). */
export function tarjetaJefeHTML(j) {
  const vida = fasesVida(j);
  const ganadas = vida.filter(f => P.desafio(f.id).ok).length;
  const vencido = P.jefe(j.id).vencido;
  return `<a class="jf-tarjeta${vencido ? ' vencido' : ''}" href="#/jefe/${j.id}">
    <span class="jf-tarjeta-ico">${icono('corona')}</span>
    <span class="jf-tarjeta-txt">
      <span class="jf-tarjeta-etq">${vencido ? 'Jefe vencido' : j.secreto ? 'Jefe secreto' : 'Jefe'} · ${mdInline(j.fuente)}</span>
      <span class="jf-tarjeta-nom">${mdInline(j.nombre)}</span>
      <span class="jf-tarjeta-res">${mdInline(j.resumen)}</span>
    </span>
    <span class="jf-tarjeta-vida" aria-label="${ganadas} de ${vida.length} fases">
      <span class="jf-vida-barra"><i style="transform:scaleX(${(1 - ganadas / vida.length).toFixed(3)})"></i></span>
      <span class="jf-vida-num">${vencido ? '✓' : `${vida.length - ganadas}/${vida.length}`}</span>
    </span>
  </a>`;
}

export function bloqueHTML(b, i, ctx = {}) {
  switch (b.t) {
    case 'h':
      return `<h2 class="sub" id="${b.id || 'sub-' + i}"><span class="sub-floron" aria-hidden="true"></span>${mdInline(b.txt)}</h2>`;

    case 'p':
      return `<div class="parrafo${b.fuente && b.fuente.startsWith('Alegría') ? ' es-apunte' : ''}">${md(b.md)}</div>`;

    case 'res':
      return resultadoHTML(b) + margenHTML(b);

    case 'nota':
      return `<aside class="nota tono-${b.tono || 'idea'}">
        <span class="nota-etq">${b.tono === 'rincon' ? '' : 'Nota de estudio · '}${mdInline(b.titulo || '')}</span>
        <div class="nota-cuerpo">${md(b.md)}</div>
      </aside>`;

    case 'receta':
      return `<section class="receta"${b.id ? ` id="${b.id}"` : ''}>
        <span class="receta-etq">Manual del jugador</span>
        <h3 class="receta-tit">${mdInline(b.titulo)}</h3>
        <ol class="receta-pasos">${b.pasos.map(p => `<li>${md(p)}</li>`).join('')}</ol>
      </section>`;

    case 'fig':
      return figuraHTML(b);

    case 'reto':
      ctx.n = (ctx.n || 0) + 1;
      return desafioHTML(b, { n: ctx.n, etiqueta: b.valor === 5 ? 'Predice' : 'Desafío' });

    case 'musica':
      return musicaHTML();

    case 'jefe': {
      const j = jefe(b.jefe);
      return j ? `<div class="jf-en-nivel">${tarjetaJefeHTML(j)}</div>` : '';
    }

    case 'tabla':
      return tablaHTML(b);

    default:
      return '';
  }
}

/** Una referencia como chip (para el formulario y los jefes). */
export function chipRef(id, txt) {
  const e = REFS.get(id);
  if (!e) return '';
  return `<a class="chip" href="#/ref/${id}" data-ref="${id}">${mdInline(txt || rotulo(e.bloque))}</a>`;
}
