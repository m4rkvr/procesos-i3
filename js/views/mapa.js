/* ============================================================
   views/mapa.js — el mapa: la materia como diagrama de una cadena

   Cada nivel es un ESTADO (un círculo con su número), cada ejercicio un
   JEFE (un hexágono con corona) y al final está la ARENA del relámpago.
   Las flechas son los saltos recomendados; la ficha luminosa eres tú,
   en el último estado que visitaste. Al elegir otro nodo, la ficha salta
   hasta él (con su sonido) y después se entra.

   El orden es el del apunte: estados 0–4 (lo del control), los cinco
   jefes del control, y después los estados 5–7 rumbo a la I3, con el
   jefe secreto del Ej 3. Nada está bloqueado: el mapa recomienda (el
   nodo que late es el siguiente sin terminar), no obliga.

   Se dibuja en serpentina: cinco nodos por fila en pantallas anchas,
   tres en el teléfono; se vuelve a dibujar si cambia eso.
   ============================================================ */

import { mdInline, esc, tipografiar } from '../math.js';
import { MAPA, NIVELES, JEFES, RELAMPAGO, nivel, jefe, fasesVida, retosDe, href, nombreNodo } from '../../content/index.js';
import * as P from '../juego/progreso.js';
import { celebrarTodo } from '../juego/aviso.js';
import { utilidades } from '../juego/logros.js';
import * as router from '../router.js';
import * as ui from '../sonido/interfaz.js';
import { movimientoPermitido } from '../viz/motor.js';
import { titular } from './comun.js';
import { icono } from './ornamentos.js';

const f = x => String(Math.round(x * 10) / 10);

/** El estado de cada nodo en la partida. */
function estadoNodo(nodo) {
  const p = P.partida();
  if (nodo.tipo === 'nivel') {
    const n = nivel(nodo.id);
    const ids = retosDe(n).map(d => d.id);
    const est = p.niveles[n.id] || 0;
    return { hecho: est > 0, estrellas: est, parcial: P.resueltos(ids) / ids.length, control: n.control, num: n.num };
  }
  if (nodo.tipo === 'jefe') {
    const j = jefe(nodo.id);
    const vida = fasesVida(j);
    const g = vida.filter(fz => P.desafio(fz.id).ok).length;
    return { hecho: P.jefe(j.id).vencido, parcial: g / vida.length, control: j.control, secreto: !j.control };
  }
  const n = RELAMPAGO.length, ok = RELAMPAGO.filter(x => p.relampago[x.id] === true).length;
  return { hecho: ok === n, parcial: ok / n, control: true };
}

/** Parte un título en hasta dos líneas de ~15 caracteres. */
function lineas(txt) {
  const pal = String(txt).split(' ');
  const out = [''];
  pal.forEach(w => {
    const ult = out[out.length - 1];
    if ((ult + ' ' + w).trim().length > 15 && ult && out.length < 2) out.push(w);
    else out[out.length - 1] = (ult + ' ' + w).trim();
  });
  return out;
}

function disposicion(cols) {
  const dx = cols >= 5 ? 178 : 118, dy = 190, mx = cols >= 5 ? 110 : 80, my = 70;
  const pos = MAPA.map((_, k) => {
    const fila = Math.floor(k / cols), c = k % cols;
    const col = fila % 2 === 0 ? c : cols - 1 - c;
    return [mx + col * dx, my + fila * dy];
  });
  const filas = Math.ceil(MAPA.length / cols);
  return { pos, W: mx * 2 + (cols - 1) * dx, H: my + (filas - 1) * dy + 128, cols };
}

function flechaEntre(a, b, r) {
  if (Math.abs(a[1] - b[1]) < 1) {
    const s = Math.sign(b[0] - a[0]);
    const x1 = a[0] + s * (r + 8), x2 = b[0] - s * (r + 12);
    return `<path class="mapa-arista" d="M${f(x1)} ${f(a[1])}L${f(x2)} ${f(b[1])}"/>
      <path class="mapa-punta" d="M${f(x2 - s * 9)} ${f(b[1] - 6)}L${f(x2)} ${f(b[1])}L${f(x2 - s * 9)} ${f(b[1] + 6)}"/>`;
  }
  /* Cambio de fila: un corchete por fuera, del costado de uno al costado del otro. */
  const lado = a[0] > 300 ? 1 : -1;
  const x1 = a[0] + lado * (r + 8), x2 = b[0] + lado * (r + 12);
  const cx = Math.max(a[0], b[0]) * (lado > 0 ? 1 : 0) + Math.min(a[0], b[0]) * (lado < 0 ? 1 : 0) + lado * (r + 54);
  return `<path class="mapa-arista" d="M${f(x1)} ${f(a[1])}C${f(cx)} ${f(a[1])} ${f(cx)} ${f(b[1])} ${f(x2)} ${f(b[1])}"/>
    <path class="mapa-punta" d="M${f(x2 + lado * 9)} ${f(b[1] - 6)}L${f(x2)} ${f(b[1])}L${f(x2 + lado * 9)} ${f(b[1] + 6)}"/>`;
}

function hexagono(x, y, r) {
  const pts = [];
  for (let k = 0; k < 6; k++) {
    const a = Math.PI / 6 + k * Math.PI / 3;
    pts.push(f(x + r * Math.cos(a)) + ' ' + f(y + r * Math.sin(a)));
  }
  return 'M' + pts.join('L') + 'Z';
}

function estrellitas(x, y, n) {
  let s = '';
  for (let k = 0; k < 3; k++) {
    const cx = x + (k - 1) * 15;
    s += `<path class="mapa-est${k < n ? ' on' : ''}" transform="translate(${f(cx - 6)} ${f(y - 6)}) scale(.5)" d="M12 2.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.9 6.2 20.1l1.4-6.4L2.7 9.3l6.5-.7z"/>`;
  }
  return s;
}

function nodoSVG(nodo, [x, y], k, siguiente) {
  const st = estadoNodo(nodo);
  const R = 31;
  const cls = ['mapa-nodo', 'tipo-' + nodo.tipo];
  if (st.hecho) cls.push('hecho');
  if (k === siguiente) cls.push('siguiente');
  if (st.secreto) cls.push('secreto');
  const nombre = nombreNodo(nodo);
  let forma = '', dentro = '';
  if (nodo.tipo === 'nivel') {
    forma = `<circle class="mapa-forma" cx="${f(x)}" cy="${f(y)}" r="${R}"/>`;
    dentro = `<text class="mapa-num" x="${f(x)}" y="${f(y + 9)}" text-anchor="middle">${st.num}</text>`;
  } else if (nodo.tipo === 'jefe') {
    forma = `<path class="mapa-forma" d="${hexagono(x, y, R + 3)}"/>`;
    dentro = `<g transform="translate(${f(x - 13)} ${f(y - 14)}) scale(1.08)"><path class="mapa-ico" d="M3.5 18.5h17M4 16.5L3 7l5 4 4-6.5 4 6.5 5-4-1 9.5z"/></g>`;
  } else {
    forma = `<circle class="mapa-forma" cx="${f(x)}" cy="${f(y)}" r="${R}"/><circle class="mapa-forma2" cx="${f(x)}" cy="${f(y)}" r="${R - 6}"/>`;
    dentro = `<g transform="translate(${f(x - 12)} ${f(y - 13)}) scale(1.05)"><path class="mapa-ico lleno" d="M13.5 2.5L5 13.5h6l-1.5 8L19 10h-6z"/></g>`;
  }
  /* El avance parcial: un arco alrededor. */
  const arco = st.parcial > 0 && !st.hecho
    ? `<circle class="mapa-avance" cx="${f(x)}" cy="${f(y)}" r="${R + 7}" pathLength="100" stroke-dasharray="${f(st.parcial * 100)} 100" transform="rotate(-90 ${f(x)} ${f(y)})"/>` : '';
  const ls = lineas(nombre);
  const etq = ls.map((l, i) => `<text class="mapa-nom" x="${f(x)}" y="${f(y + R + 24 + i * 16)}" text-anchor="middle">${esc(l)}</text>`).join('');
  const pie = nodo.tipo === 'nivel' ? estrellitas(x, y + R + 30 + ls.length * 16, st.estrellas)
    : `<text class="mapa-sub" x="${f(x)}" y="${f(y + R + 24 + ls.length * 16 + 2)}" text-anchor="middle">${nodo.tipo === 'jefe' ? (st.hecho ? 'vencido' : st.secreto ? 'secreto · I3' : 'jefe') : (st.hecho ? 'dominada' : 'arena V/F')}</text>`;
  const c3 = st.control && nodo.tipo !== 'arena' ? `<text class="mapa-c3" x="${f(x + R - 2)}" y="${f(y - R + 4)}">C3</text>` : '';
  return `<a class="${cls.join(' ')}" href="${href(nodo)}" data-k="${k}" aria-label="${esc(nombre)}${st.hecho ? ' (completo)' : ''}">
    ${k === siguiente ? `<circle class="mapa-latido" cx="${f(x)}" cy="${f(y)}" r="${R + 7}"/>` : ''}
    ${arco}${forma}${dentro}${c3}${etq}${pie}
  </a>`;
}

function mapaSVG(cols) {
  const { pos, W, H } = disposicion(cols);
  const siguiente = MAPA.findIndex(nd => !estadoNodo(nd).hecho);
  const ult = Math.max(0, MAPA.findIndex(nd => nd.id === P.partida().ultimo));
  let aristas = '';
  for (let k = 0; k + 1 < MAPA.length; k++) aristas += flechaEntre(pos[k], pos[k + 1], 31);
  const [fx, fy] = pos[ult];
  return `<svg class="mapa-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="group" aria-label="El mapa: niveles y jefes">
    <g class="mapa-aristas">${aristas}</g>
    ${MAPA.map((nd, k) => nodoSVG(nd, pos[k], k, siguiente)).join('')}
    <g class="mapa-ficha" style="transform:translate(${f(fx)}px, ${f(fy)}px)">
      <circle class="mapa-ficha-halo" r="12" cx="-30" cy="-30"/>
      <circle class="mapa-ficha-c" r="6.5" cx="-30" cy="-30"/>
    </g>
  </svg>`;
}

function resumenHTML() {
  const p = P.partida();
  const r = P.rango(p.xp);
  const u = utilidades(p);
  const est = NIVELES.reduce((s, n) => s + u.estrellas(n.id), 0);
  const jv = JEFES.filter(j => u.vencido(j.id)).length;
  const ctrl = JEFES.filter(j => j.control);
  const ctrlOk = ctrl.filter(j => u.vencido(j.id)).length + ['n0', 'n1', 'n2', 'n3', 'n4'].filter(id => u.estrellas(id) > 0).length;
  const ctrlTot = ctrl.length + 5;
  return `<div class="mp-resumen">
    <div class="mp-dato"><span class="mp-dato-n">${p.xp}</span><span class="mp-dato-t">XP · ${esc(r.nombre)}</span></div>
    <div class="mp-dato"><span class="mp-dato-n">${est}<small>/${NIVELES.length * 3}</small></span><span class="mp-dato-t">estrellas</span></div>
    <div class="mp-dato"><span class="mp-dato-n">${jv}<small>/${JEFES.length}</small></span><span class="mp-dato-t">jefes vencidos</span></div>
    <div class="mp-dato mp-control"><span class="mp-dato-n">${Math.round(100 * ctrlOk / ctrlTot)}<small>%</small></span><span class="mp-dato-t">del Control 3</span></div>
  </div>`;
}

export function vistaMapa(host) {
  titular('Mapa', 'El mapa de la cadena');
  let cols = window.innerWidth >= 760 ? 5 : 3;
  host.innerHTML = `
  <div class="pagina mapa-pagina">
    <header class="cab-pagina">
      <span class="sobre etq">${icono('mapa')} El mundo</span>
      <h1 class="titulo-display">La cadena</h1>
      <p class="bajada">El mapa es el diagrama de una cadena de Markov: cada nivel es un <strong>estado</strong>, cada ejercicio un <strong>jefe</strong>, y la ficha que brilla eres tú. Salta al que late, o a cualquiera.</p>
    </header>
    ${resumenHTML()}
    <div class="mapa-wrap" data-mapa>${mapaSVG(cols)}</div>
    <div class="mapa-ley">
      <span><i class="ley ley-nivel"></i> estado (nivel)</span>
      <span><i class="ley ley-jefe"></i> jefe (ejercicio)</span>
      <span><i class="ley ley-hecho"></i> completo</span>
      <span><b class="ley-c3">C3</b> entra en el control</span>
      <a class="btn" href="#/arcade">${icono('rayo')} Arcade</a>
      <a class="btn" href="#/logros">${icono('trofeo')} Logros y partida</a>
    </div>
  </div>`;
  celebrarTodo();
  tipografiar([host]);

  const wrap = host.querySelector('[data-mapa]');
  wrap.addEventListener('click', ev => {
    const a = ev.target && ev.target.closest ? ev.target.closest('a.mapa-nodo') : null;
    if (!a || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button > 0) return;
    ev.preventDefault();
    const destino = a.getAttribute('href');
    const k = Number(a.dataset.k);
    const { pos } = disposicion(cols);
    const desde = Math.max(0, MAPA.findIndex(nd => nd.id === P.partida().ultimo));
    ui.salto(k >= desde ? 1 : -1);
    const ficha = wrap.querySelector('.mapa-ficha');
    if (ficha && movimientoPermitido() && k !== desde) {
      ficha.classList.add('saltando');
      ficha.style.transform = `translate(${f(pos[k][0])}px, ${f(pos[k][1])}px)`;
      setTimeout(() => router.navegar(destino), 430);
    } else router.navegar(destino);
  });

  const alCambiarAncho = () => {
    if (!wrap.isConnected) { window.removeEventListener('resize', alCambiarAncho); return; }
    const c = window.innerWidth >= 760 ? 5 : 3;
    if (c !== cols) { cols = c; wrap.innerHTML = mapaSVG(cols); }
  };
  window.addEventListener('resize', alCambiarAncho);
}
