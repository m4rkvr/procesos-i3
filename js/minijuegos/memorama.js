/* ============================================================
   minijuegos/memorama.js — Memorama de cadenas

   Doce cartas boca abajo: seis escenarios y sus seis generadores, al azar
   de content/minijuegos.js (PAREJAS). Se dan vuelta dos por jugada; si
   son pareja, se quedan. Gana quien termina en menos jugadas.

   Las parejas «gemelas» son la gracia: la barbería con uno o con dos
   barberos, la fábrica con uno o con dos técnicos, la central y la
   barbería (misma primera y última fila, distinta la del medio). Para
   no confundirlas hay que leer la tasa de salida de cada estado, que es
   justo lo que el Ej 1 de la ayudantía pide.
   ============================================================ */

import { PAREJAS } from '../../content/minijuegos.js';
import { fraccion } from '../viz/cadenas.js';
import { azar } from '../viz/util.js';
import { tipografiar, esc } from '../math.js';
import * as ui from '../sonido/interfaz.js';
import { vivo, barajar } from './comun.js';
import { emblema } from '../views/ornamentos.js';

function matrizTeX(Q) {
  const c = x => {
    const f = fraccion(x).replace('−', '-');
    const m = /^(-?)(\d+)\/(\d+)$/.exec(f);
    return m ? `${m[1]}\\tfrac{${m[2]}}{${m[3]}}` : f;
  };
  return `$\\begin{pmatrix}${Q.map(fila => fila.map(c).join('&')).join('\\\\')}\\end{pmatrix}$`;
}

export function jugar(escenario, terminar) {
  const rng = azar(Date.now() % 1e9);
  const pares = barajar(PAREJAS, rng).slice(0, 6);
  const cartas = barajar(pares.flatMap(p => [{ par: p.id, lado: 'esc', p }, { par: p.id, lado: 'Q', p }]), rng);
  const S = { abiertas: [], hechas: 0, jugadas: 0, t0: performance.now(), bloqueo: false };
  escenario.innerHTML = `<div class="mm">
    <div class="mj-hud">
      <span class="mj-hud-d">Jugadas <b data-jugadas>0</b></span>
      <span class="mj-hud-d">Parejas <b data-parejas>0/6</b></span>
      <span class="mj-hud-d">Tiempo <b data-tiempo>0 s</b></span>
    </div>
    <div class="mm-mesa">${cartas.map((c, k) => `<button type="button" class="mm-carta mj-solo" data-k="${k}" data-par="${c.par}" aria-label="Carta ${k + 1}">
      <span class="mm-cara">${emblema('mm-emblema')}</span>
      <span class="mm-dorso ${c.lado === 'Q' ? 'es-q' : 'es-esc'}">${c.lado === 'Q' ? matrizTeX(c.p.Q) : `<span class="mm-esc">${esc(c.p.escenario)}</span>`}</span>
    </button>`).join('')}</div>
    <p class="mm-ayuda muted">Lee la diagonal: es menos la tasa con que se sale de cada estado. Un barbero o dos, una línea o dos: ahí está la diferencia.</p>
  </div>`;
  const q = k => escenario.querySelector(`[data-${k}]`);
  tipografiar([escenario]);

  const reloj = setInterval(() => {
    if (!vivo(escenario)) { clearInterval(reloj); return; }
    q('tiempo').textContent = Math.round((performance.now() - S.t0) / 1000) + ' s';
  }, 500);

  escenario.querySelector('.mm-mesa').addEventListener('click', ev => {
    const b = ev.target && ev.target.closest ? ev.target.closest('.mm-carta') : null;
    if (!b || S.bloqueo || b.classList.contains('abierta') || b.classList.contains('hecha')) return;
    b.classList.add('abierta');
    ui.abrir();
    S.abiertas.push(b);
    if (S.abiertas.length < 2) return;
    S.jugadas++;
    q('jugadas').textContent = String(S.jugadas);
    const [a, c] = S.abiertas.map(x => cartas[Number(x.dataset.k)]);
    const [ea, ec] = S.abiertas;
    S.abiertas = [];
    if (a.par === c.par) {
      ea.classList.add('hecha'); ec.classList.add('hecha');
      S.hechas++;
      q('parejas').textContent = `${S.hechas}/6`;
      setTimeout(() => ui.bien(), 120);
      if (S.hechas === 6) {
        clearInterval(reloj);
        const seg = Math.round((performance.now() - S.t0) / 1000);
        setTimeout(() => terminar(S.jugadas, `${S.jugadas} jugadas en ${seg} s (lo mínimo posible son 6)`), 900);
      }
    } else {
      S.bloqueo = true;
      setTimeout(() => {
        if (!vivo(escenario)) return;
        ea.classList.remove('abierta'); ec.classList.remove('abierta');
        S.bloqueo = false;
        ui.cerrar();
      }, 1100);
    }
  });
  ui.comenzar();
}
