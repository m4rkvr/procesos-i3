/* ============================================================
   views/arcade.js — el arcade: cinco máquinas de la materia del control

   #/arcade         el vestíbulo: cada máquina con su arte, qué entrena,
                    tu récord y tus medallas, agrupadas por mundo (las
                    cinco de la cadena y las tres del mercado);
   #/arcade/<id>    una máquina: la pantalla de inicio (cómo se juega y
                    los umbrales de las medallas), la partida (la pone el
                    módulo de js/minijuegos/) y la de fin (puntaje, récord,
                    medallas nuevas, XP, qué nivel repasar).

   Mientras se está en el arcade la música acelera y late (zona 'arcade').
   Los récords y las medallas se guardan en la partida (juego/progreso.js).
   ============================================================ */

import { md, mdInline, tipografiar, esc } from '../math.js';
import { MINIJUEGOS, minijuego, medallasDe } from '../../content/minijuegos.js';
import { nivel, rotuloNivel } from '../../content/index.js';
import * as P from '../juego/progreso.js';
import { celebrarTodo } from '../juego/aviso.js';
import * as ui from '../sonido/interfaz.js';
import { arte, medallasHTML } from '../minijuegos/comun.js';
import * as filas from '../minijuegos/filas.js';
import * as relojes from '../minijuegos/relojes.js';
import * as memorama from '../minijuegos/memorama.js';
import * as mecha from '../minijuegos/mecha.js';
import * as cronometro from '../minijuegos/cronometro.js';
import * as esPoisson from '../minijuegos/es-poisson.js';
import * as sobreBajo from '../minijuegos/sobre-bajo.js';
import * as pizarra from '../minijuegos/pizarra.js';
import * as comite from '../minijuegos/comite.js';
import { MUNDOS } from '../../content/mundos.js';
import { noEncontrado, titular } from './comun.js';
import { icono } from './ornamentos.js';

const MODULOS = { filas, relojes, memorama, mecha, cronometro, 'es-poisson': esPoisson, 'sobre-bajo': sobreBajo, pizarra, comite };

const COMO = {
  filas: [
    'Caen filas de generadores con un hueco. La de más abajo está marcada: escribe lo que falta y Enter.',
    'Si una fila toca el suelo pierdes una vida; con tres, se acaba.',
    'Cada 6 filas sube el nivel: más rápido y preguntas nuevas (q_ij desde v y r, y r_ij desde la fila).',
    'Acertar seguido multiplica: ×2 desde 4 seguidas, ×3 desde 8.'
  ],
  relojes: [
    'Diez rondas, tres relojes exponenciales con su tasa. La casa paga una cuota por cada resultado.',
    'Apuestas 10 fichas a una opción, o pasas. Después corre la carrera.',
    'Lo que cuenta son las buenas decisiones: elegir la opción con mayor valor esperado (p·cuota − 1) si es positivo, o pasar si ninguna lo es.',
    'P(gana j) = q_j / v y P(el primero suena antes de t) = 1 − e^(−v t).'
  ],
  memorama: [
    'Doce cartas boca abajo: seis escenarios y sus seis generadores.',
    'Da vuelta dos por jugada. Si son pareja, se quedan.',
    'Menos jugadas, mejor medalla. Hay gemelas: un barbero o dos, un técnico o dos.'
  ],
  mecha: [
    'Cinco rondas. Enciendes una mecha que dura un exp(λ); cada segundo encendida suma 10 puntos.',
    '¡Plantarse! (o la barra espaciadora) guarda los puntos de la ronda; si explota antes, se pierden.',
    'Mira el riesgo del próximo segundo mientras arde: no cambia. Al final de cada ronda verás cuánto valía tu decisión.'
  ],
  cronometro: [
    'Sesenta segundos. Una cuenta del control a la vez: escribe y Enter.',
    'Si fallas, ves la respuesta y pasas a la siguiente; «Saltar» también la muestra.',
    'Vale todo lo que escribirías en un papel: 5/6, 0,25, e^-2.'
  ],
  'es-poisson': [
    'Diez rondas. Tres cintas de una hora, con más o menos las mismas operaciones.',
    'Una es un proceso de Poisson; otra, un algoritmo que opera a ritmo casi fijo; la otra, un mercado en ráfagas.',
    'Toca la de Poisson. Pista: tiene racimos y huecos, pero no tantos como un mercado nervioso ni tan pocos como un metrónomo.'
  ],
  'sobre-bajo': [
    'Diez rondas. Un escenario con su tasa, una ventana de tiempo y una línea k.',
    'La casa paga cuotas por «más de k» y por «k o menos» eventos en la ventana. Apuestas 10 fichas a una, o pasas.',
    'Cuentan las buenas decisiones: la opción de mayor valor esperado (p·cuota − 1) si es positivo, o pasar.',
    'El número de eventos en la ventana es Poisson de media λt: P(N ≤ k) = Σ e^(−λt) (λt)^j / j!.'
  ],
  comite: [
    'Sesenta segundos frente al comité: una cuenta de cadenas a tiempo continuo a la vez.',
    'Si fallas, ves la respuesta y pasas a la siguiente; «Saltar» también la muestra.',
    'Vale lo que escribirías en un papel: 1/7, 0,04, 2/3(1-e^-3).'
  ],
  pizarra: [
    'Sesenta segundos en la pizarra de la mesa de dinero: una cuenta del proceso de Poisson a la vez.',
    'Si fallas, ves la respuesta y pasas a la siguiente; «Saltar» también la muestra.',
    'Vale lo que escribirías en un papel, factoriales incluidos: 3/8, 0,25, e^-2·2^3/3!.'
  ]
};

function umbrales(m) {
  const s = m.mejor === 'menor' ? '≤' : '≥';
  return ['Bronce', 'Plata', 'Oro'].map((n, k) => `<span class="mj-umbral m-${['bronce', 'plata', 'oro'][k]}"><i class="mj-medalla on m-${['bronce', 'plata', 'oro'][k]}"></i> ${n} ${m.mejor === 'menor' && k === 0 ? 'terminar' : `${s} ${m.medallas[k]}`}</span>`).join('');
}

function recordHTML(m) {
  const r = P.minijuego(m.id);
  return `<span class="mj-record">${r.mejor === null ? 'sin récord' : `récord ${r.mejor} ${esc(m.unidad)}`}</span>${medallasHTML(r.medallas)}`;
}

/* ------------------------------------------------------------ el vestíbulo */

export function vistaArcade(host) {
  titular('Arcade', 'El arcade');
  const total = MINIJUEGOS.reduce((s, m) => s + P.minijuego(m.id).medallas, 0);
  const cabina = (m, i) => `
      <a class="mj-cabina" href="#/arcade/${m.id}">
        <span class="mj-cabina-num">${String(i + 1).padStart(2, '0')}</span>
        <span class="mj-cabina-arte">${arte(m.icono)}</span>
        <span class="mj-cabina-nom">${esc(m.nombre)}</span>
        <span class="mj-cabina-res">${esc(m.resumen)}</span>
        <span class="mj-cabina-ent"><span class="etq">Entrena</span> ${mdInline(m.entrena)}</span>
        <span class="mj-cabina-pie">${recordHTML(m)}<span class="mj-cabina-jugar">Jugar →</span></span>
      </a>`;
  host.innerHTML = `
  <div class="pagina arcade">
    <header class="cab-pagina">
      <span class="sobre etq">${icono('rayo')} Minijuegos del Control 3 y de la I3</span>
      <h1 class="titulo-display">Arcade</h1>
      <p class="bajada">${MINIJUEGOS.length} máquinas, cada una para una destreza: cinco de la cadena, tres del mercado (la historia previa) y el comité de la mesa de riesgo. Bronce, plata y oro dan XP la primera vez. Llevas <strong>${total}</strong> de ${MINIJUEGOS.length * 3} medallas.</p>
    </header>
    ${MUNDOS.map(M => `
    <h2 class="h-seccion mj-mundo-tit" data-mundo-sec="${M.id}"><span class="h-seccion-num">${M.chip}</span> ${esc(M.nombre)} · ${esc(M.tema)}</h2>
    <div class="mj-cabinas" data-mundo-sec="${M.id}">${MINIJUEGOS.filter(m => m.mundo === M.id).map((m, i) => cabina(m, i)).join('')}</div>`).join('')}
  </div>`;
  celebrarTodo();
  tipografiar([host]);
}

/* ------------------------------------------------------------ una máquina */

export function vistaMaquina(host, id) {
  const m = minijuego(id);
  if (!m) return noEncontrado(host, { que: 'Esa máquina no existe', volver: '#/arcade', volverTxt: 'Ir al arcade' });
  titular(m.nombre, `Arcade · ${m.nombre}`);
  host.innerHTML = `
  <div class="pagina-media arcade-maquina mj-${m.id}">
    <a class="cap-miga etq" href="#/arcade">${icono('rayo')} Arcade</a>
    <header class="mj-cab">
      <span class="mj-cab-arte">${arte(m.icono)}</span>
      <div class="mj-cab-txt">
        <h1 class="mj-titulo">${esc(m.nombre)}</h1>
        <p class="mj-entrena"><span class="etq">Entrena</span> ${mdInline(m.entrena)}</p>
        <p class="mj-cab-record" data-record>${recordHTML(m)}</p>
      </div>
    </header>
    <section class="mj-pantalla" data-pantalla></section>
  </div>`;
  const pantalla = host.querySelector('[data-pantalla]');

  function inicio() {
    pantalla.innerHTML = `<div class="mj-inicio">
      <p class="mj-resumen">${esc(m.resumen)}</p>
      <ol class="mj-como">${COMO[m.id].map(t => `<li>${esc(t)}</li>`).join('')}</ol>
      <p class="mj-umbrales">${umbrales(m)} <span class="muted">(en ${esc(m.unidad)})</span></p>
      <button type="button" class="btn lleno mj-jugar mj-solo">▶ Jugar</button>
    </div>`;
    pantalla.querySelector('.mj-jugar').addEventListener('click', jugar);
  }

  function jugar() {
    pantalla.innerHTML = '<div class="mj-escenario"></div>';
    MODULOS[m.id].jugar(pantalla.querySelector('.mj-escenario'), fin);
  }

  function fin(puntaje, detalle) {
    if (!pantalla.isConnected) return;
    const antes = P.minijuego(m.id).medallas;
    const med = medallasDe(m, puntaje);
    const res = P.registrarPartida(m.id, puntaje, m.mejor, med, m.nombre);
    ui.entregar();
    const repasar = (m.niveles || []).map(n => nivel(n)).filter(Boolean)
      .map(n => `<a class="chip" href="#/nivel/${n.id}">${rotuloNivel(n)} · ${mdInline(n.titulo)}</a>`).join('');
    pantalla.innerHTML = `<div class="mj-fin">
      <span class="etq">Fin de la partida</span>
      <span class="mj-fin-n">${puntaje}</span>
      <span class="mj-fin-u">${esc(m.unidad)}${res.record ? ' · <b class="mj-nuevo-record">¡récord!</b>' : ''}</span>
      ${medallasHTML(med, res.nuevas ? 'nuevas' : '')}
      <p class="mj-fin-det">${md(detalle)}</p>
      ${res.nuevas ? `<p class="mj-fin-xp">+${res.dio} XP por ${res.nuevas === 1 ? 'la medalla nueva' : 'las medallas nuevas'}</p>` : (med <= antes && med < 3 ? `<p class="mj-fin-sig muted">Siguiente medalla: ${m.mejor === 'menor' ? '≤' : '≥'} ${m.medallas[med]} ${esc(m.unidad)}.</p>` : '')}
      <div class="mj-fin-acc">
        <button type="button" class="btn lleno mj-otra mj-solo">Otra vez</button>
        <a class="btn" href="#/arcade">Volver al arcade</a>
      </div>
      ${repasar ? `<p class="mj-fin-repasa"><span class="etq">Repasa</span> ${repasar}</p>` : ''}
    </div>`;
    pantalla.querySelector('.mj-otra').addEventListener('click', jugar);
    const r = host.querySelector('[data-record]');
    if (r) r.innerHTML = recordHTML(m);
    celebrarTodo();
    tipografiar([pantalla]);
  }

  inicio();
  celebrarTodo();
  tipografiar([host]);
}
