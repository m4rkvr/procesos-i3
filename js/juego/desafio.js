/* ============================================================
   juego/desafio.js — un desafío: la pregunta, la respuesta y la XP

   Cuatro tipos, todos descritos como datos en content/:
     · opcion   botones; `correcta` es el índice. Cada opción puede traer
                su `no`: por qué no es esa (se muestra al elegirla).
     · vf       verdadero o falso; `correcta` es true o false.
     · numero   un campo que lee lo que uno escribiría en el papel
                («5/6», «e^-2», ver numero.js); `respuesta`, `tol` y
                `trampas` ([{ valor, md }]: un error típico y qué lo causa).
     · matriz   una grilla n×n (para escribir un generador Q) con la suma
                de cada fila en vivo: se pone verde cuando da cero.
   Todos traen `md` (el enunciado), `porque` (la explicación que aparece
   al resolverlo) y, si se quiere, `pista`. `valor` es la XP al primer
   intento (10 por defecto; las fases de los jefes, 20).

   La partida (aciertos, fallos) vive en progreso.js. Este módulo pinta y
   escucha; `activarDesafios(raiz, { alResolver })` engancha todos los de
   una vista con un solo par de oyentes.
   ============================================================ */

import { md, mdInline, tipografiar, esc } from '../math.js';
import * as P from './progreso.js';
import { leerNumero, cerca } from './numero.js';
import { celebrarTodo } from './aviso.js';
import { fraccion } from '../viz/cadenas.js';
import * as ui from '../sonido/interfaz.js';
import { icono } from '../views/ornamentos.js';

/** Cómo se escribe la respuesta de un desafío numérico ya resuelto. */
function muestra(d) {
  if (d.muestra) return d.muestra;
  if (d.tipo === 'numero') return fraccion(d.respuesta, 4);
  return '';
}

function opcionesHTML(d, hecho) {
  if (d.tipo === 'vf') {
    return `<div class="ds-ops ds-ops-vf">${[['v', 'Verdadero'], ['f', 'Falso']].map(([k, t]) => {
      const es = (k === 'v') === d.correcta;
      return `<button type="button" class="ds-op ds-vf${hecho && es ? ' es-correcta' : ''}" data-k="${k}"${hecho ? ' disabled' : ''}>${t}</button>`;
    }).join('')}</div>`;
  }
  return `<div class="ds-ops">${d.opciones.map((o, k) => {
    const txt = typeof o === 'string' ? o : o.md;
    return `<button type="button" class="ds-op${hecho && k === d.correcta ? ' es-correcta' : ''}" data-k="${k}"${hecho ? ' disabled' : ''}>
      <span class="ds-op-letra">${'ABCDEFG'[k]}</span><span class="ds-op-txt">${mdInline(txt)}</span></button>`;
  }).join('')}</div>`;
}

function numeroHTML(d, hecho) {
  return `<div class="ds-num">
    <label class="ds-num-etq" for="dsi-${d.id}">${d.etq ? mdInline(d.etq) : 'Tu respuesta'}</label>
    <input class="ds-input" id="dsi-${d.id}" type="text" inputmode="text" autocomplete="off" spellcheck="false"
      placeholder="${esc(d.placeholder || 'p. ej. 5/6 · 0,833 · e^-2')}"${hecho ? ` value="${esc(muestra(d))}" disabled` : ''}>
    ${d.unidad ? `<span class="ds-unidad">${mdInline(d.unidad)}</span>` : ''}
    <button type="button" class="btn ds-comprobar"${hecho ? ' disabled' : ''}>Comprobar</button>
    <output class="ds-lee" aria-live="polite"></output>
  </div>`;
}

function matrizHTML(d, hecho) {
  const n = d.respuesta.length;
  const nom = d.nombres || Array.from({ length: n }, (_, i) => String(i));
  const filas = d.respuesta.map((fila, i) => `<tr>
      <th scope="row">${esc(nom[i])}</th>
      ${fila.map((x, j) => `<td><input class="ds-celda" data-i="${i}" data-j="${j}" type="text" inputmode="text" autocomplete="off"
        aria-label="Fila ${esc(nom[i])}, columna ${esc(nom[j])}"${hecho ? ` value="${esc(fraccion(x))}" disabled` : ''}></td>`).join('')}
      ${d.generador !== false ? `<td class="ds-suma" data-fila="${i}"${hecho ? ' data-cero="1"' : ''}>${hecho ? 'Σ = 0' : 'Σ = ?'}</td>` : ''}
    </tr>`).join('');
  return `<div class="ds-mat">
    <table class="ds-tabla">
      <thead><tr><th></th>${nom.map(x => `<th scope="col">${esc(x)}</th>`).join('')}${d.generador !== false ? '<th class="ds-suma-cab">fila</th>' : ''}</tr></thead>
      <tbody>${filas}</tbody>
    </table>
    <button type="button" class="btn ds-comprobar"${hecho ? ' disabled' : ''}>Comprobar Q</button>
  </div>`;
}

/** El HTML de un desafío. `n` es su número dentro de la vista; `etiqueta`, el rótulo («Desafío», «Fase»). */
export function desafioHTML(d, { n = '', etiqueta = 'Desafío' } = {}) {
  const st = P.desafio(d.id);
  const hecho = st.ok;
  const valor = d.valor || P.XP.primera;
  const clases = ['ds', 'ds-' + d.tipo];
  if (hecho) clases.push('ds-ok');
  if (st.visto) clases.push('ds-visto');
  let cuerpo = '';
  if (d.tipo === 'opcion' || d.tipo === 'vf') cuerpo = opcionesHTML(d, hecho);
  else if (d.tipo === 'numero') cuerpo = numeroHTML(d, hecho);
  else if (d.tipo === 'matriz') cuerpo = matrizHTML(d, hecho);
  return `<div class="${clases.join(' ')}" id="ds-${d.id}" data-ds="${d.id}">
    <div class="ds-cab">
      <span class="ds-etq">${etiqueta}${n !== '' ? ' · ' + n : ''}</span>
      <span class="ds-xp">${hecho ? (st.visto ? 'visto' : icono('bien', 'ds-tilde') + ' resuelto') : `+${valor} XP`}</span>
    </div>
    <div class="ds-md">${md(d.md)}</div>
    ${cuerpo}
    <div class="ds-fb" aria-live="polite"></div>
    <div class="ds-acciones">
      ${d.pista && !hecho ? `<button type="button" class="ds-pista">${icono('pista')} Pista</button>` : ''}
      ${!hecho ? '<button type="button" class="ds-ver" hidden>Ver la respuesta</button>' : ''}
    </div>
    ${d.pista ? `<div class="ds-pista-txt" hidden>${md(d.pista)}</div>` : ''}
    <div class="ds-porque"${hecho ? '' : ' hidden'}><span class="ds-porque-etq">Por qué</span>${md(d.porque || '')}</div>
  </div>`;
}

/* ------------------------------------------------------------ comprobar */

function leerMatriz(el, n) {
  const M = Array.from({ length: n }, () => new Array(n).fill(NaN));
  el.querySelectorAll('.ds-celda').forEach(inp => {
    M[+inp.dataset.i][+inp.dataset.j] = leerNumero(inp.value);
  });
  return M;
}

function sumasEnVivo(el, d) {
  const n = d.respuesta.length;
  const M = leerMatriz(el, n);
  el.querySelectorAll('.ds-suma').forEach(td => {
    const i = +td.dataset.fila;
    const fila = M[i];
    if (fila.some(x => !isFinite(x))) { td.textContent = 'Σ = ?'; td.removeAttribute('data-cero'); return; }
    const s = fila.reduce((a, x) => a + x, 0);
    td.textContent = 'Σ = ' + fraccion(s, 2);
    if (Math.abs(s) < 1e-6) td.setAttribute('data-cero', '1'); else td.removeAttribute('data-cero');
  });
}

/** ¿Acertó? Devuelve { ok, msg } (msg: por qué no, si se sabe). */
function evaluar(el, d, k) {
  if (d.tipo === 'opcion') {
    const o = d.opciones[k];
    return { ok: k === d.correcta, msg: o && typeof o === 'object' && o.no ? o.no : '' };
  }
  if (d.tipo === 'vf') return { ok: (k === 'v') === d.correcta, msg: '' };
  if (d.tipo === 'numero') {
    const inp = el.querySelector('.ds-input');
    const x = leerNumero(inp.value);
    if (!isFinite(x)) return { ok: null, msg: 'No entendí ese número. Prueba con una fracción (5/6), un decimal (0,833) o algo como e^-2.' };
    if (cerca(x, d.respuesta, d.tol)) return { ok: true, msg: '' };
    const tr = (d.trampas || []).find(t => cerca(x, t.valor, t.tol));
    return { ok: false, msg: tr ? tr.md : '' };
  }
  if (d.tipo === 'matriz') {
    const n = d.respuesta.length;
    const M = leerMatriz(el, n);
    let malas = 0, vacias = 0;
    el.querySelectorAll('.ds-celda').forEach(inp => {
      const i = +inp.dataset.i, j = +inp.dataset.j;
      const x = M[i][j];
      inp.classList.remove('mala', 'buena');
      if (!isFinite(x)) { vacias++; inp.classList.add('mala'); return; }
      const ok = cerca(x, d.respuesta[i][j], 1e-3);
      inp.classList.add(ok ? 'buena' : 'mala');
      if (!ok) malas++;
    });
    if (vacias) return { ok: null, msg: `Faltan ${vacias} casilla${vacias === 1 ? '' : 's'} (o no se entienden). Un cero también se escribe.` };
    if (!malas) return { ok: true, msg: '' };
    const filasMal = M.filter(f => Math.abs(f.reduce((a, x) => a + x, 0)) > 1e-6).length;
    return {
      ok: false,
      msg: `${malas} casilla${malas === 1 ? '' : 's'} en rosa.${filasMal && d.generador !== false ? ' Y ojo: hay filas que no suman cero, así que eso no es un generador.' : ''}`
    };
  }
  return { ok: false, msg: '' };
}

function resolverVista(el, d, st, dio) {
  el.classList.add('ds-ok');
  if (st.visto) el.classList.add('ds-visto');
  const xp = el.querySelector('.ds-xp');
  if (xp) xp.innerHTML = st.visto ? 'visto' : icono('bien', 'ds-tilde') + ' resuelto';
  el.querySelectorAll('button.ds-op, .ds-comprobar, .ds-input, .ds-celda').forEach(b => { b.disabled = true; });
  if (d.tipo === 'opcion') { const b = el.querySelector(`.ds-op[data-k="${d.correcta}"]`); if (b) b.classList.add('es-correcta'); }
  if (d.tipo === 'vf') { const b = el.querySelector(`.ds-op[data-k="${d.correcta ? 'v' : 'f'}"]`); if (b) b.classList.add('es-correcta'); }
  if (st.visto && d.tipo === 'numero') { const i = el.querySelector('.ds-input'); if (i) i.value = muestra(d); }
  if (st.visto && d.tipo === 'matriz') {
    el.querySelectorAll('.ds-celda').forEach(inp => { inp.value = fraccion(d.respuesta[+inp.dataset.i][+inp.dataset.j]); inp.classList.remove('mala'); });
    sumasEnVivo(el, d);
  }
  ['.ds-pista', '.ds-ver'].forEach(s => { const b = el.querySelector(s); if (b) b.remove(); });
  const pq = el.querySelector('.ds-porque');
  if (pq) { pq.hidden = false; tipografiar([pq]); }
  const fb = el.querySelector('.ds-fb');
  if (fb) {
    fb.className = 'ds-fb ' + (st.visto ? 'fb-visto' : 'fb-bien');
    fb.textContent = st.visto ? 'Ahí está la respuesta. La próxima sale sola.' : (dio ? `¡Bien! +${dio} XP` : '¡Bien!');
  }
}

/**
 * Engancha los desafíos de `raiz`. `porId` da la definición de cada uno;
 * `alResolver(id, { ok, visto })` avisa a la vista (el nivel cuenta sus
 * estrellas; el jefe pierde vida).
 */
export function activarDesafios(raiz, porId, { alResolver } = {}) {
  const def = el => porId(el.dataset.ds);

  function intentar(el, k) {
    const d = def(el);
    if (!d || P.desafio(d.id).ok) return;
    const { ok, msg } = evaluar(el, d, k);
    const fb = el.querySelector('.ds-fb');
    if (ok === null) {
      ui.mal();
      fb.className = 'ds-fb fb-mal';
      fb.textContent = msg;
      return;
    }
    const { estado, dio } = P.intentar(d.id, ok, d.valor || P.XP.primera);
    if (ok) {
      ui.bien();
      resolverVista(el, d, estado, dio);
      celebrarTodo();
      if (alResolver) alResolver(d.id, estado);
    } else {
      ui.mal();
      el.classList.remove('sacudir'); void el.offsetWidth; el.classList.add('sacudir');
      if (d.tipo === 'opcion' || d.tipo === 'vf') {
        const b = el.querySelector(`.ds-op[data-k="${k}"]`);
        if (b) { b.classList.add('es-mala'); b.disabled = true; }
      }
      fb.className = 'ds-fb fb-mal';
      fb.innerHTML = msg ? md(msg) : (estado.fallos >= 2 ? 'Todavía no. Mira la pista, o la respuesta.' : 'Todavía no. Inténtalo otra vez.');
      if (msg) tipografiar([fb]);
      if (estado.fallos >= 2) { const v = el.querySelector('.ds-ver'); if (v) v.hidden = false; }
    }
  }

  raiz.addEventListener('click', ev => {
    const t = ev.target && ev.target.closest ? ev.target.closest('button') : null;
    if (!t) return;
    const el = t.closest('.ds');
    if (!el || !raiz.contains(el)) return;
    if (t.classList.contains('ds-op')) intentar(el, t.dataset.k === 'v' || t.dataset.k === 'f' ? t.dataset.k : Number(t.dataset.k));
    else if (t.classList.contains('ds-comprobar')) intentar(el);
    else if (t.classList.contains('ds-pista')) {
      const p = el.querySelector('.ds-pista-txt');
      if (p) {
        p.hidden = !p.hidden;
        if (!p.hidden) { ui.abrir(); tipografiar([p]); } else ui.cerrar();
      }
    } else if (t.classList.contains('ds-ver')) {
      const d = def(el);
      const st = P.rendirse(d.id);
      ui.tapar(false);
      resolverVista(el, d, st, 0);
      if (alResolver) alResolver(d.id, st);
    }
  });

  raiz.addEventListener('keydown', ev => {
    if (ev.key !== 'Enter') return;
    const t = ev.target;
    if (!t || !t.classList || !(t.classList.contains('ds-input') || t.classList.contains('ds-celda'))) return;
    const el = t.closest('.ds');
    if (el) { ev.preventDefault(); intentar(el); }
  });

  raiz.addEventListener('input', ev => {
    const t = ev.target;
    if (!t || !t.classList) return;
    const el = t.closest && t.closest('.ds');
    if (!el) return;
    if (t.classList.contains('ds-celda') || t.classList.contains('ds-input')) ui.escribir();
    if (t.classList.contains('ds-celda')) {
      const d = def(el);
      if (d) sumasEnVivo(el, d);
    } else if (t.classList.contains('ds-input')) {
      /* Lo que se entendió, al lado: «= 0,8333». */
      const o = el.querySelector('.ds-lee');
      const x = leerNumero(t.value);
      if (o) o.textContent = t.value.trim() && isFinite(x) && !/^[\d.,]+$/.test(t.value.trim()) ? '= ' + fraccion(x, 4) : '';
    }
  });
}
