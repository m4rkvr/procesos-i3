/* ============================================================
   viz/motor.js — el motor de las figuras interactivas

   Copia del de funcional-i3 con un añadido: un control 'boton' o
   'botones' puede traer `reproducir(e, opcion) → bool` para que, después
   de su acción, la figura se reproduzca (una carrera nueva se ve correr).

   Una figura es un OBJETO DECLARATIVO (ver figuras.js y cada s*.js):

     {
       alt:        texto alternativo del SVG,
       proporcion: alto/ancho por defecto (y altoMin / altoMax),
       inicial():  el estado: un objeto con un valor por cada control,
       controles:  [{ id, tipo: 'rango'|'entero'|'opciones'|'interruptor'|'boton'|'botones', … }],
       reproducir: { control, desde, hasta, seg }  (continuo)
                   { control, cada }               (por pasos, `cada` en ms),
       autoplay:   true → se reproduce una vez al verla por primera vez,
       arrastre:   { inicio(e,x,y,ctx) → bool, mover(e,x,y,ctx), fin(e) },
       dibujar(e, ctx) → { svg: '<…>', lecturas: [[etiqueta, valor, muestra?]] }
     }

   `dibujar` es PURA (el estado y el ancho entran, una cadena SVG sale): se
   prueba sin DOM. Este motor solo hace de pegamento: construye los controles,
   los mantiene sincronizados con el estado, reproduce, arrastra y vuelve a
   dibujar cuando cambia el ancho. No guarda nada (ni en el navegador ni en la URL).

   Reglas que se cumplen aquí y no en cada figura:
     · nada se reproduce solo, salvo `autoplay` y una sola vez, y nunca con
       movimiento reducido (preferencia del sistema o la clase `calma` de Duna);
     · una animación se detiene si el lector toca un control, si la figura sale
       de pantalla o si la vista se desmonta (el bucle comprueba isConnected);
     · tocar la figura con el dedo no secuestra el scroll vertical;
     · los controles suenan (sonido/interfaz.js): cada deslizador recorre
       dos octavas del modo, cada opción tiene su nota, y una animación que
       el lector pone en marcha sube por la escala con su avance (el
       autoplay, que llega sin que nadie lo pida, va callado).
   ============================================================ */

import { clamp, enLog, esc, rotulo } from './util.js';
import * as ui from '../sonido/interfaz.js';

let contador = 0;

export function movimientoPermitido() {
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  } catch (e) { /* sin matchMedia */ }
  /* Duna marca `calma` en <html> (botón del HUD): se lee sin classList para no
     declarar una clase que la versión clásica no tiene. */
  const html = typeof document !== 'undefined' && document.documentElement;
  return !(html && (html.className || '').split(' ').indexOf('calma') >= 0);
}

/* ------------------------------------------------------------ controles */

function limite(c, e, cual) {
  const v = c[cual];
  return typeof v === 'function' ? v(e) : v;
}

/** Posición del deslizador (0..1000) ↔ valor, para los continuos. */
function aPosicion(c, e, v) {
  const a = limite(c, e, 'min'), b = limite(c, e, 'max');
  const u = c.curva === 'log' ? Math.log(v / a) / Math.log(b / a) : (v - a) / (b - a);
  return Math.round(clamp(u, 0, 1) * 1000);
}
function deValor(c, e, p) {
  const a = limite(c, e, 'min'), b = limite(c, e, 'max'), u = p / 1000;
  return c.curva === 'log' ? enLog(a, b, u) : a + (b - a) * u;
}

/** Un extremo de la reproducción: número, función del estado, o el de reserva. */
function extremo(v, e, reserva) {
  return v === undefined ? reserva : (typeof v === 'function' ? v(e) : v);
}

function htmlControl(c, i) {
  const etq = rotulo(c.etq || '');
  switch (c.tipo) {
    case 'rango':
    case 'entero':
      return `<div class="fg-ctl fg-ctl-rango">
        <label class="fg-etq" for="@@-${i}">${etq}</label>
        <input class="fg-rango" type="range" id="@@-${i}" data-c="${c.id}" min="0" max="1000" step="1" value="0">
        <output class="fg-valor" data-v="${c.id}"></output>
      </div>`;
    case 'opciones':
      return `<div class="fg-ctl fg-ctl-opc" role="group" aria-label="${esc(c.etq || '')}">
        <span class="fg-etq">${etq}</span>
        <div class="fg-seg">${c.opciones.map(([v, t]) =>
          `<button type="button" class="fg-op" data-c="${c.id}" data-o="${esc(v)}" aria-pressed="false">${rotulo(t)}</button>`).join('')}</div>
      </div>`;
    case 'interruptor':
      return `<label class="fg-ctl fg-int"><input type="checkbox" data-c="${c.id}"><span class="fg-int-txt">${etq}</span></label>`;
    case 'boton':
      return `<div class="fg-ctl"><button type="button" class="fg-btn" data-b="${c.id}">${etq}</button></div>`;
    case 'botones':
      return `<div class="fg-ctl fg-ctl-opc" role="group" aria-label="${esc(c.etq || '')}">
        <span class="fg-etq">${etq}</span>
        <div class="fg-seg">${c.opciones.map(([v, t]) =>
          `<button type="button" class="fg-op" data-b="${c.id}" data-o="${esc(v)}">${rotulo(t)}</button>`).join('')}</div>
      </div>`;
    default:
      return '';
  }
}

/* ------------------------------------------------------------ montaje */

/**
 * Monta `def` en `host`. Devuelve un manejador:
 *   { estado, poner(id, v), dibujar(), reproducir(), autoplay(), detener(), destruir() }
 * `opciones.estado` pisa el estado inicial; `opciones.ancho` fija el ancho
 * (para pruebas y capturas, cuando el contenedor no se puede medir).
 */
export function montar(host, def, opciones = {}) {
  const uid = 'fg' + (++contador);
  const e = Object.assign(def.inicial(), opciones.estado || {});
  const controles = def.controles || [];
  const play = def.reproducir || null;

  host.innerHTML = `
    <div class="fg-lienzo"><svg class="fg-svg" role="img" aria-label="${esc(def.alt || '')}" focusable="false"><g data-dib></g></svg></div>
    <dl class="fg-lect"></dl>
    <div class="fg-controles">
      ${play ? '<button type="button" class="fg-btn fg-play" aria-pressed="false"><span class="fg-play-ico" aria-hidden="true" data-ico>▶</span> <span data-txt>Reproducir</span></button>' : ''}
      <button type="button" class="fg-btn fg-reiniciar" aria-label="Reiniciar la figura" title="Reiniciar">↺</button>
      ${controles.map(htmlControl).join('').replace(/@@/g, uid)}
    </div>`;

  const svg = host.querySelector('.fg-svg');
  const dib = host.querySelector('[data-dib]');
  const lect = host.querySelector('.fg-lect');
  const lienzo = host.querySelector('.fg-lienzo');
  const botPlay = host.querySelector('.fg-play');

  let ctx = { w: 640, h: 360, uid, estrecho: false };
  let pedido = 0, jugando = false, raf = 0, anim = null, arrastrando = false;
  let yaAutoplay = false, vivo = true, obs = null, errores = 0;

  /* --- medidas ------------------------------------------------------- */
  function medir() {
    let w = opciones.ancho || 0;
    if (!w && lienzo.getBoundingClientRect) w = Math.round(lienzo.getBoundingClientRect().width);
    if (!w || w < 200) w = opciones.ancho || 640;
    w = Math.min(w, 900);
    const prop = typeof def.proporcion === 'function' ? def.proporcion(w) : (def.proporcion || 0.56);
    const h = Math.round(clamp(w * prop, def.altoMin || 240, def.altoMax || 460));
    return { w, h, uid, estrecho: w < 520 };
  }

  /* --- sincronizar controles con el estado ---------------------------- */
  function sincronizar() {
    controles.forEach(c => {
      if (c.tipo === 'rango' || c.tipo === 'entero') {
        const inp = host.querySelector(`input[data-c="${c.id}"]`);
        const out = host.querySelector(`output[data-v="${c.id}"]`);
        if (c.tipo === 'entero') {
          const a = limite(c, e, 'min'), b = limite(c, e, 'max');
          e[c.id] = clamp(Math.round(e[c.id]), a, b);
          if (inp) {
            inp.min = String(a); inp.max = String(b); inp.step = '1';
            inp.value = String(e[c.id]);
          }
        } else {
          e[c.id] = clamp(e[c.id], limite(c, e, 'min'), limite(c, e, 'max'));
          if (inp) { inp.min = '0'; inp.max = '1000'; inp.value = String(aPosicion(c, e, e[c.id])); }
        }
        if (out) out.textContent = c.fmt ? c.fmt(e[c.id], e) : String(e[c.id]);
      } else if (c.tipo === 'opciones') {
        host.querySelectorAll(`button[data-c="${c.id}"]`).forEach(b => {
          b.setAttribute('aria-pressed', b.dataset.o === String(e[c.id]) ? 'true' : 'false');
        });
      } else if (c.tipo === 'interruptor') {
        const inp = host.querySelector(`input[data-c="${c.id}"]`);
        if (inp) inp.checked = !!e[c.id];
      } else if (c.tipo === 'botones' && c.activo) {
        host.querySelectorAll(`button[data-b="${c.id}"]`).forEach(b => { b.disabled = !c.activo(e, b.dataset.o); });
      }
    });
    if (botPlay) {
      botPlay.setAttribute('aria-pressed', jugando ? 'true' : 'false');
      const t = botPlay.querySelector('[data-txt]'), ic = botPlay.querySelector('[data-ico]');
      if (t) t.textContent = jugando ? 'Pausa' : 'Reproducir';
      if (ic) ic.textContent = jugando ? '❚❚' : '▶';
    }
  }

  /* --- dibujar -------------------------------------------------------- */
  function dibujar() {
    pedido = 0;
    if (!vivo) return;
    ctx = medir();
    let r;
    try { r = def.dibujar(e, ctx); } catch (err) {
      /* Una figura que falla no tumba la página: se avisa en su sitio (y en la consola). */
      errores++;
      if (typeof console !== 'undefined' && console.error) console.error(err);
      r = { svg: '', lecturas: [['No se pudo dibujar esta figura', 'recarga la página']] };
    }
    svg.setAttribute('viewBox', `0 0 ${ctx.w} ${ctx.h}`);
    svg.setAttribute('width', String(ctx.w));
    svg.setAttribute('height', String(ctx.h));
    dib.innerHTML = r.svg;
    lect.innerHTML = (r.lecturas || []).map(([k, v, sw]) =>
      `<div class="fg-l"><dt>${sw ? `<span class="fg-sw fg-sw-${sw}"></span>` : ''}<span>${rotulo(k)}</span></dt><dd>${rotulo(v)}</dd></div>`).join('');
    sincronizar();
  }

  function pedirDibujo() {
    if (pedido) return;
    if (typeof requestAnimationFrame === 'function') pedido = requestAnimationFrame(dibujar) || 1;
    else dibujar();
  }

  function aplicar(id) { if (def.alCambiar) def.alCambiar(e, id); }
  function cambio(id) { aplicar(id); pedirDibujo(); }

  /* --- reproducir ----------------------------------------------------- */
  function controlDe(id) { return controles.find(c => c.id === id); }

  function detener() {
    jugando = false; anim = null;
    if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf);
    raf = 0;
    sincronizar();
  }

  /* Una animación que puso el lector sube por el modo con su avance (0..1). */
  function sonarAvance(u) {
    if (!anim || !anim.sonar) return;
    const gr = Math.round(14 * clamp(u, 0, 1));
    if (gr !== anim.gr) { anim.gr = gr; ui.paso(gr); }
  }

  function cuadro(ts) {
    raf = 0;
    if (!jugando || !vivo) return;
    if (!host.isConnected) { detener(); return; }
    const c = controlDe(play.control);
    if (anim.t0 == null) anim.t0 = ts;
    let fin = false;
    if (play.cada) {
      /* Por pasos: un paso cada `cada` ms hasta el máximo. */
      if (ts - anim.t0 >= play.cada) {
        anim.t0 = ts;
        e[c.id] = Math.min(e[c.id] + 1, limite(c, e, 'max'));
        aplicar(c.id);
        fin = e[c.id] >= limite(c, e, 'max');
        const a = limite(c, e, 'min'), b = limite(c, e, 'max');
        sonarAvance(b > a ? (e[c.id] - a) / (b - a) : 1);
      }
    } else {
      const u = clamp((ts - anim.t0) / ((play.seg || 6) * 1000), 0, 1);
      const k = play.suave ? u * u * (3 - 2 * u) : u;
      const d = extremo(play.desde, e, limite(c, e, 'min'));
      const h = extremo(play.hasta, e, limite(c, e, 'max'));
      e[c.id] = c.curva === 'log' ? enLog(d, h, k) : d + (h - d) * k;
      if (c.tipo === 'entero') e[c.id] = Math.round(e[c.id]);
      aplicar(c.id);
      sonarAvance(k);
      fin = u >= 1;
      if (fin && play.bucle) { anim.t0 = null; fin = false; anim.sonar = false; }
    }
    if (fin) { jugando = false; anim = null; }
    dibujar();
    if (jugando) raf = requestAnimationFrame(cuadro);
  }

  function reproducir() {
    if (!play || typeof requestAnimationFrame !== 'function') return;
    if (jugando) { detener(); return; }
    const c = controlDe(play.control);
    if (play.cada) {
      if (e[c.id] >= limite(c, e, 'max')) e[c.id] = limite(c, e, 'min');
    } else {
      e[c.id] = extremo(play.desde, e, limite(c, e, 'min'));
    }
    cambio(c.id);
    jugando = true; anim = { t0: null };
    sincronizar();
    raf = requestAnimationFrame(cuadro);
  }

  /* --- eventos -------------------------------------------------------- */
  host.addEventListener('input', ev => {
    const t = ev.target;
    const id = t && t.dataset && t.dataset.c;
    if (!id) return;
    const c = controlDe(id);
    if (!c || (c.tipo !== 'rango' && c.tipo !== 'entero')) return;
    if (jugando) detener();
    e[id] = c.tipo === 'entero' ? Number(t.value) : deValor(c, e, Number(t.value));
    const a = Number(t.min) || 0, b = Number(t.max) || 1000;
    ui.deslizar(b > a ? (Number(t.value) - a) / (b - a) : 0);
    cambio(id);
  });

  host.addEventListener('change', ev => {
    const t = ev.target;
    const id = t && t.dataset && t.dataset.c;
    if (!id) return;
    const c = controlDe(id);
    if (c && c.tipo === 'interruptor') { e[id] = !!t.checked; ui.interruptor(!!t.checked); cambio(id); }
  });

  host.addEventListener('click', ev => {
    const t = ev.target && ev.target.closest ? ev.target.closest('button') : null;
    if (!t) return;
    if (t.classList.contains('fg-play')) {
      reproducir();
      if (jugando) { anim.sonar = true; ui.reproducir(); } else ui.pausa();
      return;
    }
    if (t.classList.contains('fg-reiniciar')) {
      ui.rebobinar();
      detener();
      Object.assign(e, def.inicial());
      cambio('*');
      return;
    }
    if (t.dataset.c) {                                   // un botón de «opciones»
      const c = controlDe(t.dataset.c);
      if (!c) return;
      if (jugando) detener();
      e[c.id] = t.dataset.o;
      ui.elegir(Math.max(0, c.opciones.findIndex(([v]) => String(v) === t.dataset.o)));
      cambio(c.id);
    } else if (t.dataset.b) {                            // «boton» o «botones»
      const c = controlDe(t.dataset.b);
      if (!c) return;
      if (jugando) detener();
      if (c.tipo === 'botones') {
        ui.elegir(Math.max(0, c.opciones.findIndex(([v]) => String(v) === t.dataset.o)));
        c.alElegir(e, t.dataset.o);
      } else { ui.clic(); c.accion(e); }
      cambio(c.id);
      /* Un botón puede pedir que, después de su acción, la figura se reproduzca
         («Una carrera», «Otra trayectoria»): lo pidió el lector, así que suena. */
      if (c.reproducir && c.reproducir(e, t.dataset.o) && play && !jugando) {
        reproducir();
        if (anim) anim.sonar = true;
      }
    }
  });

  /* --- arrastrar ------------------------------------------------------ */
  function aPixeles(ev) {
    const r = svg.getBoundingClientRect();
    const k = r.width ? ctx.w / r.width : 1;
    return [(ev.clientX - r.left) * k, (ev.clientY - r.top) * k];
  }
  if (def.arrastre) {
    svg.classList.add('fg-arrastrable');
    svg.addEventListener('pointerdown', ev => {
      const [x, y] = aPixeles(ev);
      if (!def.arrastre.inicio(e, x, y, ctx)) return;
      arrastrando = true;
      if (jugando) detener();
      if (svg.setPointerCapture && ev.pointerId !== undefined) { try { svg.setPointerCapture(ev.pointerId); } catch (err) { /* da igual */ } }
      svg.classList.add('fg-arrastrando');
      ui.agarrar();
      ev.preventDefault();
      def.arrastre.mover(e, x, y, ctx);
      cambio('arrastre');
    });
    svg.addEventListener('pointermove', ev => {
      if (!arrastrando) return;
      const [x, y] = aPixeles(ev);
      def.arrastre.mover(e, x, y, ctx);
      cambio('arrastre');
    });
    const fin = () => {
      if (!arrastrando) return;
      arrastrando = false;
      svg.classList.remove('fg-arrastrando');
      ui.soltar();
      if (def.arrastre.fin) def.arrastre.fin(e);
      cambio('arrastre');
    };
    svg.addEventListener('pointerup', fin);
    svg.addEventListener('pointercancel', fin);
  }

  /* --- tamaño --------------------------------------------------------- */
  if (typeof ResizeObserver === 'function' && !opciones.ancho) {
    let w0 = 0;
    obs = new ResizeObserver(() => {
      const w = Math.round(lienzo.getBoundingClientRect().width);
      if (Math.abs(w - w0) > 2) { w0 = w; pedirDibujo(); }
    });
    obs.observe(lienzo);
  }

  dibujar();

  return {
    def, uid,
    estado: e,
    ctx: () => ctx,
    errores: () => errores,
    poner(id, v) { e[id] = v; cambio(id); dibujar(); },
    dibujar,
    reproducir,
    detener,
    jugando: () => jugando,
    /** Una sola vez, y solo si el lector admite movimiento. */
    autoplay() {
      if (yaAutoplay || !play || !def.autoplay || !movimientoPermitido()) return;
      yaAutoplay = true;
      reproducir();
    },
    destruir() {
      vivo = false;
      detener();
      if (obs) obs.disconnect();
    }
  };
}
