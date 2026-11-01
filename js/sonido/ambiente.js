/* ============================================================
   sonido/ambiente.js — la música de fondo ES una cadena de Markov

   No hay partitura: hay un GENERADOR. Cinco acordes de la pentatónica de
   Re son los estados de una cadena a tiempo continuo; en cada uno la
   música se queda un tiempo exponencial y después salta a otro según la
   cadena de saltos (r_ij). Es la construcción por saltos de Alegría §7,
   sonando. El lector la ve en vivo en la portada y en el nivel 3
   (views/musica.js lee `cadenaMusical()`).

   Cuatro capas, todas por el bus «ambiente» y todas en la escala:

   · COLCHÓN   el acorde actual: cuatro voces de dos sierras desafinadas
               por un lowpass que respira, y un sub en el bajo. Al saltar,
               el acorde nuevo entra en 7 s mientras el viejo se va.
   · CAMPANAS  llegan como un PROCESO DE POISSON (tasa 0,2 por segundo; el
               doble ante un jefe). Su altura hace un paseo de NACIMIENTO Y
               MUERTE por la escala, con tasas λ_k = N − k y μ_k = k (el
               modelo de Ehrenfest): tiende al centro y nunca se escapa.
   · SEÑAL     un ping lejano con eco, también de Poisson (cada ~55 s).
   · FONDO     ruido rosa por un bandpass que deriva despacio.
   · PULSO     ante un JEFE (zona 'jefe'), un latido a 76 por minuto; en el
               ARCADE (zona 'arcade'), a 100 y con las tasas ×1,5.

   La ZONA (mando.js la fija al navegar) cambia las tasas: ante un jefe
   la armonía salta el doble de rápido. Se aplica desde el próximo salto
   —y por la falta de memoria, eso no le quita nada a la cadena—.

   `programar(a0, a1)` escribe lo que toca en una ventana de tiempo de
   audio: en vivo se llama cada medio segundo con los 3 s siguientes; para
   medir sin altavoces (medir.js), una vez con la ventana entera. Cada
   ambiente es una INSTANCIA (`crearAmbiente`): medir no toca el que suena.
   ============================================================ */

import * as M from './motor.js';
import { RE, grado } from './escala.js';

const CRUCE = 7;                        // lo que tarda un acorde en entrar (y en irse)
const SUBIDA = 6;                       // lo que tarda el ambiente en aparecer
const BASE = RE / 2;                    // Re3: las voces se cuentan en semitonos desde aquí

/** Los estados de la cadena: acordes de la pentatónica, en semitonos sobre Re3. */
export const ACORDES = [
  { nombre: 'Re6/9',      voces: [4, 9, 14, 19],  bajo: -12, media: 26 },  // Fa♯ Si Mi La · Re
  { nombre: 'Sim7',       voces: [0, 7, 14, 16],  bajo: -15, media: 20 },  // Re La Mi Fa♯ · Si
  { nombre: 'Mi7sus4',    voces: [7, 9, 12, 16],  bajo: -10, media: 16 },  // La Si Re Fa♯ · Mi
  { nombre: 'La6sus2',    voces: [2, 9, 16, 19],  bajo: -17, media: 20 },  // Mi Si Fa♯ La · La
  { nombre: 'Re/Fa♯',     voces: [7, 12, 14, 16], bajo: -8,  media: 16 }   // La Re Mi Fa♯ · Fa♯
];

/** La cadena de saltos de la armonía: cada fila suma 1 y r_ii = 0. */
export const R_ACORDES = [
  [0, 0.35, 0.2, 0.3, 0.15],
  [0.3, 0, 0.4, 0.1, 0.2],
  [0.25, 0.15, 0, 0.5, 0.1],
  [0.5, 0.2, 0.15, 0, 0.15],
  [0.2, 0.45, 0.2, 0.15, 0]
];

/** Cuánto aceleran las tasas en cada zona (multiplica a v_i y a la tasa de campanas). */
export const ZONAS = { calma: 1, mapa: 1, jefe: 2, arcade: 1.5, mercado: 1, riesgo: 1 };

/**
 * En la MESA DE RIESGO (la I3) la música tiene un RÉGIMEN, una cadena de
 * Markov de dos estados (Rincón, Ej. 5.3): calma ↔ volátil. En calma se
 * queda un exp de media 40 s; en volátil, uno de media 15 s. En volátil,
 * los acordes y las campanas van ×1,8. A la larga, la música pasa
 * π_volátil = 15/55 ≈ 27 % del tiempo agitada.
 */
export const REGIMEN = { mediaCalma: 40, mediaVolatil: 15, factorVolatil: 1.8 };

/**
 * En el MUNDO DEL MERCADO las campanas son un Poisson NO HOMOGÉNEO (tick 6):
 * su intensidad relativa dibuja la U de una sesión de bolsa cada 2 minutos
 * (2 al «abrir» y al «cerrar», 0,35 a «mediodía»; media 0,9). Se simula
 * por adelgazamiento: candidatas a la tasa máxima, cada una aceptada con
 * probabilidad intensidad/máximo.
 */
export const SESION_MUSICAL = 120, MAX_MERCADO = 2;
export function intensidadMercado(t) {
  const x = ((t % SESION_MUSICAL) - SESION_MUSICAL / 2) / (SESION_MUSICAL / 2);
  return 0.35 + 1.65 * x * x;
}

/** Las zonas que laten, y a cuántos golpes por minuto. */
export const LATIDO = { jefe: 76, arcade: 100 };

/** El generador de la armonía en una zona: q_ij = v_i r_ij, con v_i = factor/media_i (por segundo). */
export function generadorMusical(zona = 'calma') {
  const f = ZONAS[zona] || 1;
  return R_ACORDES.map((fila, i) => {
    const v = f / ACORDES[i].media;
    return fila.map((r, j) => (i === j ? -v : v * r));
  });
}

/** La escalera de las campanas: grados de la escala, de La4 (3) a Fa♯6 (12). */
export const CAMPANAS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export const TASA_CAMPANAS = 0.2;       // por segundo, en calma

const PANEO = [-0.55, -0.18, 0.2, 0.55];
const NIVEL = { colchon: 0.02, sub: 0.012, campana: 0.026, senal: 0.026, fondo: 0.045, latido: 0.07, tic: 0.012 };

/**
 * Un ambiente sobre el grafo que esté montado (el real o uno offline).
 * Devuelve { programar(a0, a1), encender(t), apagar(fundido), zona(z), cadena(), estado(), ahora() }.
 */
export function crearAmbiente({ semilla = 1, zona: zonaInicial = 'calma' } = {}) {
  if (!M.vivo()) return null;
  const ctx = M.contexto();
  const bus = M.bus('ambiente');
  const rng = M.azar(semilla);
  const fuentes = [];                   // { nodo, desde, fin }: lo que hay que parar al apagar
  const t0 = ctx.currentTime + 0.05;
  let zona = ZONAS[zonaInicial] ? zonaInicial : 'calma';

  const expo = v => -Math.log(1 - rng()) / v;
  const gan = v => { const n = ctx.createGain(); n.gain.value = v; return n; };
  const filtro = (tipo, f, q) => {
    const n = ctx.createBiquadFilter();
    n.type = tipo; n.frequency.value = f; n.Q.value = q;
    return n;
  };
  const paneo = (p, destino) => {
    if (!ctx.createStereoPanner) return destino;
    const n = ctx.createStereoPanner();
    n.pan.value = p;
    n.connect(destino);
    return n;
  };
  function osc(tipo, f, det, desde, hasta) {
    const o = ctx.createOscillator();
    o.type = tipo; o.frequency.value = f;
    if (det) o.detune.value = det;
    o.start(desde);
    if (hasta !== undefined) o.stop(hasta);
    fuentes.push({ nodo: o, desde, fin: hasta === undefined ? Infinity : hasta });
    return o;
  }

  /* Lo seco va al bus; lo húmedo, a la reverb. Dos faders que se mueven juntos. */
  const seco = gan(0), humedo = gan(0);
  seco.connect(bus);
  M.aReverb(humedo, 1);
  const envio = (nodo, cuanto) => { const s = gan(cuanto); nodo.connect(s); s.connect(humedo); };

  /* El eco de las campanas y de la señal: 0,48 s, realimentado por un lowpass. */
  const eco = ctx.createDelay(2);
  eco.delayTime.value = 0.48;
  const ecoLp = filtro('lowpass', 2400, 0.5), ecoVuelta = gan(0.38), ecoSale = gan(0.6);
  eco.connect(ecoLp); ecoLp.connect(ecoVuelta); ecoVuelta.connect(eco);
  ecoLp.connect(ecoSale); ecoSale.connect(seco); envio(ecoSale, 0.7);

  /* ---- fondo */
  const fondo = ctx.createBufferSource();
  fondo.buffer = M.ruido('rosa');
  fondo.loop = true;
  fondo.start(t0, rng() * 7);
  fuentes.push({ nodo: fondo, desde: t0, fin: Infinity });
  const bp = filtro('bandpass', 650, 0.6), hp = filtro('highpass', 160, 0.5), gf = gan(NIVEL.fondo);
  const deriva = osc('sine', 1 / 53, 0, t0), hondo = gan(320);
  deriva.connect(hondo); hondo.connect(bp.frequency);
  fondo.connect(bp); bp.connect(hp); hp.connect(gf);
  const pf = paneo(0, seco);
  if (pf !== seco) {
    const vaiven = osc('sine', 1 / 71, 0, t0), ancho = gan(0.4);
    vaiven.connect(ancho); ancho.connect(pf.pan);
  }
  gf.connect(pf);
  envio(gf, 0.35);

  /* ---- colchón: el acorde k suena de T a T + dura, y se va en CRUCE */
  function acorde(T, k, dura) {
    const ac = ACORDES[k];
    const sube = Math.min(CRUCE, dura);
    const pico = NIVEL.colchon * sube / CRUCE;
    const fin = T + dura + CRUCE;
    const lp = filtro('lowpass', 300, 0.7);
    lp.frequency.setValueAtTime(300, T);
    lp.frequency.linearRampToValueAtTime(900 + 450 * rng(), T + sube + Math.min(dura - sube, 6) * 0.5);
    lp.frequency.linearRampToValueAtTime(340, fin);
    const v = gan(0);
    v.gain.setValueAtTime(0, T);
    v.gain.linearRampToValueAtTime(pico, T + sube);
    v.gain.setValueAtTime(pico, T + dura);
    v.gain.linearRampToValueAtTime(0, fin);
    lp.connect(v); v.connect(seco); envio(v, 0.55);
    ac.voces.forEach((s, i) => {
      const f = BASE * Math.pow(2, s / 12);
      const gv = gan(i === 3 ? 0.7 : 1);
      gv.connect(paneo(PANEO[i], lp));
      osc('sawtooth', f, -6 - rng() * 2, T, fin + 0.05).connect(gv);
      osc('sawtooth', f, 6 + rng() * 2, T, fin + 0.05).connect(gv);
    });
    const gs = gan(0);
    gs.gain.setValueAtTime(0, T);
    gs.gain.linearRampToValueAtTime(NIVEL.sub * sube / CRUCE, T + sube);
    gs.gain.setValueAtTime(NIVEL.sub * sube / CRUCE, T + dura);
    gs.gain.linearRampToValueAtTime(0, fin);
    osc('sine', BASE * Math.pow(2, ac.bajo / 12), 0, T, fin + 0.05).connect(gs);
    gs.connect(seco);
  }

  /* ---- campanas: FM breve; la altura, un paso de nacimiento y muerte */
  let k = 4;                                           // el índice en CAMPANAS
  const N = CAMPANAS.length - 1;
  function campana(t, pico) {
    const f = grado(CAMPANAS[k]);
    const dur = 2.4 + rng() * 1.6;
    const car = osc('sine', f, 0, t, t + dur + 0.05);
    const mod = osc('sine', f * 2, 0, t, t + dur + 0.05);
    const prof = gan(0);
    prof.gain.setValueAtTime(f * 0.9, t);
    prof.gain.exponentialRampToValueAtTime(f * 0.01, t + 0.9);
    mod.connect(prof); prof.connect(car.frequency);
    const v = gan(0);
    v.gain.setValueAtTime(0.0001, t);
    v.gain.exponentialRampToValueAtTime(pico, t + 0.012);
    v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    car.connect(v);
    v.connect(paneo(rng() * 1.4 - 0.7, seco));
    v.connect(eco);
    envio(v, 0.9);
    /* Ehrenfest: sube con tasa N − k, baja con tasa k. */
    const sube = (N - k) / N;
    k += rng() < sube ? 1 : -1;
    k = Math.max(0, Math.min(N, k));
  }

  /* ---- la señal: un ping lejano y su eco */
  function senal(t) {
    const f = grado(8);                                // La5
    [[0, 1, -0.5], [1.15, 0.4, 0.5]].forEach(([dt, kk, p]) => {
      const o = osc('sine', f, 0, t + dt, t + dt + 2.5);
      const v = gan(0);
      v.gain.setValueAtTime(0.0001, t + dt);
      v.gain.exponentialRampToValueAtTime(NIVEL.senal * kk, t + dt + 0.004);
      v.gain.exponentialRampToValueAtTime(0.0001, t + dt + 2.4);
      o.connect(v);
      v.connect(paneo(p, seco));
      v.connect(eco);
      envio(v, 1);
    });
  }

  /* ---- el latido de los jefes: un golpe grave con su armónico, y un tic a contratiempo */
  function latido(t) {
    const o = osc('sine', grado(-5) , 0, t, t + 0.35);   // Re3, que baja
    o.frequency.setValueAtTime(grado(-5), t);
    o.frequency.exponentialRampToValueAtTime(grado(-10), t + 0.16);
    const v = gan(0);
    v.gain.setValueAtTime(0.0001, t);
    v.gain.exponentialRampToValueAtTime(NIVEL.latido, t + 0.008);
    v.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(v); v.connect(seco);
    const s = ctx.createBufferSource();
    s.buffer = M.ruido('blanco');
    const tt = t + 0.39;
    const bpf = filtro('bandpass', 2600, 1.2);
    const vt = gan(0);
    vt.gain.setValueAtTime(0.0001, tt);
    vt.gain.exponentialRampToValueAtTime(NIVEL.tic, tt + 0.004);
    vt.gain.exponentialRampToValueAtTime(0.0001, tt + 0.05);
    s.connect(bpf); bpf.connect(vt); vt.connect(paneo(0.3, seco));
    s.start(tt, rng() * 1.5); s.stop(tt + 0.08);
    fuentes.push({ nodo: s, desde: tt, fin: tt + 0.08 });
  }

  /* ---- la ventana [a0, a1) */
  const A = {
    actual: Math.floor(rng() * ACORDES.length),
    sigAcorde: t0,                                      // el primer «salto» es la entrada
    sigCampana: t0 + 2 + expo(TASA_CAMPANAS),
    sigSenal: t0 + 20 + expo(1 / 55),
    sigLatido: Infinity,
    regimen: 'calma',
    sigRegimen: t0 + expo(1 / REGIMEN.mediaCalma),
    hasta: t0,
    historia: [],                                        // { t, k, dura }: los acordes que sonaron
    n: { acordes: 0, campanas: 0, senales: 0, latidos: 0 }
  };

  function programar(a0, a1) {
    const ahora = ctx.currentTime;
    /* El régimen de la mesa de riesgo cambia aunque no se esté en ella (la cadena corre siempre). */
    while (A.sigRegimen < a1) {
      A.regimen = A.regimen === 'calma' ? 'volatil' : 'calma';
      A.sigRegimen += expo(1 / (A.regimen === 'calma' ? REGIMEN.mediaCalma : REGIMEN.mediaVolatil));
    }
    const f = (ZONAS[zona] || 1) * (zona === 'riesgo' && A.regimen === 'volatil' ? REGIMEN.factorVolatil : 1);
    while (A.sigAcorde < a1) {
      const T = Math.max(A.sigAcorde, ahora);
      /* El primero entra en el que salió al azar; los siguientes, según r_ij. */
      if (A.n.acordes > 0) {
        const fila = R_ACORDES[A.actual];
        let u = rng(), acum = 0, j = 0;
        for (; j < fila.length; j++) { acum += fila[j]; if (u < acum) break; }
        A.actual = Math.min(j, fila.length - 1);
      }
      const dura = expo(f / ACORDES[A.actual].media);
      acorde(T, A.actual, dura);
      A.historia.push({ t: T, k: A.actual, dura });
      if (A.historia.length > 40) A.historia.shift();
      A.n.acordes++;
      A.sigAcorde = T + dura;
    }
    const mercado = zona === 'mercado';
    while (A.sigCampana < a1) {
      const t = Math.max(A.sigCampana, ahora);
      if (!mercado || rng() < intensidadMercado(t) / MAX_MERCADO) {
        const pico = NIVEL.campana * (0.6 + 0.6 * rng());
        campana(t, pico);
        A.n.campanas++;
        if (rng() < 0.22) {
          campana(t + 0.21, pico * 0.8);
          campana(t + 0.42, pico * 0.65);
          A.n.campanas += 2;
        }
      }
      A.sigCampana = t + expo(TASA_CAMPANAS * (mercado ? MAX_MERCADO : f));
    }
    while (A.sigSenal < a1) {
      senal(Math.max(A.sigSenal, ahora));
      A.n.senales++;
      A.sigSenal = Math.max(A.sigSenal, ahora) + 12 + expo(1 / 45);
    }
    if (LATIDO[zona] && A.sigLatido === Infinity) A.sigLatido = Math.max(a0, ahora) + 0.2;
    while (A.sigLatido < a1) {
      if (!LATIDO[zona]) { A.sigLatido = Infinity; break; }
      latido(Math.max(A.sigLatido, ahora));
      A.n.latidos++;
      A.sigLatido += 60 / LATIDO[zona];
    }
    A.hasta = Math.max(A.hasta, a1);
    if (fuentes.length > 260) {
      for (let i = fuentes.length - 1; i >= 0; i--) if (fuentes[i].fin < ahora) fuentes.splice(i, 1);
    }
  }

  let encendidoEn = null;
  function encender(t = ctx.currentTime) {
    [seco, humedo].forEach(g => {
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(1, t + SUBIDA);
    });
    encendidoEn = t;
  }

  function apagar(fundido = 1.2) {
    const t = ctx.currentTime;
    const v = encendidoEn === null ? 0 : Math.min(1, Math.max(0, (t - encendidoEn) / SUBIDA));
    [seco, humedo].forEach(g => {
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(v, t);
      g.gain.setTargetAtTime(0, t, fundido / 4);
    });
    const fin = t + fundido * 1.5 + 0.2;
    fuentes.forEach(x => {
      const corte = Math.max(fin, x.desde);
      if (x.fin <= corte) return;
      try { x.nodo.stop(corte); } catch (e) { /* ya parada */ }
      x.fin = corte;
    });
    if (typeof setTimeout === 'function') {
      setTimeout(() => {
        [seco, humedo, eco, ecoVuelta].forEach(n => { try { n.disconnect(); } catch (e) { /* nada */ } });
      }, (fin - t + 0.3) * 1000);
    }
  }

  /** Lo que la página muestra de la cadena: el acorde que suena ahora y los anteriores. */
  function cadena() {
    const ahora = ctx.currentTime;
    let act = null;
    for (let i = A.historia.length - 1; i >= 0; i--) {
      if (A.historia[i].t <= ahora) { act = A.historia[i]; break; }
    }
    return {
      acordes: ACORDES.map(a => a.nombre),
      zona,
      Q: generadorMusical(zona),
      actual: act ? act.k : null,
      desde: act ? act.t : null,
      ahora,
      historia: A.historia.filter(h => h.t <= ahora).map(h => h.k),
      campanas: A.n.campanas
    };
  }

  return {
    programar, encender, apagar, cadena,
    zona(z) { if (ZONAS[z]) zona = z; return zona; },
    ahora: () => ctx.currentTime,
    estado: () => ({ fuentes: fuentes.length, hasta: A.hasta, zona, regimen: A.regimen, ...A.n })
  };
}

/* ------------------------------------------------------------ el que suena */

let actual = null;
let intervalo = 0;
let zonaPedida = 'calma';

export function iniciarAmbiente() {
  if (!M.vivo() || actual) return false;
  actual = crearAmbiente({ semilla: (Date.now() % 100000) + 1, zona: zonaPedida });
  if (!actual) return false;
  actual.encender();
  actual.programar(actual.ahora(), actual.ahora() + 3);
  if (typeof setInterval === 'function') {
    const este = actual;
    intervalo = setInterval(() => {
      if (actual !== este) return;
      este.programar(Math.max(este.ahora(), este.estado().hasta), este.ahora() + 3);
    }, 500);
  }
  return true;
}

export function pararAmbiente(fundido = 1.2) {
  if (!actual) return false;
  if (intervalo && typeof clearInterval === 'function') clearInterval(intervalo);
  intervalo = 0;
  actual.apagar(fundido);
  actual = null;
  return true;
}

/** La zona de la página (mando.js, al navegar): 'calma', 'mapa', 'jefe', 'arcade' o 'mercado'. */
export function zona(z) {
  if (!ZONAS[z]) return zonaPedida;
  zonaPedida = z;
  if (actual) actual.zona(z);
  return z;
}

/** La cadena que suena (o null si todavía no despertó el audio). */
export function cadenaMusical() {
  return actual ? actual.cadena() : null;
}

export function estadoAmbiente() {
  return actual ? actual.estado() : null;
}
