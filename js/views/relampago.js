/* ============================================================
   views/relampago.js — la arena: verdadero o falso contra el reloj

   Una ronda: las dieciséis afirmaciones barajadas y ocho minutos. Cada
   respuesta se corrige al instante (con su porqué y la caja del
   formulario que la decide). Acertar una por primera vez da 5 XP; una
   ronda perfecta, el logro «Relámpago». Faltando un minuto suena un
   aviso; al vencer, la alarma, y lo que quedó sin responder cuenta mal.

   Una arena por mundo: #/relampago (la cadena), #/relampago/mercado (la
   historia previa, Poisson) y #/relampago/riesgo (la I3, cap. 5), cada
   una con su logro.
   ============================================================ */

import { md, mdInline, tipografiar } from '../math.js';
import { MINUTOS_RELAMPAGO } from '../../content/relampago.js';
import { relampagoDe, mundo, MUNDOS } from '../../content/index.js';
import { caja } from '../../content/formulario.js';
import * as P from '../juego/progreso.js';
import { marcarLogro } from '../juego/logros.js';
import { celebrarTodo } from '../juego/aviso.js';
import * as ui from '../sonido/interfaz.js';
import { azar } from '../viz/util.js';
import { titular } from './comun.js';
import { icono } from './ornamentos.js';

let reloj = 0;

function barajar(lista) {
  const a = lista.slice(), rng = azar(Date.now() % 100003);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

const mmss = s => `${Math.floor(s / 60)}:${String(Math.max(0, Math.floor(s % 60))).padStart(2, '0')}`;

function preguntaHTML(q, k) {
  const c = caja(q.caja);
  return `<li class="rl-q" data-q="${q.id}">
    <div class="rl-q-cab"><span class="rl-n">${String(k + 1).padStart(2, '0')}</span><div class="rl-md">${md(q.md)}</div></div>
    <div class="rl-bs">
      <button type="button" class="rl-b" data-v="v">Verdadero</button>
      <button type="button" class="rl-b" data-v="f">Falso</button>
    </div>
    <div class="rl-porque" hidden>${md(q.porque)}${c ? ` <a class="chip chip-caja" href="#/formulario/${c.id}">${mdInline(c.nombre)}</a>` : ''}</div>
  </li>`;
}

export function vistaRelampago(host, m = 'cadena') {
  const M = mundo(m);
  const RELAMPAGO = relampagoDe(M.id);
  titular(`Relámpago · ${M.nombre}`, `La arena del relámpago · ${M.nombre}`);
  clearInterval(reloj);
  host.innerHTML = `
  <div class="pagina-media relampago">
    <header class="cab-pagina">
      <span class="sobre etq">${icono('rayo')} La arena · ${M.etiqueta}</span>
      <h1 class="titulo-display">Relámpago</h1>
      <p class="bajada">${RELAMPAGO.length} afirmaciones de <strong>${M.nombre.toLowerCase()}</strong> (${M.tema.toLowerCase()}), verdadero o falso, en ${MINUTOS_RELAMPAGO} minutos. Cada una se corrige al tiro.</p>
      <p class="rl-otra">${MUNDOS.filter(x => x.id !== M.id).map(x => `<a class="chip" href="${x.relampagoRuta}">Arena de ${x.nombre.toLowerCase()} →</a>`).join(' ')}</p>
    </header>
    <div class="rl-tablero" data-tablero>
      <button type="button" class="btn lleno rl-comenzar">${icono('reloj')} Comenzar la ronda</button>
    </div>
    <ol class="rl-lista" data-lista hidden></ol>
  </div>`;

  const tablero = host.querySelector('[data-tablero]');
  const lista = host.querySelector('[data-lista]');
  let ronda = null;

  function pintarTablero() {
    if (!ronda) return;
    const quedan = Math.max(0, ronda.fin - Date.now()) / 1000;
    const total = ronda.preguntas.length;
    tablero.innerHTML = `<div class="rl-reloj${quedan < 60 ? ' urgente' : ''}">${icono('reloj')} <span>${mmss(quedan)}</span></div>
      <div class="rl-marcador"><b>${ronda.bien}</b> bien · <b>${ronda.mal}</b> mal · ${total - ronda.bien - ronda.mal} sin responder</div>`;
  }

  function terminar(porTiempo) {
    clearInterval(reloj);
    if (!ronda || ronda.terminada) return;
    ronda.terminada = true;
    lista.querySelectorAll('.rl-q:not(.respondida)').forEach(li => {
      li.classList.add('respondida', 'mal');
      li.querySelectorAll('.rl-b').forEach(b => { b.disabled = true; });
      const q = RELAMPAGO.find(x => x.id === li.dataset.q);
      const b = li.querySelector(`.rl-b[data-v="${q.v ? 'v' : 'f'}"]`);
      if (b) b.classList.add('es-correcta');
      li.querySelector('.rl-porque').hidden = false;
      ronda.mal++;
    });
    if (porTiempo) ui.alarma(); else ui.entregar();
    const total = ronda.preguntas.length;
    if (ronda.bien === total) { marcarLogro(M.logroRelampago); }
    tablero.innerHTML = `<div class="rl-final">
      <span class="rl-final-n">${ronda.bien}/${total}</span>
      <span class="rl-final-t">${ronda.bien === total ? '¡Ronda perfecta!' : porTiempo ? 'Se acabó el tiempo.' : 'Ronda terminada.'}</span>
      <button type="button" class="btn lleno rl-otra">Otra ronda</button>
    </div>`;
    celebrarTodo();
    tipografiar([lista]);
  }

  function comenzar() {
    ronda = { preguntas: barajar(RELAMPAGO), fin: Date.now() + MINUTOS_RELAMPAGO * 60000, bien: 0, mal: 0, avisado: false, terminada: false };
    lista.innerHTML = ronda.preguntas.map(preguntaHTML).join('');
    lista.hidden = false;
    ui.comenzar();
    pintarTablero();
    tipografiar([lista]);
    clearInterval(reloj);
    reloj = setInterval(() => {
      if (!host.isConnected || !lista.isConnected) { clearInterval(reloj); return; }
      const quedan = (ronda.fin - Date.now()) / 1000;
      if (quedan <= 60 && !ronda.avisado) { ronda.avisado = true; ui.aviso(); }
      if (quedan <= 0) { terminar(true); return; }
      pintarTablero();
    }, 500);
  }

  host.querySelector('.relampago').addEventListener('click', ev => {
    const t = ev.target && ev.target.closest ? ev.target.closest('button') : null;
    if (!t) return;
    if (t.classList.contains('rl-comenzar') || t.classList.contains('rl-otra')) { comenzar(); return; }
    if (!t.classList.contains('rl-b') || !ronda || ronda.terminada) return;
    const li = t.closest('.rl-q');
    if (!li || li.classList.contains('respondida')) return;
    const q = RELAMPAGO.find(x => x.id === li.dataset.q);
    const ok = (t.dataset.v === 'v') === q.v;
    li.classList.add('respondida', ok ? 'bien' : 'mal');
    li.querySelectorAll('.rl-b').forEach(b => { b.disabled = true; });
    t.classList.add(ok ? 'es-correcta' : 'es-mala');
    if (!ok) { const b = li.querySelector(`.rl-b[data-v="${q.v ? 'v' : 'f'}"]`); if (b) b.classList.add('es-correcta'); }
    const pq = li.querySelector('.rl-porque');
    pq.hidden = false;
    tipografiar([pq]);
    if (ok) { ronda.bien++; ui.bien(); P.relampago(q.id, true); } else { ronda.mal++; ui.mal(); P.relampago(q.id, false); }
    celebrarTodo();
    pintarTablero();
    if (ronda.bien + ronda.mal === ronda.preguntas.length) terminar(false);
  });

  celebrarTodo();
  tipografiar([host]);
}
