/* ============================================================
   sonido/mando.js — dónde se engancha el sonido a la página

   El de funcional-i3, con la ZONA de la música (ambiente.js):

   · El PRIMER GESTO despierta el audio y arranca la música (el navegador
     no deja sonar nada antes). En la portada eso es «Pulsa para empezar»,
     como en una consola.
   · El BOTÓN de la cabecera pasa por Sonido (música y efectos) → Efectos
     → Silencio; la tecla S hace lo mismo. Sus cuatro barras son el
     espectro de la salida; con el ratón encima aparece el volumen.
   · Un CLIC suave en lo pulsable que no suena por su cuenta; abrir o
     cerrar un desplegable suena a abrir o a cerrar.
   · En una máquina del ARCADE la música pasa a la zona 'arcade': tasas
     ×1,5 y un latido a 100 por minuto.
   · PASAR el ratón por las puertas toca una nota por puerta.
   · CAMBIAR DE PÁGINA suena a aire que cruza hacia donde se va y fija la
     zona de la música: ante un jefe la cadena se acelera y aparece el
     latido; en el mapa y en la materia, calma.
   · Con la pestaña oculta, el audio se suspende.

   Las preferencias de sonido no se guardan: al recargar vuelve a
   «Sonido» y al 70 %. (Lo único que se guarda es el progreso del juego,
   ver js/juego/progreso.js.)
   ============================================================ */

import * as M from './motor.js';
import * as ambiente from './ambiente.js';
import * as ui from './interfaz.js';

const SUENAN_SOLOS = [
  '#sonidoBtn', '.cab-volumen', '#botonTema', '#botonIndice', '.indice-cerrar',
  '.fg-controles', '.ds-op', '.ds-comprobar', '.ds-vf', '.ds-pista', '.jf-rendirse',
  '.mapa-nodo', '.rl-b', '.rl-comenzar', '.rl-otra', '.f-tapar', '.pg-reiniciar', '.po-empezar', '.mj-solo'
].join(', ');

const PULSABLE = 'a[href], button, summary, input[type="checkbox"], input[type="radio"]';

const PUERTAS = ['.cab-nav a', '.po-puerta', '.indice-item a', '.mapa-nodo', '.jf-tarjeta', '.cap-nav-a', '.mj-cabina'];

/* El orden de las secciones: la nota de cada una y hacia dónde cruza el aire. */
const SECCIONES = ['', 'mapa', 'nivel', 'jefes', 'jefe', 'formulario', 'relampago', 'arcade', 'logros'];

const ETIQUETA = { todo: 'Sonido', efectos: 'Efectos', mudo: 'Silencio' };
const AYUDA = {
  todo: 'Sonido: música y efectos. Pulsa para dejar solo los efectos (S)',
  efectos: 'Sonido: solo los efectos, sin música. Pulsa para silenciar (S)',
  mudo: 'Sonido apagado. Pulsa para encender la música y los efectos (S)'
};

export function modo() {
  if (!M.AJUSTES.sonido) return 'mudo';
  return M.AJUSTES.ambiente ? 'todo' : 'efectos';
}

/* ------------------------------------------------------------ despertar */

let despierto = false;
const alDespertar = [];
/** Para las vistas que muestran la música (portada, nivel 3): avisa cuando suena. */
export function cuandoDespierte(fn) { if (despierto) fn(); else alDespertar.push(fn); }

function despertar() {
  if (!M.AJUSTES.sonido || !M.despertar()) return false;
  if (M.AJUSTES.ambiente) ambiente.iniciarAmbiente();
  medidor();
  if (!despierto) {
    despierto = true;
    if (typeof document !== 'undefined') document.documentElement.classList.add('con-audio');
    alDespertar.splice(0).forEach(fn => { try { fn(); } catch (e) { /* nada */ } });
  }
  return true;
}

/* ------------------------------------------------------------ el botón */

function pintar() {
  const b = typeof document !== 'undefined' && document.getElementById('sonidoBtn');
  if (!b) return;
  const m = modo();
  const txt = b.querySelector('.cab-sonido-txt');
  if (txt) txt.textContent = ETIQUETA[m];
  b.setAttribute('aria-label', AYUDA[m]);
  b.title = AYUDA[m];
  b.classList.toggle('mudo', m === 'mudo');
  b.classList.toggle('sin-ambiente', m === 'efectos');
}

export function ciclar() {
  const m = modo();
  if (m === 'todo') {
    M.AJUSTES.ambiente = false;
    ambiente.pararAmbiente();
    ui.cerrar();
  } else if (m === 'efectos') {
    ui.apagar();
    M.silenciar(true, 0.35);
  } else {
    M.AJUSTES.ambiente = true;
    M.silenciar(false);
    despertar();
    ui.encender();
  }
  pintar();
}

const REPOSO = [0.45, 0.8, 0.6, 0.35];
let midiendo = false;
function medidor() {
  if (midiendo || typeof requestAnimationFrame !== 'function' || typeof document === 'undefined') return;
  const barras = Array.from(document.querySelectorAll('#sonidoBtn .barra'));
  if (!barras.length) return;
  let quieto = false;
  try { quieto = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { /* sin matchMedia */ }
  midiendo = true;
  let ultimo = 0;
  const cuadro = ts => {
    if (!M.vivo()) {
      midiendo = false;
      barras.forEach(b => { b.style.transform = ''; });
      return;
    }
    requestAnimationFrame(cuadro);
    if (ts - ultimo < 66) return;
    ultimo = ts;
    const e = quieto ? REPOSO : M.espectro();
    barras.forEach((b, i) => {
      const f = quieto ? REPOSO[i] : 0.12 + 0.88 * Math.min(1, e[i] || 0);
      b.style.transform = `scaleY(${f.toFixed(3)})`;
    });
  };
  requestAnimationFrame(cuadro);
}

/* ------------------------------------------------------------ clics y puertas */

function alClic(ev) {
  if (!M.vivo()) return;
  const el = ev.target && ev.target.closest ? ev.target.closest(PULSABLE) : null;
  if (!el || el.disabled || el.closest(SUENAN_SOLOS)) return;
  if (el.tagName === 'SUMMARY') {
    const d = el.parentElement;
    if (d && d.tagName === 'DETAILS') { if (d.open) ui.cerrar(); else ui.abrir(); return; }
  }
  if (el.tagName === 'INPUT') { ui.interruptor(!!el.checked); return; }
  ui.clic();
}

let sobre = null;
function alPasar(ev) {
  if ((ev.pointerType && ev.pointerType !== 'mouse') || !M.vivo()) return;
  const el = ev.target && ev.target.closest ? ev.target.closest(PUERTAS.join(', ')) : null;
  if (!el || el === sobre) return;
  sobre = el;
  const sel = PUERTAS.find(s => el.matches(s));
  const i = Array.prototype.indexOf.call(document.querySelectorAll(sel), el);
  ui.tic(Math.max(0, i));
}

function alSalir(ev) {
  if (sobre && !(ev.relatedTarget && sobre.contains(ev.relatedTarget))) sobre = null;
}

function alTeclear(ev) {
  if (ev.key !== 's' && ev.key !== 'S') return;
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
  const t = ev.target;
  const tag = t && t.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
  ciclar();
}

/* ------------------------------------------------------------ cambiar de página */

function posicion(partes) {
  const s = Math.max(0, SECCIONES.indexOf(partes[0] || ''));
  const sub = partes[1] || '';
  const num = /(\d+)\D*$/.exec(sub);
  const k = num ? Number(num[1]) : sub ? 1 : 0;
  return { s, k };
}

/** La zona de la música según la ruta. */
export function zonaDe(partes, mundo = (typeof document !== 'undefined' && document.documentElement.getAttribute('data-mundo')) || 'cadena') {
  if (partes[0] === 'jefe') return 'jefe';
  if (partes[0] === 'arcade' && partes[1]) return 'arcade';
  if (partes[0] === 'mapa' || partes[0] === 'jefes') return 'mapa';
  /* Fuera de la cadena (app.js marca data-mundo antes de sonar la ruta), cada mundo tiene su zona:
     en el mercado las campanas siguen la U de una sesión; en la mesa de riesgo la música tiene régimen. */
  if (mundo === 'mercado' || mundo === 'riesgo') return mundo;
  return 'calma';
}

let antes = null;
let lectura = 0;

export function sonarRuta(r) {
  const partes = (r && r.partes) || [];
  if (partes[0] === 'ref') return;
  ambiente.zona(zonaDe(partes));
  const clave = (partes[0] || '') + '/' + (partes[1] || '');
  const pos = posicion(partes);
  const previa = antes;
  antes = { clave, pos };
  if (!previa || previa.clave === clave) return;
  if (typeof clearTimeout === 'function') clearTimeout(lectura);
  M.nivelAmbiente(1, 2);
  if (typeof setTimeout === 'function') lectura = setTimeout(() => M.nivelAmbiente(0.7, 6), 25000);
  if (!partes[0]) return;
  /* Del mapa a un nivel suena el salto (views/mapa.js); aquí no se dobla. */
  if (previa.clave.startsWith('mapa/') && partes[0] === 'nivel') return;
  const adelante = pos.s !== previa.pos.s ? pos.s > previa.pos.s : pos.k >= previa.pos.k;
  ui.navegar(pos.s + pos.k, adelante ? 1 : -1);
}

/* ------------------------------------------------------------ instalar */

export function instalarSonido() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const gesto = () => { despertar(); };
  ['pointerdown', 'pointerup', 'keydown', 'touchend'].forEach(t => window.addEventListener(t, gesto, true));
  document.addEventListener('click', alClic);
  document.addEventListener('pointerover', alPasar);
  document.addEventListener('pointerout', alSalir);
  window.addEventListener('keydown', alTeclear);
  document.addEventListener('visibilitychange', () => M.suspender(document.hidden));

  const b = document.getElementById('sonidoBtn');
  if (b) b.addEventListener('click', ciclar);
  const vol = document.getElementById('volumen');
  if (vol) {
    vol.value = String(Math.round(M.AJUSTES.volumen * 100));
    vol.addEventListener('input', () => {
      const v = Number(vol.value) / 100;
      M.volumen(v);
      ui.deslizar(v);
    });
  }
  pintar();
}
