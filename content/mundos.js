/* ============================================================
   content/mundos.js — los mundos del juego

   El sitio nació para el Control 3 (cadenas de Markov a tiempo continuo,
   el apunte de Alegría) y sigue hacia la I3 —el jueves 12 de noviembre—
   con dos mundos más, contados desde las finanzas y lo quant:

     · HISTORIA PREVIA · El mercado: el proceso de Poisson (Rincón, cap. 4,
       y el apunte «El proceso de Poisson»). Los eventos llegan: órdenes,
       bloques, siniestros, impagos.
     · MUNDO 2 · La mesa de riesgo: las cadenas de Markov a tiempo continuo
       de Rincón, cap. 5. Los eventos mueven estados: calificaciones que
       caen, ciclos que cambian, inventarios y colas que suben y bajan,
       corridas que se contagian.

   Cada nivel, jefe, caja del formulario, máquina del arcade y nodo del
   mapa dice a qué mundo pertenece (`mundo`); lo que no lo dice es del
   primero. El mundo cambia el acento de la página (cian, verde de
   pizarra, naranja de terminal), el nombre de los niveles («Estado»,
   «Tick», «Salto»), el dibujo del mapa y la música (ver
   sonido/ambiente.js: en el mercado las campanas son un Poisson no
   homogéneo; en la mesa de riesgo la música tiene un RÉGIMEN, calma o
   volátil, que cambia como una cadena de dos estados).
   ============================================================ */

const r = String.raw;

export const MUNDOS = [
  {
    id: 'cadena', num: 1, etiqueta: 'Mundo 1', nombre: 'La cadena', unidad: 'Estado', unidadCorta: 'E',
    tema: 'Cadenas de Markov a tiempo continuo', prueba: 'Control 3', chip: 'C3',
    fecha: null, aristas: 'flecha', zona: 'calma', color: '#4FD3EE', colorDia: '#0A6A80',
    relampagoRuta: '#/relampago', logroRelampago: 'relampago', siPiden: 'si-piden',
    bajada: r`El mapa es el diagrama de una cadena de Markov: cada nivel es un **estado**, cada ejercicio un **jefe**, y la ficha que brilla eres tú. Salta al que late, o a cualquiera.`,
    resumen: 'Cadenas de Markov a tiempo continuo: el apunte §1–§18, la central telefónica y la Ayudantía 10.'
  },
  {
    id: 'mercado', num: 2, etiqueta: 'Historia previa', nombre: 'El mercado', unidad: 'Tick', unidadCorta: 'T',
    tema: 'El proceso de Poisson (cap. 4)', prueba: 'I3', chip: 'P',
    fecha: '2026-11-12', fechaTxt: 'jueves 12 de noviembre', fechaCorta: 'jue 12 nov',
    aristas: 'escalon', zona: 'mercado', color: '#52E08C', colorDia: '#0B6B3A',
    relampagoRuta: '#/relampago/mercado', logroRelampago: 'relampago-mercado', siPiden: 'si-piden-mercado',
    sigue: 'riesgo',
    bajada: r`**Historia previa de la I3.** Antes de que algo cambie de estado, los eventos tienen que llegar. El mapa es la cinta de una bolsa: cada nivel es un **tick** —un evento del proceso—, cada jefe un caso real (Bitcoin, Knight Capital, un bono catastrófico de Chile, CreditRisk+, el modelo PIN). Rincón, cap. 4, de punta a punta; la historia sigue en **la mesa de riesgo**.`,
    resumen: 'Historia previa: el proceso de Poisson (Rincón, cap. 4) contado desde las finanzas: órdenes, bloques, siniestros, impagos.'
  },
  {
    id: 'riesgo', num: 3, etiqueta: 'Mundo 2', nombre: 'La mesa de riesgo', unidad: 'Salto', unidadCorta: 'S',
    tema: 'Cadenas de Markov a tiempo continuo (cap. 5)', prueba: 'I3', chip: 'I3',
    fecha: '2026-11-12', fechaTxt: 'jueves 12 de noviembre', fechaCorta: 'jue 12 nov',
    aristas: 'flecha', zona: 'riesgo', color: '#FF9A3C', colorDia: '#A0450B',
    relampagoRuta: '#/relampago/riesgo', logroRelampago: 'relampago-riesgo', siPiden: 'si-piden-riesgo',
    previa: 'mercado',
    bajada: r`**La I3.** Ahora los eventos de la historia previa **mueven estados**: calificaciones que caen a «basura», ciclos que entran en recesión, inventarios y colas que suben y bajan, corridas que se contagian. Cada nivel es un **salto** de la cadena; cada jefe, un caso real (la recesión, el ángel caído, la corrida de SVB, el creador de mercado). Rincón, cap. 5, de punta a punta.`,
    resumen: 'La I3: las cadenas de Markov a tiempo continuo de Rincón, cap. 5, en la mesa de riesgo de un banco: calificaciones, ciclos, inventarios, colas, corridas.'
  }
];

export function mundo(id) { return MUNDOS.find(m => m.id === id) || MUNDOS[0]; }
export function esMundo(id) { return MUNDOS.some(m => m.id === id); }

/** Días que faltan para la prueba de un mundo (con `hoy` para las pruebas). */
export function diasPara(m, hoy = new Date()) {
  if (!m.fecha) return null;
  const [a, me, d] = m.fecha.split('-').map(Number);
  const meta = Date.UTC(a, me - 1, d);
  const ahora = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  return Math.round((meta - ahora) / 86400000);
}
