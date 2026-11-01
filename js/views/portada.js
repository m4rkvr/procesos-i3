/* ============================================================
   views/portada.js — la pantalla de título

   Un póster de juego: «TIEMPO CONTINUO» grande, el emblema que se dibuja
   a trazos y, dentro, una partícula que SALTA entre los tres estados con
   esperas exponenciales de verdad (una cadena de tres estados corriendo
   en la portada). «Pulsa para empezar» es literal: el primer gesto
   despierta el audio y arranca la música (el navegador no deja antes).

   Debajo, la ficha del jugador (rango, XP, estrellas, jefes), qué está
   sonando y las puertas.
   ============================================================ */

import { mdInline, esc, tipografiar } from '../math.js';
import { CURSO } from '../../content/curso.js';
import { NIVELES, JEFES, MAPA, href, nombreNodo, RELAMPAGO } from '../../content/index.js';
import { CAJAS } from '../../content/formulario.js';
import { MINIJUEGOS } from '../../content/minijuegos.js';
import * as P from '../juego/progreso.js';
import { utilidades } from '../juego/logros.js';
import { celebrarTodo } from '../juego/aviso.js';
import { cadenaMusical, ACORDES } from '../sonido/ambiente.js';
import { cuandoDespierte } from '../sonido/mando.js';
import { portada as sonarPortada } from '../sonido/interfaz.js';
import { movimientoPermitido } from '../viz/motor.js';
import { azar } from '../viz/util.js';
import { emblema, verticesEmblema, icono } from './ornamentos.js';
import { titular } from './comun.js';

/* La cadena del emblema: tasas de salida (por segundo) y saltos. */
const V_EMB = [0.7, 0.9, 0.55];
const R_EMB = [[0, 0.6, 0.4], [0.5, 0, 0.5], [0.7, 0.3, 0]];

function animarParticula(host) {
  const p = host.querySelector('.po-emblema .emb-particula');
  if (!p || !movimientoPermitido()) return;
  const V = verticesEmblema(120, 126, 44);
  const rng = azar(Date.now() % 9973);
  let i = 0;
  function saltar() {
    if (!p.isConnected) return;
    const u = rng();
    let acum = 0, j = 0;
    for (; j < 3; j++) { acum += R_EMB[i][j]; if (u < acum) break; }
    i = Math.min(j, 2);
    p.setAttribute('cx', V[i][0].toFixed(1));
    p.setAttribute('cy', V[i][1].toFixed(1));
    p.classList.remove('salta'); void p.getBBox; p.classList.add('salta');
    setTimeout(saltar, 1000 * (-Math.log(1 - rng()) / V_EMB[i]));
  }
  /* Empieza cuando el emblema terminó de dibujarse. */
  setTimeout(saltar, 2600);
}

function fichaJugador() {
  const p = P.partida();
  const r = P.rango(p.xp);
  const u = utilidades(p);
  const est = NIVELES.reduce((s, n) => s + u.estrellas(n.id), 0);
  const jv = JEFES.filter(j => u.vencido(j.id)).length;
  const ult = MAPA.find(m => m.id === p.ultimo);
  const empezado = p.xp > 0 || Object.keys(p.visitados).length > 0;
  const pct = r.hasta ? (p.xp - r.desde) / (r.hasta - r.desde) : 1;
  return `<section class="po-jugador" aria-label="Tu partida">
    <div class="po-jug-rango">
      <span class="etq">Rango</span>
      <span class="po-jug-nombre">${esc(r.nombre)}</span>
      <span class="po-jug-barra" aria-hidden="true"><i style="transform:scaleX(${Math.max(0.02, pct).toFixed(3)})"></i></span>
      <span class="po-jug-sig">${r.siguiente ? `${p.xp} XP · faltan ${r.hasta - p.xp} para «${esc(r.siguiente)}»` : `${p.xp} XP · el rango más alto`}</span>
    </div>
    <div class="po-jug-datos">
      <span><b>${est}</b>/${NIVELES.length * 3} ${icono('estrella')}</span>
      <span><b>${jv}</b>/${JEFES.length} ${icono('corona')}</span>
    </div>
    <div class="po-jug-acc">
      ${empezado && ult
        ? `<a class="btn lleno po-empezar" href="${href(ult)}">▶ Continuar · ${mdInline(nombreNodo(ult))}</a><a class="btn" href="#/mapa">${icono('mapa')} Mapa</a>`
        : `<a class="btn lleno po-empezar" href="#/nivel/n0">▶ Empezar · Estado 0</a><a class="btn" href="#/mapa">${icono('mapa')} Ver el mapa</a>`}
    </div>
  </section>`;
}

function puertas() {
  const nRetos = NIVELES.reduce((s, n) => s + n.bloques.filter(b => b.t === 'reto').length, 0);
  const nCajas = CAJAS.reduce((s, g) => s + g.cajas.length, 0);
  return [
    ['#/mapa', 'Mapa', 'La materia como diagrama de una cadena: ocho estados para recorrer', `${nRetos} desafíos`],
    ['#/jefes', 'Jefes', 'La central telefónica y la Ayudantía 10, por fases y con su desarrollo', `${JEFES.length} jefes`],
    ['#/formulario', 'Formulario', 'Las cajas del control, con «Tapar» para recitar y «Si piden → usa»', `${nCajas} cajas`],
    ['#/relampago', 'Relámpago', 'Verdadero o falso contra el reloj', `${RELAMPAGO.length} preguntas`],
    ['#/arcade', 'Arcade', 'Cinco minijuegos: lluvia de filas, apuestas de relojes, memorama, la mecha, cronómetro', `${MINIJUEGOS.length} máquinas`],
    ['#/logros', 'Logros', 'Tu partida: rango, estrellas, jefes y logros', 'partida']
  ];
}

export function vistaPortada(host) {
  titular('', '');
  host.innerHTML = `
  <div class="portada">
    <section class="po-titulo">
      <span class="etq po-sobre">${CURSO.nombre} · ${CURSO.semestre} · ${CURSO.prueba}</span>
      <h1 class="po-grande"><span>Tiempo</span><span>continuo</span></h1>
      <p class="po-sub">Cadenas de Markov · <em>${CURSO.prueba}, ${CURSO.camino}</em></p>
      <div class="po-emblema">${emblema('emblema-grande', true)}</div>
      <p class="po-pulsa" data-pulsa>Pulsa cualquier tecla para encender la música</p>
      <p class="po-suena" data-suena hidden>${icono('nota')} <span data-suena-txt></span> <a href="#/nivel/n3/musica">¿qué es esto?</a></p>
    </section>

    ${fichaJugador()}

    <nav class="po-puertas" aria-label="Secciones">
      <h2 class="po-puertas-tit">Menú</h2>
      <ol class="po-lista">
        ${puertas().map(([h, tit, sub, cuenta], i) => `<li>
          <a class="po-puerta" href="${h}">
            <span class="po-num">${String(i + 1).padStart(2, '0')}</span>
            <span class="po-txt"><span class="po-tit">${tit}</span><span class="po-sub-p">${sub}</span></span>
            <span class="po-guia" aria-hidden="true"></span>
            <span class="po-cuenta-p">${cuenta}</span>
          </a>
        </li>`).join('')}
      </ol>
    </nav>

    <p class="po-pie">Prof. ${CURSO.profesor} · ayudante ${CURSO.ayudante} · ${mdInline(CURSO.alcance)}.</p>
  </div>`;

  sonarPortada();
  animarParticula(host);
  celebrarTodo();
  tipografiar([host]);

  /* Qué suena: el acorde (estado) de la cadena de la música. */
  const pulsa = host.querySelector('[data-pulsa]');
  const suena = host.querySelector('[data-suena]');
  const txt = host.querySelector('[data-suena-txt]');
  const reloj = setInterval(() => {
    if (!suena.isConnected) { clearInterval(reloj); return; }
    const c = cadenaMusical();
    if (!c || c.actual === null) return;
    pulsa.hidden = true;
    suena.hidden = false;
    txt.textContent = `Suena ${ACORDES[c.actual].nombre}: estado ${c.actual + 1} de una cadena de 5 acordes, desde hace ${Math.max(0, c.ahora - c.desde).toFixed(0)} s.`;
  }, 500);
  cuandoDespierte(() => { if (pulsa.isConnected) pulsa.textContent = 'Encendiendo…'; });
}
