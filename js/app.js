/* ============================================================
   app.js — arranque, cabecera, índice y tabla de rutas

   La arquitectura de funcional-i3 (y de integracion-i3 antes): rutas de
   hash —el servidor solo ve index.html—, contenido como datos en
   content/ y una ruta que no empareja cae en LA PRIMERA REGISTRADA, que
   es la portada. Por eso el orden de registro importa.

   Lo nuevo es el juego (js/juego/): la partida (XP, estrellas, jefes,
   logros), el marcador de la cabecera y los avisos. Es lo único que se
   guarda, y solo en este navegador.

   El sonido (js/sonido/) se engancha aquí: mando.js pone el botón, el
   primer gesto, los clics y la zona de la música; las vistas piden sus
   sonidos propios a interfaz.js.
   ============================================================ */

import * as router from './router.js';
import { tipografiar } from './math.js';
import { REFS, nivel, jefe, mundoDeNodo } from '../content/index.js';
import { esMundo } from '../content/mundos.js';
import { minijuego } from '../content/minijuegos.js';
import * as P from './juego/progreso.js';
import { emblema, icono } from './views/ornamentos.js';
import { indiceHTML } from './views/indice.js';
import { activarPrevias } from './views/previa.js';
import { instalarSonido, sonarRuta } from './sonido/mando.js';
import * as ui from './sonido/interfaz.js';
import { pintarMarcador } from './juego/aviso.js';

import { vistaPortada } from './views/portada.js';
import { vistaMapa } from './views/mapa.js';
import { vistaNivel } from './views/nivel.js';
import { vistaJefes, vistaJefe } from './views/jefe.js';
import { vistaFormulario } from './views/formulario.js';
import { vistaRelampago } from './views/relampago.js';
import { vistaLogros } from './views/logros.js';
import { vistaArcade, vistaMaquina } from './views/arcade.js';

const vista = () => document.getElementById('view');

/* ------------------------------------------------------------ tema */

function temaActual() {
  return document.documentElement.getAttribute('data-tema') || 'noche';
}

function pintarBotonTema() {
  const b = document.getElementById('botonTema');
  if (!b) return;
  const noche = temaActual() === 'noche';
  b.innerHTML = noche ? icono('sol') : icono('luna');
  b.setAttribute('aria-label', noche ? 'Cambiar a la versión clara' : 'Cambiar a la versión oscura');
}

function cambiarTema() {
  document.documentElement.setAttribute('data-tema', temaActual() === 'noche' ? 'dia' : 'noche');
  pintarBotonTema();
  ui.tema(temaActual() === 'dia');
}

/* ------------------------------------------------------------ índice */

function abrirIndice(abrir, sonar = true) {
  const ind = document.getElementById('indice');
  const boton = document.getElementById('botonIndice');
  if (!ind || !boton) return;
  const ya = !ind.hidden;
  const quiero = abrir === undefined ? !ya : abrir;
  if (quiero === ya) return;
  if (sonar) { if (quiero) ui.abrir(); else ui.cerrar(); }
  if (quiero) {
    ind.innerHTML = indiceHTML();
    ind.hidden = false;
    tipografiar([ind]);
    const cerrar = ind.querySelector('.indice-cerrar');
    if (cerrar) {
      cerrar.addEventListener('click', () => abrirIndice(false));
      cerrar.focus({ preventScroll: true });
    }
  } else {
    ind.hidden = true;
  }
  boton.setAttribute('aria-expanded', String(quiero));
  document.body.classList.toggle('indice-abierto', quiero);
}

/* ------------------------------------------------------------ marcar dónde se está */

const PESTANA = { nivel: 'mapa', jefe: 'jefes' };

/**
 * El mundo de la ruta: decide el acento (cian en la cadena, verde en el
 * mercado, naranja en la mesa de riesgo). Un nivel o un jefe dicen el suyo; el mapa, el que pide o el
 * del último nodo visitado; una máquina del arcade, el de la máquina.
 */
export function mundoDeRuta(partes) {
  const [a, b] = partes;
  if (a === 'nivel') { const n = nivel(b); return n ? n.mundo : 'cadena'; }
  if (a === 'jefe') { const j = jefe(b); return j ? j.mundo : 'cadena'; }
  if (a === 'mapa') return esMundo(b) ? b : mundoDeNodo(P.partida().ultimo);
  if (a === 'relampago') return esMundo(b) ? b : 'cadena';
  if (a === 'arcade' && b) { const m = minijuego(b); return m ? m.mundo : 'cadena'; }
  return 'cadena';
}

function marcarActiva() {
  const h = location.hash.split('?')[0] || '#/';
  const partes = h.replace(/^#\/?/, '').split('/');
  document.documentElement.setAttribute('data-mundo', mundoDeRuta(partes));
  document.body.classList.toggle('en-portada', h === '#/' || h === '#');
  document.body.classList.toggle('ante-jefe', partes[0] === 'jefe');
  document.body.classList.toggle('en-arcade', partes[0] === 'arcade');
  const p = PESTANA[partes[0]] || partes[0];
  document.querySelectorAll('[data-pestana]').forEach(a => {
    a.classList.toggle('activa', a.dataset.pestana === p);
  });
}

/* ------------------------------------------------------------ rutas */

function montar(fn) {
  return (args) => {
    const v = vista();
    abrirIndice(false, false);
    v.innerHTML = '';
    v.classList.remove('entrando');
    marcarActiva();
    window.scrollTo(0, 0);
    try {
      fn(v, args || {});
    } catch (e) {
      console.error(e);
      v.innerHTML = `<div class="vacio"><h1>Algo se rompió</h1>
        <p class="muted">${e.message}</p>
        <pre class="error-pila">${e.stack || ''}</pre></div>`;
    }
    void v.offsetWidth;
    v.classList.add('entrando');
  };
}

/* `/` VA LA PRIMERA: es la red del router. */
router.ruta('/',                       montar(vistaPortada));
router.ruta('/mapa',                   montar(v => vistaMapa(v)));
router.ruta('/mapa/:mundo',            montar((v, a) => vistaMapa(v, a.mundo)));
router.ruta('/nivel/:id',              montar((v, a) => vistaNivel(v, a.id)));
router.ruta('/nivel/:id/:ancla',       montar((v, a) => vistaNivel(v, a.id, a.ancla)));
router.ruta('/jefes',                  montar(v => vistaJefes(v)));
router.ruta('/jefe/:id',               montar((v, a) => vistaJefe(v, a.id)));
router.ruta('/jefe/:id/:ancla',        montar((v, a) => vistaJefe(v, a.id, a.ancla)));
router.ruta('/formulario',             montar(v => vistaFormulario(v)));
router.ruta('/formulario/:id',         montar((v, a) => vistaFormulario(v, a.id)));
router.ruta('/relampago',              montar(v => vistaRelampago(v)));
router.ruta('/relampago/:mundo',       montar((v, a) => vistaRelampago(v, esMundo(a.mundo) ? a.mundo : 'cadena')));
router.ruta('/logros',                 montar(v => vistaLogros(v)));
router.ruta('/arcade',                 montar(v => vistaArcade(v)));
router.ruta('/arcade/:id',             montar((v, a) => vistaMaquina(v, a.id)));

/* Un enlace a un resultado, dondequiera que viva ([[id]] en el contenido). */
router.ruta('/ref/:id', (a) => {
  const e = REFS.get(a.id);
  if (!e) return router.navegar('/mapa', true);
  router.navegar(`/nivel/${e.nivel.id}/${encodeURIComponent(a.id)}`, true);
});

/* ------------------------------------------------------------ arranque */

function atajos(ev) {
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
  const t = ev.target;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
  if (ev.key === 'Escape') abrirIndice(false);
  if (ev.key === 'i' && !document.querySelector('.mj-escenario')) abrirIndice();
  if (ev.key === 'm' && !document.body.classList.contains('indice-abierto') && !document.querySelector('.mj-escenario')) router.navegar('/mapa');
}

function arrancar() {
  const ce = document.getElementById('cabEmblema');
  if (ce) ce.innerHTML = emblema('cab-emblema');
  const co = document.getElementById('colofonEmblema');
  if (co) co.innerHTML = emblema('colofon-emblema');
  pintarBotonTema();
  pintarMarcador();

  const bt = document.getElementById('botonTema');
  if (bt) bt.addEventListener('click', cambiarTema);
  const bi = document.getElementById('botonIndice');
  if (bi) bi.addEventListener('click', () => abrirIndice());
  const ind = document.getElementById('indice');
  if (ind) ind.addEventListener('click', ev => {
    const a = ev.target && ev.target.closest ? ev.target.closest('a') : null;
    if (a) abrirIndice(false, false);
  });
  window.addEventListener('keydown', atajos);
  instalarSonido();

  activarPrevias();
  router.onCambio(r => { marcarActiva(); sonarRuta(r); });
  router.iniciar();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
else arrancar();
