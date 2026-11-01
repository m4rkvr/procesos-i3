/* ============================================================
   sonido/motor.js — el grafo de audio de la página

   De integracion-i3 (duna/js/sonido/motor.js), con el mismo principio:
   cero archivos. Todo son osciladores, ruido, filtros y envolventes.

   El grafo:
       ambiente ─► agache ─┐
       interfaz ───────────┼─► master ─► limitador ─► medidor ─► salida
       reverb ─► nivel ────┘      (la reverb recibe envíos de cualquiera)

   · Dos BUSES, uno por familia (el ambiente y lo que suena al tocar
     algo), para que cada una tenga su volumen y para que las pruebas
     comprueben que la interfaz no se cuela en el ambiente.
   · Una REVERB larga con impulso sintético: allá era el vacío del
     desierto; aquí, el del espacio, un poco más larga y más clara.
   · Un LIMITADOR al final: nada pasa de −1 dBFS aunque coincidan el
     ambiente, una alarma y diez clics.
   · El contexto es INYECTABLE: `conGrafo(ctx, fn)` monta un grafo sobre
     un OfflineAudioContext para medir niveles sin altavoces
     (sonido/medir.js) y deja el de verdad como estaba.

   Nada suena antes de `despertar()`, que tiene que llamarse desde un
   gesto del usuario (política de autoplay de los navegadores). Y nada
   se guarda: al recargar, el sonido vuelve a como empieza (AJUSTES).
   ============================================================ */

/** Preferencias, solo en memoria. Mutables a propósito: los módulos las leen en vivo. */
export const AJUSTES = {
  sonido: true,        // como en Duna: encendido al entrar (suena desde el primer gesto)
  ambiente: true,      // el fondo; el botón de la cabecera lo quita dejando los efectos
  volumen: 0.7
};

let ctx = null;
let g = null;

/** Azar con semilla (mulberry32): el impulso, el ruido y el ambiente se pueden repetir. */
export function azar(semilla = 1) {
  let a = semilla >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ganancia(c, v) {
  const n = c.createGain();
  n.gain.value = v;
  return n;
}

function construir(c) {
  const n = { buffers: new Map(), recientes: [], ultimos: new Map() };
  n.master = ganancia(c, AJUSTES.sonido ? AJUSTES.volumen : 0);

  n.limitador = c.createDynamicsCompressor();
  n.limitador.threshold.value = -6;
  n.limitador.knee.value = 4;
  n.limitador.ratio.value = 20;
  n.limitador.attack.value = 0.002;
  n.limitador.release.value = 0.22;

  n.medidor = c.createAnalyser ? c.createAnalyser() : null;
  if (n.medidor) {
    n.medidor.fftSize = 512;
    n.medidor.smoothingTimeConstant = 0.6;
  }

  n.master.connect(n.limitador);
  if (n.medidor) { n.limitador.connect(n.medidor); n.medidor.connect(c.destination); }
  else n.limitador.connect(c.destination);

  n.ambiente = ganancia(c, 1);
  n.agache = ganancia(c, 1);
  n.ambiente.connect(n.agache);
  n.agache.connect(n.master);

  n.interfaz = ganancia(c, 1);
  n.interfaz.connect(n.master);

  n.reverb = c.createConvolver();
  n.reverb.buffer = impulso(c, 4.2, 1.25);
  n.reverbNivel = ganancia(c, 0.55);
  n.reverb.connect(n.reverbNivel);
  n.reverbNivel.connect(n.master);
  return n;
}

/**
 * Respuesta al impulso sintética: ruido estéreo (canales distintos, para
 * que abra) por un lowpass de un polo que se va cerrando, con caída
 * exponencial de constante `tau` segundos y un pre-retardo de 25 ms.
 */
function impulso(c, dur, tau) {
  const sr = c.sampleRate;
  const n = Math.round(sr * dur);
  const b = c.createBuffer(2, n, sr);
  const pre = Math.round(sr * 0.025);
  const rng = azar(1931);
  for (let k = 0; k < 2; k++) {
    const d = b.getChannelData(k);
    let lp = 0;
    for (let i = pre; i < n; i++) {
      const s = (i - pre) / sr;
      const a = 0.55 - 0.4 * Math.min(1, s / dur);          // cada vez más oscuro
      lp += ((rng() * 2 - 1) - lp) * a;
      d[i] = lp * Math.exp(-s / tau) * 0.5;
    }
  }
  return b;
}

/** Monta el grafo sobre un contexto dado. */
function preparar(contexto) {
  ctx = contexto;
  g = construir(ctx);
  return ctx;
}

/**
 * Corre `fn` con el grafo montado sobre `contexto` (un OfflineAudioContext,
 * para medir) y deja el de verdad como estaba. Lo que `fn` programe queda
 * en el contexto offline: después basta con `startRendering()`.
 */
export function conGrafo(contexto, fn) {
  const antes = { ctx, g, sonido: AJUSTES.sonido };
  AJUSTES.sonido = true;
  preparar(contexto);
  try { return fn(); } finally { ctx = antes.ctx; g = antes.g; AJUSTES.sonido = antes.sonido; }
}

/** Crea el contexto real (si hace falta) y lo reanuda. Desde un gesto. */
export function despertar() {
  if (!AJUSTES.sonido) return false;
  if (!ctx) {
    const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AC) return false;
    try { preparar(new AC()); } catch (e) { ctx = null; g = null; return false; }
  }
  if (ctx.state !== 'running' && ctx.state !== 'closed' && ctx.resume) {
    try { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* lo intenta el próximo gesto */ }
  }
  return true;
}

export function contexto() { return ctx; }

/** ¿Se puede sonar ahora? */
export function vivo() {
  return !!(ctx && g && AJUSTES.sonido && ctx.state !== 'closed');
}

/** Tiempo de audio con un desfase en segundos. */
export function t(off = 0) { return ctx.currentTime + off; }

/** Bus por nombre: 'ambiente' o 'interfaz'. */
export function bus(nombre) { return g && (nombre === 'ambiente' || nombre === 'interfaz') ? g[nombre] : null; }

/** Envía una salida a la reverb con el peso dado. */
export function aReverb(nodo, cuanto) {
  if (!g || !cuanto) return;
  const s = ganancia(ctx, cuanto);
  nodo.connect(s);
  s.connect(g.reverb);
}

/**
 * Buffers de ruido, generados una vez por grafo:
 *   'blanco'  2 s, para teclas, soplos y el aire de las transiciones;
 *   'rosa'    8 s (filtro de Paul Kellet): el fondo cósmico del ambiente,
 *             con la energía repartida por octavas como la oye el oído.
 */
export function ruido(tipo = 'blanco') {
  if (g.buffers.has(tipo)) return g.buffers.get(tipo);
  const sr = ctx.sampleRate;
  const n = Math.round(sr * (tipo === 'rosa' ? 8 : 2));
  const b = ctx.createBuffer(1, n, sr);
  const d = b.getChannelData(0);
  const rng = azar(tipo === 'rosa' ? 27 : 3);
  if (tipo === 'rosa') {
    let b0 = 0, b1 = 0, b2 = 0, max = 0;
    for (let i = 0; i < n; i++) {
      const w = rng() * 2 - 1;
      b0 = 0.99765 * b0 + w * 0.0990460;
      b1 = 0.96300 * b1 + w * 0.2965164;
      b2 = 0.57000 * b2 + w * 1.0526913;
      d[i] = b0 + b1 + b2 + w * 0.1848;
      if (Math.abs(d[i]) > max) max = Math.abs(d[i]);
    }
    for (let i = 0; i < n; i++) d[i] /= (max || 1);
  } else {
    for (let i = 0; i < n; i++) d[i] = rng() * 2 - 1;
  }
  g.buffers.set(tipo, b);
  return b;
}

/* ------------------------------------------------------------ volumen */

/** Silencia (o devuelve) el master; con `retraso`, deja oír lo que acaba de sonar. */
export function silenciar(si, retraso = 0) {
  AJUSTES.sonido = !si;
  if (!g) return;
  const ahora = ctx.currentTime;
  g.master.gain.cancelScheduledValues(ahora);
  g.master.gain.setTargetAtTime(si ? 0 : AJUSTES.volumen, ahora + retraso, 0.08);
}

export function volumen(v) {
  AJUSTES.volumen = Math.max(0, Math.min(1, v));
  if (g && AJUSTES.sonido) g.master.gain.setTargetAtTime(AJUSTES.volumen, ctx.currentTime, 0.05);
}

/** Baja el ambiente `db` decibelios y lo devuelve en `seg` (bajo una transición). */
export function agachar(db = 3, seg = 1.2) {
  if (!g) return;
  const ahora = ctx.currentTime;
  const p = g.agache.gain;
  p.cancelScheduledValues(ahora);
  p.setTargetAtTime(Math.pow(10, -db / 20), ahora, 0.05);
  p.setTargetAtTime(1, ahora + 0.2, seg / 3);
}

/** Nivel general del ambiente (1 al navegar; menos, cuando se lee un rato). */
export function nivelAmbiente(f, seg = 3) {
  if (!g) return;
  g.ambiente.gain.setTargetAtTime(f, ctx.currentTime, seg / 3);
}

/** Con la pestaña oculta, el contexto se suspende: ni suena ni gasta. */
export function suspender(si) {
  if (!ctx) return;
  try {
    if (si && ctx.suspend && ctx.state === 'running') ctx.suspend();
    if (!si && ctx.resume && ctx.state === 'suspended' && AJUSTES.sonido) ctx.resume();
  } catch (e) { /* el navegador decide */ }
}

/** El espectro de la salida en cuatro bandas, de grave a agudo, cada una en [0, 1]:
    las barras de la cabecera. Cada banda va de su PISO (6 dB bajo lo que da el
    ambiente ahí, medido al 70 %) a 24 dB más: el ambiente las tiene en un tercio
    y respirando; un efecto las sube; la alarma, hasta arriba. */
const CORTES = [60, 280, 850, 2400, 9000];         // Hz: los bordes de las bandas
const PISO = [-60, -62, -72, -94];                 // dB por banda
let fft = null;
export function espectro() {
  if (!g || !g.medidor || !g.medidor.getFloatFrequencyData) return [0, 0, 0, 0];
  const m = g.medidor, n = m.frequencyBinCount;
  if (!fft || fft.length !== n) fft = new Float32Array(n);
  m.getFloatFrequencyData(fft);
  const hz = ctx.sampleRate / 2 / n;
  const salida = [];
  for (let b = 0; b < 4; b++) {
    const i0 = Math.max(1, Math.floor(CORTES[b] / hz));
    const i1 = Math.min(n, Math.max(i0 + 1, Math.floor(CORTES[b + 1] / hz)));
    let p = 0;
    for (let i = i0; i < i1; i++) p += Math.pow(10, fft[i] / 10);
    const d = 10 * Math.log10(p / (i1 - i0) || 1e-20);
    salida.push(Math.max(0, Math.min(1, (d - PISO[b]) / 24)));
  }
  return salida;
}

/* ------------------------------------------------------------ límite de voces

   Ninguna ráfaga puede amontonar más de 12 sonidos de interfaz en medio
   segundo: a partir de ahí se descartan. Es lo que evita la cacofonía al
   recorrer el índice deprisa con el ratón. Cada grafo lleva su cuenta.     */

export const MAX_VOCES = 12;

export function pedirVoz(off = 0) {
  if (!vivo()) return false;
  const ahora = ctx.currentTime + off;
  const r = g.recientes;
  while (r.length && r[0] < ahora - 0.5) r.shift();
  if (r.length >= MAX_VOCES) return false;
  r.push(ahora);
  return true;
}

/** ¿Pasaron `seg` segundos desde la última vez que sonó `nombre`? (y lo apunta) */
export function espaciar(nombre, seg, off = 0) {
  if (!vivo()) return false;
  const ahora = ctx.currentTime + off;
  const antes = g.ultimos.get(nombre);
  if (antes !== undefined && ahora - antes < seg && ahora >= antes) return false;
  g.ultimos.set(nombre, ahora);
  return true;
}
