/* ============================================================
   sonido/interfaz.js — lo que suena al tocar algo

   De funcional-i3 (que lo heredó de la versión Duna de integracion-i3),
   con dos cambios: la escala es la pentatónica de Re (escala.js: cinco
   grados por octava, 0 = Re4, 5 = Re5, 10 = Re6) y hay una familia nueva,
   la del JUEGO: ganar XP, una estrella, terminar un nivel, golpear a un
   jefe, vencerlo, saltar de un estado a otro en el mapa, desbloquear un
   logro. Lo que se abre se cierra por el mismo camino al revés.

   El timbre es el de la serie: FM breve (portadora y moduladora a la
   octava, el índice cayendo deprisa), ataque de 8 ms. El clic es una tecla
   —ruido por un lowpass que se cierra— más un golpe grave: nunca metal.

   Todo pasa por M.pedirVoz(): una ráfaga no amontona más de 12 sonidos en
   medio segundo. Y cada sonido que de verdad suena queda contado en
   `sonados()`, que es como la prueba del navegador comprueba qué sonó.
   ============================================================ */

import * as M from './motor.js';
import { grado, reves } from './escala.js';

/** Los motivos, en grados de la escala (0 = Re4, 5 = Re5). */
export const MOTIVOS = {
  abrir: [5, 8],              cerrar: [5, 3],                   // Re5 La5 · Re5 La4
  bien: [3, 5, 7],            mal: [7, 5, 4],                   // La4 Re5 Fa♯5 · Fa♯5 Re5 Si4 (la menor de la escala)
  comenzar: [5, 8, 10],       entregar: reves([5, 8, 10]),
  reproducir: [5, 7, 8],      pausa: reves([5, 7, 8]),
  si: [6, 8],                 no: [8, 6],
  encender: [3, 5, 8, 10],    apagar: reves([3, 5, 8, 10]),
  portada: [0, 3, 5, 7],
  logro: [3, 5, 7, 8, 10, 12],
  nivel: [5, 7, 8, 10],                                         // Re5 Fa♯5 La5 Re6
  vencido: [0, 3, 5, 7, 8, 10, 12, 13, 15]                      // dos octavas que suben
};

const REGISTRO = {};
export function sonados() { return Object.assign({}, REGISTRO); }
export function olvidar() { Object.keys(REGISTRO).forEach(k => { delete REGISTRO[k]; }); }

function voz(nombre, t0) {
  if (!M.pedirVoz(t0)) return false;
  REGISTRO[nombre] = (REGISTRO[nombre] || 0) + 1;
  return true;
}

const rng = M.azar(77);

/* ------------------------------------------------------------ piezas */

function salida(nodo, pan, rev) {
  const ctx = M.contexto();
  if (pan && ctx.createStereoPanner) {
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    nodo.connect(p);
    p.connect(M.bus('interfaz'));
  } else nodo.connect(M.bus('interfaz'));
  M.aReverb(nodo, rev);
}

/** Una nota de sintetizador: FM a la octava, con el brillo cayendo. */
function blip({ f, t0 = 0, dur = 0.5, gain = 0.05, brillo = 1, rev = 0.3, pan = 0 }) {
  const ctx = M.contexto();
  const t = M.t(t0);
  const car = ctx.createOscillator();
  car.type = 'sine';
  car.frequency.value = f;
  const mod = ctx.createOscillator();
  mod.type = 'sine';
  mod.frequency.value = f * 2;
  const prof = ctx.createGain();
  prof.gain.setValueAtTime(f * 1.1 * brillo, t);
  prof.gain.exponentialRampToValueAtTime(Math.max(0.01, f * 0.02), t + Math.min(0.3, dur * 0.5));
  mod.connect(prof);
  prof.connect(car.frequency);
  const v = ctx.createGain();
  v.gain.setValueAtTime(0.0001, t);
  v.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.008);
  v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  car.connect(v);
  salida(v, pan, rev);
  car.start(t); mod.start(t);
  car.stop(t + dur + 0.05); mod.stop(t + dur + 0.05);
}

/** Una nota de «moneda»: cuadrada filtrada, corta y brillante (la XP). */
function moneda({ f, t0 = 0, dur = 0.16, gain = 0.03, pan = 0, rev = 0.2 }) {
  const ctx = M.contexto();
  const t = M.t(t0);
  const o = ctx.createOscillator();
  o.type = 'square';
  o.frequency.value = f;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass'; lp.Q.value = 0.7;
  lp.frequency.setValueAtTime(f * 6, t);
  lp.frequency.exponentialRampToValueAtTime(f * 1.5, t + dur);
  const v = ctx.createGain();
  v.gain.setValueAtTime(0.0001, t);
  v.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.006);
  v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(lp); lp.connect(v);
  salida(v, pan, rev);
  o.start(t); o.stop(t + dur + 0.04);
}

/** Una tecla: ruido por un LOWPASS que se cierra (aire, no chapa). */
function tecla({ t0 = 0, dur = 0.03, gain = 0.035, desde = 3200, hasta = 800, pan = 0 }) {
  const ctx = M.contexto();
  const t = M.t(t0);
  const s = ctx.createBufferSource();
  s.buffer = M.ruido('blanco');
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass'; lp.Q.value = 0.6;
  lp.frequency.setValueAtTime(desde, t);
  lp.frequency.exponentialRampToValueAtTime(Math.max(80, hasta), t + dur);
  const v = ctx.createGain();
  v.gain.setValueAtTime(0.0001, t);
  v.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + Math.min(0.006, dur * 0.4));
  v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(lp); lp.connect(v);
  salida(v, pan, 0.1);
  s.start(t, rng() * 1.5);
  s.stop(t + dur + 0.03);
}

/** Golpe grave y corto: el cuerpo de un clic. De Re3 a La2, dentro de la escala. */
function golpe({ t0 = 0, f = grado(-5), f2 = grado(-7), dur = 0.08, gain = 0.06 }) {
  const ctx = M.contexto();
  const t = M.t(t0);
  const o = ctx.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const v = ctx.createGain();
  v.gain.setValueAtTime(0.0001, t);
  v.gain.exponentialRampToValueAtTime(gain, t + 0.006);
  v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(v);
  salida(v, 0, 0.05);
  o.start(t); o.stop(t + dur + 0.03);
}

/** El aire de una transición: ruido por un bandpass que barre y cruza de lado. */
function aire({ t0 = 0, dur = 0.4, gain = 0.08, desde = 400, medio = 0, hasta = 1800, pan0 = 0, pan1 = 0, q = 0.8 }) {
  const ctx = M.contexto();
  const t = M.t(t0);
  const s = ctx.createBufferSource();
  s.buffer = M.ruido('blanco');
  s.loop = true;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass'; bp.Q.value = q;
  bp.frequency.setValueAtTime(desde, t);
  if (medio) {
    bp.frequency.exponentialRampToValueAtTime(medio, t + dur * 0.48);
    bp.frequency.exponentialRampToValueAtTime(hasta, t + dur);
  } else bp.frequency.exponentialRampToValueAtTime(hasta, t + dur);
  const v = ctx.createGain();
  v.gain.setValueAtTime(0.0001, t);
  v.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + dur * 0.45);
  v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(bp); bp.connect(v);
  if (ctx.createStereoPanner && (pan0 || pan1)) {
    const p = ctx.createStereoPanner();
    p.pan.setValueAtTime(pan0, t);
    p.pan.linearRampToValueAtTime(pan1, t + dur);
    v.connect(p);
    p.connect(M.bus('interfaz'));
  } else v.connect(M.bus('interfaz'));
  M.aReverb(v, 0.3);
  s.start(t, rng() * 1.5);
  s.stop(t + dur + 0.05);
}

/** Una campana: FM inarmónica (3,5), para los avisos que tienen que oírse. */
function campana({ f, t0 = 0, dur = 1.8, gain = 0.06, rev = 0.5, pan = 0 }) {
  const ctx = M.contexto();
  const t = M.t(t0);
  const car = ctx.createOscillator();
  car.type = 'sine';
  car.frequency.value = f;
  const mod = ctx.createOscillator();
  mod.type = 'sine';
  mod.frequency.value = f * 3.5;
  const prof = ctx.createGain();
  prof.gain.setValueAtTime(f * 1.6, t);
  prof.gain.exponentialRampToValueAtTime(Math.max(0.01, f * 0.05), t + dur * 0.7);
  mod.connect(prof);
  prof.connect(car.frequency);
  const v = ctx.createGain();
  v.gain.setValueAtTime(0.0001, t);
  v.gain.exponentialRampToValueAtTime(gain, t + 0.006);
  v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  car.connect(v);
  salida(v, pan, rev);
  car.start(t); mod.start(t);
  car.stop(t + dur + 0.05); mod.stop(t + dur + 0.05);
}

/** Un barrido de altura: de una nota de la escala a otra. */
function barrido({ t0 = 0, desde, hasta, dur = 0.3, gain = 0.04, rev = 0.3, tipo = 'triangle' }) {
  const ctx = M.contexto();
  const t = M.t(t0);
  const o = ctx.createOscillator();
  o.type = tipo;
  o.frequency.setValueAtTime(desde, t);
  o.frequency.exponentialRampToValueAtTime(hasta, t + dur);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = 0.5;
  const v = ctx.createGain();
  v.gain.setValueAtTime(0.0001, t);
  v.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  v.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.08);
  o.connect(lp); lp.connect(v);
  salida(v, 0, rev);
  o.start(t); o.stop(t + dur + 0.12);
}

function tocar(grados, o = {}) {
  const t0 = o.t0 || 0;
  if (o.aire) aire({ t0, dur: 0.22, gain: 0.04, desde: o.aire[0], hasta: o.aire[1] });
  grados.forEach((gr, k) => blip({
    t0: t0 + k * (o.sep || 0.07), f: grado(gr), gain: o.gain, dur: o.dur,
    brillo: o.brillo || 1, rev: o.rev, pan: o.paneo ? o.paneo[k] || 0 : 0
  }));
}

function motivo(nombre, grados, o = {}) {
  if (!voz(nombre, o.t0 || 0)) return false;
  tocar(grados, o);
  return true;
}

/* ------------------------------------------------------------ la interfaz */

export function clic(t0 = 0) {
  if (!voz('clic', t0)) return;
  tecla({ t0, gain: 0.12, dur: 0.03, desde: 6500, hasta: 1400 });
  golpe({ t0, f: grado(-2), f2: grado(-5), gain: 0.05, dur: 0.05 });
}

/** Pasar el ratón por una puerta: su grado, una octava arriba, muy suave. */
export function tic(i = 0, t0 = 0) {
  if (!M.espaciar('tic', 0.06, t0) || !voz('tic', t0)) return;
  blip({ t0, f: grado(5 + (((i % 8) + 8) % 8)), gain: 0.04, dur: 0.38, brillo: 0.9, rev: 0.35 });
}

/** Cambiar de página: aire que cruza en la dirección del viaje y la nota de la sección. */
export function navegar(i = 0, dir = 1, t0 = 0) {
  if (!voz('navegar', t0)) return;
  aire({ t0, dur: 0.42, gain: 0.14, desde: 300, medio: 1800, hasta: 500, pan0: 0.7 * dir, pan1: -0.7 * dir });
  blip({ t0: t0 + 0.1, f: grado(5 + Math.max(0, Math.min(8, i))), gain: 0.05, dur: 1.0, rev: 0.5 });
  M.agachar(3, 0.8);
}

export function abrir(t0 = 0) {
  motivo('abrir', MOTIVOS.abrir, { t0, sep: 0.06, gain: 0.05, dur: 0.6, rev: 0.4, aire: [900, 2600] });
}

export function cerrar(t0 = 0) {
  motivo('cerrar', MOTIVOS.cerrar, { t0, sep: 0.06, gain: 0.046, dur: 0.5, rev: 0.35, aire: [2400, 700] });
}

export function bien(t0 = 0) {
  motivo('bien', MOTIVOS.bien, { t0, sep: 0.075, gain: 0.06, dur: 0.85, brillo: 1.2, rev: 0.45, paneo: [-0.3, 0, 0.3] });
}

export function mal(t0 = 0) {
  motivo('mal', MOTIVOS.mal, { t0, sep: 0.1, gain: 0.05, dur: 0.6, brillo: 0.45, rev: 0.3 });
}

export function logro(t0 = 0) {
  if (!motivo('logro', MOTIVOS.logro, { t0, sep: 0.085, gain: 0.05, dur: 1.3, rev: 0.6, paneo: [-0.5, -0.3, -0.1, 0.1, 0.3, 0.5] })) return;
  campana({ t0: t0 + 0.55, f: grado(10), gain: 0.032, dur: 2.6 });
}

export function comenzar(t0 = 0) {
  if (!voz('comenzar', t0)) return;
  aire({ t0, dur: 0.75, gain: 0.1, desde: 260, hasta: 2200 });
  golpe({ t0, gain: 0.06, dur: 0.18 });
  MOTIVOS.comenzar.forEach((gr, k) => blip({ t0: t0 + 0.12 + k * 0.16, f: grado(gr), gain: 0.05, dur: 1.4, rev: 0.55, pan: (k - 1) * 0.3 }));
}

export function entregar(t0 = 0) {
  if (!voz('entregar', t0)) return;
  tocar(MOTIVOS.entregar, { t0, sep: 0.16, gain: 0.055, dur: 1.4, rev: 0.55 });
  campana({ t0: t0 + 0.5, f: grado(5), gain: 0.04, dur: 2.2 });
}

export function aviso(t0 = 0) {
  if (!voz('aviso', t0)) return;
  campana({ t0, f: grado(8), gain: 0.08, dur: 1.6 });
  campana({ t0: t0 + 0.42, f: grado(8), gain: 0.065, dur: 1.6 });
}

export function alarma(t0 = 0) {
  if (!voz('alarma', t0)) return;
  [0, 0.45, 0.9].forEach(dt => campana({ t0: t0 + dt, f: grado(5), gain: 0.13, dur: 1.6 }));
  campana({ t0: t0 + 1.35, f: grado(8), gain: 0.11, dur: 2.4 });
}

export function tema(claro, t0 = 0) {
  if (!voz('tema', t0)) return;
  const [a, b] = claro ? [grado(3), grado(8)] : [grado(8), grado(3)];
  barrido({ t0, desde: a, hasta: b, dur: 0.32, gain: 0.05 });
  blip({ t0: t0 + 0.3, f: b, gain: 0.05, dur: 0.8, rev: 0.45 });
}

export function tapar(si, t0 = 0) {
  if (!voz('tapar', t0)) return;
  if (si) {
    tecla({ t0, gain: 0.09, dur: 0.12, desde: 5000, hasta: 400 });
    golpe({ t0: t0 + 0.06, gain: 0.06 });
  } else {
    aire({ t0, dur: 0.22, gain: 0.08, desde: 700, hasta: 2600 });
    blip({ t0: t0 + 0.05, f: grado(8), gain: 0.04, dur: 0.6, rev: 0.4 });
  }
}

export function interruptor(si, t0 = 0) {
  motivo('interruptor', si ? MOTIVOS.si : MOTIVOS.no, { t0, sep: 0.045, gain: 0.045, dur: 0.35, brillo: 0.7, rev: 0.2 });
}

/** Elegir la opción `i` de un grupo: cada opción, su nota. */
export function elegir(i = 0, t0 = 0) {
  if (!voz('elegir', t0)) return;
  blip({ t0, f: grado(5 + (((i % 6) + 6) % 6)), gain: 0.05, dur: 0.45, rev: 0.25 });
  tecla({ t0, gain: 0.04, dur: 0.02, desde: 6000, hasta: 1800 });
}

/** Un deslizador en la fracción `u`: suena al pasar a otro grado (dos octavas, de La4 a La6). */
let ultimoGrado = null;
export function deslizar(u, t0 = 0) {
  const gr = Math.round(Math.max(0, Math.min(1, Number(u) || 0)) * 10);
  if (gr === ultimoGrado || !M.espaciar('deslizar', 0.035, t0)) return;
  ultimoGrado = gr;
  if (!voz('deslizar', t0)) return;
  blip({ t0, f: grado(3 + gr), gain: 0.05, dur: 0.26, brillo: 0.9, rev: 0.15 });
}

export function soltarDeslizador() { ultimoGrado = null; }

/** Un paso de una animación: el grado `i` sobre La4 (0..10 llega a La6). */
export function paso(i = 0, t0 = 0) {
  if (!voz('paso', t0)) return;
  blip({ t0, f: grado(3 + Math.max(-3, Math.min(10, Math.round(i)))), gain: 0.055, dur: 0.45, rev: 0.3 });
}

export function reproducir(t0 = 0) {
  motivo('reproducir', MOTIVOS.reproducir, { t0, sep: 0.05, gain: 0.045, dur: 0.5, rev: 0.3 });
}

export function pausa(t0 = 0) {
  motivo('pausa', MOTIVOS.pausa, { t0, sep: 0.05, gain: 0.05, dur: 0.45, rev: 0.3 });
}

export function rebobinar(t0 = 0) {
  if (!voz('rebobinar', t0)) return;
  barrido({ t0, desde: grado(8), hasta: grado(-2), dur: 0.2, gain: 0.06 });
  tecla({ t0: t0 + 0.18, gain: 0.07, desde: 5000, hasta: 1200 });
}

export function agarrar(t0 = 0) {
  if (!voz('agarrar', t0)) return;
  golpe({ t0, f: grado(-2), f2: grado(-5), gain: 0.05, dur: 0.06 });
  tecla({ t0, gain: 0.05, dur: 0.02, desde: 6000, hasta: 2000 });
  blip({ t0, f: grado(8), gain: 0.045, dur: 0.25, brillo: 1, rev: 0.2 });
}

export function soltar(t0 = 0) {
  if (!voz('soltar', t0)) return;
  golpe({ t0, gain: 0.045, dur: 0.07 });
  tecla({ t0, gain: 0.05, dur: 0.02, desde: 5500, hasta: 1800 });
  blip({ t0, f: grado(5), gain: 0.055, dur: 0.3, brillo: 1, rev: 0.2 });
}

export function destello(t0 = 0) {
  if (!M.espaciar('destello', 0.3, t0) || !voz('destello', t0)) return;
  blip({ t0, f: grado(10), gain: 0.032, dur: 1.6, rev: 0.75, pan: 0.2 });
  blip({ t0: t0 + 0.11, f: grado(8), gain: 0.026, dur: 1.4, rev: 0.75, pan: -0.2 });
}

export function escribir(t0 = 0) {
  if (!M.espaciar('escribir', 0.03, t0) || !voz('escribir', t0)) return;
  tecla({ t0, gain: 0.08, dur: 0.018, desde: 6500, hasta: 2200 });
}

/** La portada: una nota por cada estado del emblema que se enciende, y una alta al final. */
export function portada(t0 = 0) {
  if (!voz('portada', t0)) return;
  [0, 0.3, 0.6, 1.0].forEach((dt, k) => blip({
    t0: t0 + dt, f: grado(MOTIVOS.portada[k]), gain: 0.05, dur: 2.2, rev: 0.6, pan: (k - 1.5) * 0.3
  }));
  blip({ t0: t0 + 2.0, f: grado(10), gain: 0.036, dur: 2.4, rev: 0.7 });
}

export function encender(t0 = 0) {
  motivo('encender', MOTIVOS.encender, { t0, sep: 0.07, gain: 0.045, dur: 0.8, rev: 0.45 });
}

export function apagar(t0 = 0) {
  motivo('apagar', MOTIVOS.apagar, { t0, sep: 0.07, gain: 0.042, dur: 0.6, rev: 0.35 });
}

/* ------------------------------------------------------------ el juego */

/** Ganar XP: dos monedas que suben (más agudas cuanto más se gana). */
export function xp(cuanto = 10, t0 = 0) {
  if (!voz('xp', t0)) return;
  const alto = cuanto >= 40 ? 2 : cuanto >= 20 ? 1 : 0;
  moneda({ t0, f: grado(10 + alto), gain: 0.03, dur: 0.09 });
  moneda({ t0: t0 + 0.075, f: grado(13 + alto), gain: 0.032, dur: 0.26 });
}

/** Una estrella: tres destellos agudos y una campana. */
export function estrella(t0 = 0) {
  if (!voz('estrella', t0)) return;
  [12, 13, 15].forEach((gr, k) => blip({ t0: t0 + k * 0.06, f: grado(gr), gain: 0.03, dur: 0.5, rev: 0.6, pan: (k - 1) * 0.4 }));
  campana({ t0: t0 + 0.2, f: grado(10), gain: 0.035, dur: 1.8 });
}

/** Terminar un nivel: la fanfarria corta y el acorde de Re abajo. */
export function nivel(t0 = 0) {
  if (!voz('nivel', t0)) return;
  tocar(MOTIVOS.nivel, { t0, sep: 0.11, gain: 0.055, dur: 1.2, rev: 0.55, paneo: [-0.3, -0.1, 0.1, 0.3] });
  [0, 2, 3].forEach(gr => blip({ t0: t0 + 0.48, f: grado(gr), gain: 0.04, dur: 2.2, brillo: 0.6, rev: 0.6 }));
  aire({ t0: t0 + 0.3, dur: 0.9, gain: 0.07, desde: 500, hasta: 3000 });
}

/** Golpear a un jefe: un impacto grave, un chasquido y una tríada que muerde. */
export function impacto(t0 = 0) {
  if (!voz('impacto', t0)) return;
  golpe({ t0, f: grado(-3), f2: grado(-10), gain: 0.09, dur: 0.22 });
  tecla({ t0, gain: 0.12, dur: 0.09, desde: 7000, hasta: 900 });
  [4, 5, 7].forEach(gr => blip({ t0: t0 + 0.02, f: grado(gr), gain: 0.04, dur: 0.5, brillo: 1.4, rev: 0.35 }));
}

/** Vencer a un jefe: dos octavas que suben, un aire que se abre y dos campanas. */
export function vencido(t0 = 0) {
  if (!voz('vencido', t0)) return;
  aire({ t0, dur: 1.4, gain: 0.09, desde: 200, hasta: 4200 });
  tocar(MOTIVOS.vencido, { t0: t0 + 0.1, sep: 0.07, gain: 0.05, dur: 1.4, rev: 0.6 });
  campana({ t0: t0 + 0.75, f: grado(10), gain: 0.05, dur: 2.8, pan: -0.3 });
  campana({ t0: t0 + 0.95, f: grado(13), gain: 0.04, dur: 2.8, pan: 0.3 });
  M.agachar(6, 2.5);
}

/** Saltar de un estado a otro en el mapa: un aire corto y un rebote que sube. */
export function salto(dir = 1, t0 = 0) {
  if (!voz('salto', t0)) return;
  aire({ t0, dur: 0.3, gain: 0.08, desde: 600, hasta: 2600, pan0: -0.5 * dir, pan1: 0.5 * dir });
  barrido({ t0, desde: grado(3), hasta: grado(10), dur: 0.18, gain: 0.04, tipo: 'sine' });
  blip({ t0: t0 + 0.2, f: grado(8), gain: 0.05, dur: 0.6, rev: 0.4 });
}

/** Un aviso que aparece (un toast): una nota alta y suave. */
export function aviso_suave(t0 = 0) {
  if (!M.espaciar('aviso_suave', 0.2, t0) || !voz('aviso_suave', t0)) return;
  blip({ t0, f: grado(12), gain: 0.03, dur: 0.6, rev: 0.5 });
}
