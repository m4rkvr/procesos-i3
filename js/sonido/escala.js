/* ============================================================
   sonido/escala.js — la única escala de la página: Re pentatónica mayor

   Todo lo que suena con altura —la música de fondo y cada efecto— sale
   de aquí: Re, Mi, Fa♯, La, Si. Nada desafina contra nada.

   ¿Por qué la pentatónica? Porque NO TIENE SEMITONOS, y eso la hace la
   escala de una cadena de Markov: cualquier nota puede seguir a
   cualquier otra y suena bien, así que la melodía puede elegir su próxima
   nota mirando SOLO la actual, sin recordar de dónde venía. Sin memoria.
   La música de fondo (ambiente.js) es literalmente una cadena a tiempo
   continuo sobre acordes de esta escala; las campanas, un proceso de
   Poisson; y su altura, un paseo de nacimiento y muerte por la escala.

   `grado(i)`: el grado i de la escala (0 = Re4, 5 = Re5, 10 = Re6…;
   admite negativos). Cinco grados por octava.
   (pruebas/probar_modelos.mjs comprueba que todo cae en la escala.)
   ============================================================ */

export const RE = 293.66;                         // Re4: el grado 0
export const MODO = [0, 2, 4, 7, 9];              // Re Mi Fa♯ La Si
export const POR_OCTAVA = MODO.length;

/** Semitonos sobre Re del grado `i` (sube de octava al pasarse; admite negativos). */
export function semitonos(i) {
  const n = MODO.length;
  return MODO[((i % n) + n) % n] + 12 * Math.floor(i / n);
}

/** Frecuencia del grado `i` sobre `base` (Re4 si no se dice). */
export function grado(i, base = RE) {
  return base * Math.pow(2, semitonos(i) / 12);
}

/** El motivo al revés (lo que se abre, se cierra por el mismo camino). */
export function reves(motivo) { return motivo.slice().reverse(); }

/** ¿Cae la frecuencia `f` en la escala? (a menos de 2 centésimas de semitono) */
export function enModo(f, base = RE) {
  if (!(f > 0)) return false;
  const s = 12 * Math.log2(f / base);
  const r = Math.round(s);
  return Math.abs(s - r) < 0.02 && MODO.indexOf(((r % 12) + 12) % 12) !== -1;
}
