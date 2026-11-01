/* ============================================================
   juego/progreso.js — la partida: XP, estrellas, jefes y logros

   Es lo ÚNICO que la página guarda, y lo guarda en el navegador de quien
   juega (localStorage, clave CLAVE): qué desafíos resolvió y en cuántos
   intentos, qué fases de cada jefe ganó, qué niveles visitó y qué logros
   tiene. Nada sale del navegador. Si el almacenamiento no está (ventana
   privada, bloqueado), la partida vive en memoria hasta recargar: todo
   acceso va dentro de try/catch.

   Las reglas, en un solo sitio:
     · desafío al primer intento: 10 XP; después de fallar: 5 XP;
       «ver la respuesta» no da XP (y cuenta como resuelto, para avanzar);
     · fase de un jefe (un desafío con valor 20): 20 XP, o 10 después de
       fallar; vencerlo (todas sus fases): 50 XP más;
     · nivel completo (todos sus desafíos): 25 XP y sus estrellas:
       ★★★ sin errores, ★★ con hasta dos, ★ con más (o viendo respuestas);
     · el relámpago: 5 XP por acierto nuevo;
     · el arcade: la primera medalla de bronce, plata y oro de cada
       minijuego da 10, 15 y 25 XP (una vez cada una).
   ============================================================ */

export const CLAVE = 'procesos-i3/partida/v1';

export const XP = { primera: 10, fase: 20, jefe: 50, nivel: 25, relampago: 5, medallas: [10, 15, 25] };

export const RANGOS = [
  [0, 'Estado transitorio'],
  [60, 'Saltarín'],
  [150, 'Reloj exponencial'],
  [280, 'Generador'],
  [450, 'Recurrente positivo'],
  [650, 'Distribución estacionaria']
];

function vacia() {
  return { xp: 0, desafios: {}, jefes: {}, visitados: {}, niveles: {}, logros: {}, relampago: {}, minijuegos: {}, ultimo: 'n0' };
}

let P = vacia();
let cargada = false;
const oyentes = [];
const avisos = [];          // lo que pasó y hay que celebrar (lo recoge juego/aviso.js)

function cargar() {
  if (cargada) return;
  cargada = true;
  try {
    const crudo = window.localStorage.getItem(CLAVE);
    if (crudo) {
      const d = JSON.parse(crudo);
      if (d && typeof d === 'object') P = Object.assign(vacia(), d);
    }
  } catch (e) { /* sin almacenamiento: la partida vive en memoria */ }
}

function guardar() {
  try { window.localStorage.setItem(CLAVE, JSON.stringify(P)); } catch (e) { /* ídem */ }
  oyentes.forEach(fn => { try { fn(P); } catch (e) { /* un oyente roto no tumba el juego */ } });
}

/** La partida (solo lectura: se cambia con las funciones de abajo). */
export function partida() { cargar(); return P; }

export function suscribir(fn) { oyentes.push(fn); }

/** Lo que hay que celebrar desde la última vez (y lo vacía). */
export function porCelebrar() { return avisos.splice(0); }
function celebrar(tipo, datos) { avisos.push(Object.assign({ tipo }, datos)); }

function ganar(cuanto, motivo) {
  if (!(cuanto > 0)) return;
  const antes = rango(P.xp).nombre;
  P.xp += cuanto;
  celebrar('xp', { cuanto, motivo });
  const ahora = rango(P.xp).nombre;
  if (ahora !== antes) celebrar('rango', { nombre: ahora });
}

/* ------------------------------------------------------------ desafíos */

/** El estado de un desafío: { ok, fallos, visto } (o uno vacío). */
export function desafio(id) {
  cargar();
  return P.desafios[id] || { ok: false, fallos: 0, visto: false };
}

/** Un intento. `ok` = acertó; `valor` = la XP al primer intento (la mitad después).
    Devuelve el estado nuevo y cuánta XP dio. */
export function intentar(id, ok, valor = XP.primera) {
  cargar();
  const d = Object.assign({ ok: false, fallos: 0, visto: false }, P.desafios[id]);
  let dio = 0;
  if (d.ok) return { estado: d, dio };
  if (ok) {
    d.ok = true;
    dio = d.fallos === 0 ? valor : Math.round(valor / 2);
    ganar(dio, 'desafío');
  } else d.fallos++;
  P.desafios[id] = d;
  guardar();
  return { estado: d, dio };
}

/** «Ver la respuesta»: lo da por resuelto, sin XP. */
export function rendirse(id) {
  cargar();
  const d = Object.assign({ ok: false, fallos: 0, visto: false }, P.desafios[id]);
  if (!d.ok) { d.ok = true; d.visto = true; }
  P.desafios[id] = d;
  guardar();
  return d;
}

/* ------------------------------------------------------------ niveles */

export function visitar(id) {
  cargar();
  P.ultimo = id;
  if (!P.visitados[id]) P.visitados[id] = true;
  guardar();
}

/** Estrellas de un nivel dados los ids de sus desafíos: 0 si falta alguno. */
export function estrellas(ids) {
  cargar();
  if (!ids.length) return 0;
  const ds = ids.map(desafio);
  if (!ds.every(d => d.ok)) return 0;
  if (ds.some(d => d.visto)) return 1;
  const errores = ds.reduce((s, d) => s + d.fallos, 0);
  return errores === 0 ? 3 : errores <= 2 ? 2 : 1;
}

export function resueltos(ids) { cargar(); return ids.filter(id => desafio(id).ok).length; }

/** Llamar después de cada desafío: si el nivel quedó completo por primera vez, lo celebra. */
export function revisarNivel(nivelId, ids, titulo) {
  cargar();
  const e = estrellas(ids);
  if (!e) return 0;
  const antes = P.niveles[nivelId] || 0;
  if (e > antes) {
    P.niveles[nivelId] = e;
    if (!antes) { ganar(XP.nivel, 'nivel'); celebrar('nivel', { id: nivelId, titulo, estrellas: e }); }
    guardar();
  }
  return e;
}

/* ------------------------------------------------------------ jefes */

export function jefe(id) {
  cargar();
  return P.jefes[id] || { vencido: false };
}

export function vencer(jefeId, titulo) {
  cargar();
  const j = Object.assign({ vencido: false }, P.jefes[jefeId]);
  if (j.vencido) return false;
  j.vencido = true;
  P.jefes[jefeId] = j;
  ganar(XP.jefe, 'jefe');
  celebrar('jefe', { id: jefeId, titulo });
  guardar();
  return true;
}

/* ------------------------------------------------------------ relámpago */

export function relampago(id, ok) {
  cargar();
  if (P.relampago[id] === true) return 0;
  P.relampago[id] = !!ok;
  let dio = 0;
  if (ok) { dio = XP.relampago; ganar(dio, 'relámpago'); }
  guardar();
  return dio;
}

/* ------------------------------------------------------------ arcade */

/** Lo que se lleva en un minijuego: { mejor, medallas, partidas }. */
export function minijuego(id) {
  cargar();
  return Object.assign({ mejor: null, medallas: 0, partidas: 0 }, (P.minijuegos || {})[id]);
}

/**
 * Una partida terminada: `puntaje`, si gana el mayor o el menor, y cuántas
 * medallas da (0–3). Guarda el récord y paga las medallas nuevas.
 * Devuelve { record, nuevas, dio }.
 */
export function registrarPartida(id, puntaje, mejorEs, medallas, nombre) {
  cargar();
  if (!P.minijuegos) P.minijuegos = {};
  const m = minijuego(id);
  const record = m.mejor === null || (mejorEs === 'menor' ? puntaje < m.mejor : puntaje > m.mejor);
  if (record) m.mejor = puntaje;
  m.partidas++;
  let dio = 0;
  const nuevas = Math.max(0, medallas - m.medallas);
  for (let k = m.medallas; k < medallas; k++) dio += XP.medallas[k];
  if (nuevas) {
    m.medallas = medallas;
    ganar(dio, 'medalla');
    celebrar('medalla', { nombre, medallas });
  }
  P.minijuegos[id] = m;
  guardar();
  return { record, nuevas, dio };
}

/* ------------------------------------------------------------ logros */

export function logro(id, titulo) {
  cargar();
  if (P.logros[id]) return false;
  P.logros[id] = Date.now();
  celebrar('logro', { id, titulo });
  guardar();
  return true;
}

/* ------------------------------------------------------------ rango */

export function rango(xp) {
  let i = 0;
  for (let k = 0; k < RANGOS.length; k++) if (xp >= RANGOS[k][0]) i = k;
  const sig = RANGOS[i + 1];
  return {
    nombre: RANGOS[i][1], desde: RANGOS[i][0], hasta: sig ? sig[0] : null,
    siguiente: sig ? sig[1] : null, indice: i
  };
}

/** Empezar de cero (lo pide el botón de la pantalla de logros, con confirmación). */
export function reiniciar() {
  P = vacia();
  try { window.localStorage.removeItem(CLAVE); } catch (e) { /* nada */ }
  guardar();
}
