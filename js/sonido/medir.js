/* ============================================================
   sonido/medir.js — medir el sonido sin oírlo

   De funcional-i3 (y antes de integracion-i3). Renderiza con un
   OfflineAudioContext, sobre un grafo aparte (M.conGrafo: el que suena
   no se toca), dos cosas:

   · medirSonido(): un guion de 40 s —el ambiente solo y, encima, los
     sonidos de la interfaz uno tras otro— con pico, RMS por tramos de
     medio segundo y cuántas muestras recortan;
   · medirCadaUno(): cada sonido de la interfaz a solas: su pico, su RMS
     y CUÁNTO SOBRESALE del ambiente. Eso se mide por bandas de octava de
     250 Hz a 8 kHz (lo que reproduce un parlante de portátil), en
     ventanas de 50 ms: el máximo del sonido en su mejor banda menos la
     mediana del ambiente en esa banda. Un sonido se oye si sobresale en
     alguna banda; por eso un clic agudo y corto puede tener menos energía
     total que el ambiente y oírse igual.

   No lo carga la página: lo importan las pruebas del navegador
   (pruebas/navegador.cjs) para comprobar que los niveles caen donde deben
   sin fiarse del oído de nadie. Los niveles medidos están en el README.
   ============================================================ */

import * as M from './motor.js';
import { crearAmbiente } from './ambiente.js';
import * as ui from './interfaz.js';

const db = v => (v > 0 ? 20 * Math.log10(v) : -Infinity);
const r1 = v => Math.round(v * 10) / 10;

/** Las bandas de octava en que se mide cuánto sobresale cada sonido (centros, Hz). */
export const BANDAS = [354, 707, 1414, 2828, 5657];

/** Un bandpass de una octava: dos pasadas de un biquad de segundo orden (RBJ, Q = √2). */
function banda(x, sr, fc) {
  const w = 2 * Math.PI * fc / sr, al = Math.sin(w) / (2 * Math.SQRT2), c = Math.cos(w);
  const b0 = al / (1 + al), b2 = -al / (1 + al), a1 = -2 * c / (1 + al), a2 = (1 - al) / (1 + al);
  let y = x;
  for (let pasada = 0; pasada < 2; pasada++) {
    const out = new Float32Array(y.length);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < y.length; i++) {
      const v = b0 * y[i] + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1; x1 = y[i]; y2 = y1; y1 = v;
      out[i] = v;
    }
    y = out;
  }
  return y;
}

/** El nivel (dB) de cada ventana de 50 ms. */
function cortos(x, sr) {
  const n = Math.round(sr * 0.05), k = Math.floor(x.length / n), salida = new Float64Array(k);
  for (let j = 0; j < k; j++) {
    let s = 0;
    for (let i = j * n; i < (j + 1) * n; i++) s += x[i] * x[i];
    salida[j] = db(Math.sqrt(s / n));
  }
  return salida;
}

function mono(buf) {
  const L = buf.getChannelData(0), R = buf.getChannelData(1), m = new Float32Array(buf.length);
  for (let i = 0; i < m.length; i++) m[i] = (L[i] + R[i]) / 2;
  return m;
}

const mediana = a => { const b = Array.from(a).sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : -Infinity; };

/** Cada sonido de la interfaz, con los argumentos con que suena en la página. */
export const CATALOGO = {
  clic: t => ui.clic(t),
  tic: t => ui.tic(3, t),
  navegar: t => ui.navegar(4, 1, t),
  abrir: t => ui.abrir(t),
  cerrar: t => ui.cerrar(t),
  bien: t => ui.bien(t),
  mal: t => ui.mal(t),
  logro: t => ui.logro(t),
  comenzar: t => ui.comenzar(t),
  entregar: t => ui.entregar(t),
  aviso: t => ui.aviso(t),
  alarma: t => ui.alarma(t),
  tema: t => ui.tema(true, t),
  tapar: t => ui.tapar(true, t),
  destapar: t => ui.tapar(false, t),
  interruptor: t => ui.interruptor(true, t),
  elegir: t => ui.elegir(2, t),
  deslizar: t => { ui.soltarDeslizador(); ui.deslizar(0.37, t); },
  paso: t => ui.paso(5, t),
  reproducir: t => ui.reproducir(t),
  pausa: t => ui.pausa(t),
  rebobinar: t => ui.rebobinar(t),
  agarrar: t => ui.agarrar(t),
  soltar: t => ui.soltar(t),
  destello: t => ui.destello(t),
  escribir: t => ui.escribir(t),
  portada: t => ui.portada(t),
  encender: t => ui.encender(t),
  apagar: t => ui.apagar(t),
  xp: t => ui.xp(10, t),
  estrella: t => ui.estrella(t),
  nivel: t => ui.nivel(t),
  impacto: t => ui.impacto(t),
  vencido: t => ui.vencido(t),
  salto: t => ui.salto(1, t),
  aviso_suave: t => ui.aviso_suave(t)
};

/** El guion de medirSonido: [segundo, sonido]. Entre 8 y 10 s y desde 31 s, solo el ambiente. */
export const GUION = [
  [10, 'clic'], [10.6, 'clic'], [11.5, 'navegar'], [13, 'abrir'], [14, 'cerrar'],
  [15, 'xp'], [16.5, 'bien'], [18, 'mal'], [19.5, 'tema'], [21, 'comenzar'],
  [23.5, 'alarma'], [26, 'impacto'], [27, 'vencido']
];

function contextoOffline(seg) {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OAC) return null;
  return new OAC(2, Math.round(44100 * seg), 44100);
}

function picoYRms(buf, desde = 0, hasta = buf.length) {
  const L = buf.getChannelData(0), R = buf.getChannelData(1);
  let pico = 0, s = 0, recortes = 0;
  for (let i = desde; i < hasta; i++) {
    const v = Math.max(Math.abs(L[i]), Math.abs(R[i]));
    if (v > pico) pico = v;
    if (v > 0.999) recortes++;
    s += (L[i] * L[i] + R[i] * R[i]) / 2;
  }
  return { pico, rms: Math.sqrt(s / Math.max(1, hasta - desde)), recortes };
}

export async function medirSonido(seg = 40) {
  const off = contextoOffline(seg);
  if (!off) return { error: 'sin OfflineAudioContext' };
  M.conGrafo(off, () => {
    const a = crearAmbiente({ semilla: 4242 });
    a.encender(0);
    a.programar(0, seg);
    GUION.forEach(([t, n]) => CATALOGO[n](t));
  });
  const buf = await off.startRendering();
  const sr = buf.sampleRate, ventana = Math.round(sr * 0.5);
  const tramos = [];
  for (let i0 = 0; i0 < buf.length; i0 += ventana) {
    const m = picoYRms(buf, i0, Math.min(buf.length, i0 + ventana));
    tramos.push({ t: r1(i0 / sr), rms: r1(db(m.rms)), pico: r1(db(m.pico)) });
  }
  const total = picoYRms(buf);
  const solo = tramos.filter(x => (x.t >= 8 && x.t < 10) || x.t >= 31);
  /* El ambiente por bandas: la mediana de sus ventanas de 50 ms donde suena solo. */
  const m = mono(buf);
  const bandas = BANDAS.map(fc => {
    const v = cortos(banda(m, sr, fc), sr);
    return r1(mediana(v.filter((_, j) => { const t = j * 0.05; return (t >= 8 && t < 10) || t >= 31; })));
  });
  return {
    pico: Math.round(db(total.pico) * 100) / 100,
    recortes: total.recortes,
    rms: r1(db(total.rms)),
    ambienteRms: r1(solo.reduce((a, x) => a + x.rms, 0) / solo.length),
    ambientePico: Math.max(...solo.map(x => x.pico)),
    bandas,
    tramos
  };
}

/** Cada sonido a solas (sin ambiente): pico y RMS de su primer medio segundo, en dBFS, y
    —si se le pasan los niveles del ambiente por banda (medirSonido().bandas)— cuánto
    sobresale de él en su mejor banda. */
export async function medirCadaUno(ambiente = null) {
  const salida = {};
  for (const nombre of Object.keys(CATALOGO)) {
    const off = contextoOffline(3.6);
    if (!off) return { error: 'sin OfflineAudioContext' };
    ui.olvidar();
    M.conGrafo(off, () => CATALOGO[nombre](0.05));
    const sono = ui.sonados();
    const buf = await off.startRendering();
    const cuerpo = picoYRms(buf, 0, Math.round(buf.sampleRate * 0.6));
    const todo = picoYRms(buf);
    const fila = { pico: r1(db(todo.pico)), rms: r1(db(cuerpo.rms)), recortes: todo.recortes, sono: Object.keys(sono) };
    if (ambiente) {
      const m = mono(buf);
      const e = BANDAS.map((fc, k) => Math.max(...cortos(banda(m, buf.sampleRate, fc), buf.sampleRate)) - ambiente[k]);
      const k = e.indexOf(Math.max(...e));
      fila.sobresale = r1(e[k]);
      fila.banda = BANDAS[k];
    }
    salida[nombre] = fila;
  }
  ui.olvidar();
  return salida;
}
