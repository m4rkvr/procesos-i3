/* ============================================================
   views/jefe.js — los jefes: un ejercicio, una pelea por fases

   Arriba, el jefe: su nombre, de dónde viene y su barra de VIDA, que es
   el número de fases que faltan. Debajo, el enunciado tal cual (crema),
   la estrategia plegada y las fases: cada acierto es un golpe (sonido de
   impacto, la barra se encoge, la tarjeta tiembla). Cuando cae la última
   fase de vida, el jefe cae: fanfarria, 50 XP y el desarrollo completo se
   abre solo. Las fases bonus dan XP y no cuentan para la vida.

   Mientras se está ante un jefe la música acelera (sonido/ambiente.js,
   zona 'jefe') y aparece un latido.

   El desarrollo y el compacto se pueden abrir en cualquier momento: van
   plegados y avisan que son la solución.
   ============================================================ */

import { md, mdInline, tipografiar } from '../math.js';
import { JEFES, jefe, jefesDe, fasesVida, DESAFIOS, mundo, MUNDOS } from '../../content/index.js';
import { desafioHTML, activarDesafios } from '../juego/desafio.js';
import * as P from '../juego/progreso.js';
import { celebrarTodo } from '../juego/aviso.js';
import * as ui from '../sonido/interfaz.js';
import { pasosHTML, tarjetaJefeHTML } from './bloques.js';
import { noEncontrado, resaltar, titular } from './comun.js';
import { icono } from './ornamentos.js';

function vidaHTML(j) {
  const vida = fasesVida(j);
  const quedan = vida.filter(f => !P.desafio(f.id).ok).length;
  const u = quedan / vida.length;
  return `<div class="jf-vida" data-vida aria-label="Vida del jefe: ${quedan} de ${vida.length}">
    <span class="jf-vida-etq">Vida</span>
    <span class="jf-vida-barra grande"><i style="transform:scaleX(${u.toFixed(3)})"></i></span>
    <span class="jf-vida-num">${quedan}/${vida.length}</span>
  </div>`;
}

export function vistaJefes(host) {
  titular('Jefes', 'Los jefes');
  const JC = jefesDe('cadena');
  const ctrl = JC.filter(j => j.control), otros = JC.filter(j => !j.control);
  const seccion = (M, tit, js) => js.length ? `<h2 class="h-seccion" data-mundo-sec="${M.id}"><span class="h-seccion-num">${M.chip}</span> ${M.nombre} · ${tit}</h2>
    <div class="jf-grilla">${js.map(tarjetaJefeHTML).join('')}</div>` : '';
  host.innerHTML = `
  <div class="pagina-media jefes-lista">
    <header class="cab-pagina">
      <span class="sobre etq">${icono('corona')} Los ejercicios</span>
      <h1 class="titulo-display">Jefes</h1>
      <p class="bajada">Cada ejercicio es un jefe y su vida son sus fases: resuelve una y le quitas un trozo. En la cadena, los del <strong>Control 3</strong> (la central del apunte y la Ayudantía 10). Para la <strong>I3</strong>: la historia previa (el mercado, Poisson) y la mesa de riesgo (cadenas a tiempo continuo, cap. 5), cada una con ejercicios de libro y casos reales de las finanzas.</p>
    </header>
    <h2 class="h-seccion" data-mundo-sec="cadena"><span class="h-seccion-num">C3</span> La cadena · para el control</h2>
    <div class="jf-grilla">${ctrl.map(tarjetaJefeHTML).join('')}</div>
    <h2 class="h-seccion" data-mundo-sec="cadena"><span class="h-seccion-num">I3</span> La cadena · rumbo a la interrogación</h2>
    <div class="jf-grilla">${otros.map(tarjetaJefeHTML).join('')}</div>
    ${MUNDOS.filter(M => M.id !== 'cadena').reverse().map(M => seccion(M, 'ejercicios de libro', jefesDe(M.id).filter(j => !j.contexto)) + seccion(M, 'casos reales', jefesDe(M.id).filter(j => j.contexto))).join('')}
  </div>`;
  celebrarTodo();
  tipografiar([host]);
}

export function vistaJefe(host, id, ancla) {
  const j = jefe(id);
  if (!j) return noEncontrado(host, { que: 'Este jefe no existe', volver: '#/jefes', volverTxt: 'Ver los jefes' });
  titular(j.nombre, `Jefe · ${j.nombre}`);
  P.visitar(j.id);
  const vencido = () => P.jefe(j.id).vencido;
  let nf = 0;

  host.innerHTML = `
  <article class="jefe${vencido() ? ' vencido' : ''}" data-jefe>
    <header class="jf-cab">
      <a class="cap-miga etq" href="#/jefes">${icono('corona')} Jefes · ${mundo(j.mundo).nombre} · ${mdInline(j.fuente)}</a>
      <div class="jf-cab-fila">
        <div class="jf-retrato" aria-hidden="true">${icono('corona')}</div>
        <div class="jf-cab-txt">
          <h1 class="jf-titulo">${mdInline(j.nombre)}</h1>
          <p class="cap-bajada">${mdInline(j.resumen)}</p>
          ${j.control ? '<span class="chip chip-control">Entra en el Control 3</span>'
            : mundo(j.mundo).fecha ? `<span class="chip chip-control">${j.secreto ? 'Secreto · ' : ''}${mundo(j.mundo).sigue ? 'Historia previa · ' : ''}I3 · ${mundo(j.mundo).fechaCorta}</span>` : '<span class="chip chip-mini">Para la I3</span>'}
        </div>
      </div>
      ${vidaHTML(j)}
      <p class="jf-derrota" data-derrota${vencido() ? '' : ' hidden'}>${icono('trofeo')} Vencido. El desarrollo está abierto abajo.</p>
    </header>

    ${j.contexto ? `<section class="jf-contexto">
      <span class="etq jf-contexto-etq">${icono('libro')} El caso real</span>
      <div class="jf-contexto-md">${md(j.contexto)}</div>
    </section>` : ''}

    <section class="jf-enunciado">
      <span class="etq jf-enunciado-etq">Enunciado · ${mdInline(j.fuente)}</span>
      <div class="jf-enunciado-md">${md(j.enunciado)}</div>
    </section>

    <details class="jf-estrategia">
      <summary>${icono('pista')} Estrategia (sin la solución)</summary>
      <div class="jf-estrategia-md">${md(j.estrategia)}</div>
    </details>

    <section class="jf-fases" aria-label="Fases">
      ${j.fases.map(f => desafioHTML(f, { n: f.bonus ? '★' : ++nf, etiqueta: f.bonus ? 'Bonus' : 'Fase' })).join('')}
    </section>

    <section class="jf-solucion">
      <details class="jf-desarrollo" id="desarrollo"${vencido() ? ' open' : ''}>
        <summary><span class="jf-sol-tit">Desarrollo completo</span><span class="jf-spoiler">${vencido() ? 'tu recompensa' : 'es la solución: primero pelea'}</span></summary>
        ${pasosHTML(j.desarrollo)}
      </details>
      <details class="jf-compacto" id="compacto"${vencido() ? ' open' : ''}>
        <summary><span class="jf-sol-tit">Cómo se escribe en ${j.mundo === 'cadena' ? 'el control' : 'la prueba'}</span><span class="jf-spoiler">la versión compacta</span></summary>
        <div class="jf-compacto-md">${md(j.compacto)}</div>
      </details>
      <div class="jf-trampas">
        <span class="etq">Trampas que cuestan puntos</span>
        <ul>${j.trampas.map(t => `<li>${mdInline(t)}</li>`).join('')}</ul>
      </div>
    </section>

    <nav class="cap-nav" aria-label="Otros jefes">
      ${(() => {
        const L = jefesDe(j.mundo), i = L.indexOf(j), a = L[i - 1], s = L[i + 1];
        return (a ? `<a class="cap-nav-a ant" href="#/jefe/${a.id}"><span class="etq">← Jefe anterior</span><span class="cap-nav-tit">${mdInline(a.nombre)}</span></a>` : `<a class="cap-nav-a ant" href="#/mapa/${j.mundo}"><span class="etq">← Volver</span><span class="cap-nav-tit">Al mapa</span></a>`) +
          (s ? `<a class="cap-nav-a sig" href="#/jefe/${s.id}"><span class="etq">Siguiente jefe →</span><span class="cap-nav-tit">${mdInline(s.nombre)}</span></a>` : `<a class="cap-nav-a sig" href="#/mapa/${j.mundo}"><span class="etq">Volver →</span><span class="cap-nav-tit">Al mapa</span></a>`);
      })()}
    </nav>
  </article>`;

  const raiz = host.querySelector('[data-jefe]');
  /* Los oyentes van en el artículo, no en #view: #view sobrevive a la vista. */
  activarDesafios(raiz, id2 => DESAFIOS.get(id2), {
    alResolver(idFase, st) {
      const fase = j.fases.find(f => f.id === idFase);
      const v = host.querySelector('[data-vida]');
      if (v) v.outerHTML = vidaHTML(j);
      if (fase && !fase.bonus && st.ok && !st.visto) {
        ui.impacto(0.12);
        raiz.classList.remove('golpe'); void raiz.offsetWidth; raiz.classList.add('golpe');
      }
      const vida = fasesVida(j);
      if (!vencido() && vida.every(f => P.desafio(f.id).ok)) {
        P.vencer(j.id, j.nombre);
        ui.vencido(0.5);
        raiz.classList.add('vencido', 'cayendo');
        const d = host.querySelector('[data-derrota]');
        if (d) d.hidden = false;
        ['#desarrollo', '#compacto'].forEach(s => { const el = host.querySelector(s); if (el) el.open = true; });
        const sp = host.querySelector('#desarrollo .jf-spoiler');
        if (sp) sp.textContent = 'tu recompensa';
      }
      celebrarTodo();
    }
  });

  celebrarTodo();
  tipografiar([host]).then(() => { if (ancla) resaltar(host, ancla); });
}
