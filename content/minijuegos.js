/* ============================================================
   content/minijuegos.js — el arcade: cinco máquinas, cinco destrezas

   Cada minijuego entrena UNA cosa del Control 3, y lo dice:
     · filas      lluvia de filas: q_ii = −v_i y «cada fila suma cero»;
     · relojes    apuestas en la carrera: P(gana j) = q_j/v, P(mín ≤ t);
     · memorama   escenario ↔ generador: modelar sin equivocarse de tasa;
     · mecha      la mecha sin memoria: el riesgo no cambia con el tiempo;
     · cronometro sesenta segundos de cuentas rápidas del control.

   `medallas` son los umbrales de bronce, plata y oro; `mejor` dice si
   gana el puntaje más alto o el más bajo (en el memorama, menos jugadas).

   Las tres últimas son del mundo 2 (`mundo: 'mercado'`), el proceso de
   Poisson:
     · es-poisson  ¿cuál de tres cintas es Poisson? (CV de las esperas = 1);
     · sobre-bajo  apuestas a «más de k» eventos en una ventana: P(N_t ≤ k);
     · pizarra     sesenta segundos de cuentas de la I3.
   ============================================================ */

const r = String.raw;

export const MINIJUEGOS = [
  {
    id: 'filas', nombre: 'Lluvia de filas', icono: 'filas',
    entrena: r`$q_{ii}=-v_i$ y que cada fila de $Q$ suma cero; después, leer $v$ y $r$ de una fila.`,
    resumen: 'Caen filas de generadores con un hueco. Escribe lo que falta antes de que toquen el suelo.',
    niveles: ['n4'], unidad: 'puntos', mejor: 'mayor', medallas: [100, 300, 600]
  },
  {
    id: 'relojes', nombre: 'Carrera de relojes', icono: 'relojes',
    entrena: r`El mínimo de exponenciales: gana $j$ con probabilidad $q_j/v$ y $P(\min\le t)=1-e^{-vt}$.`,
    resumen: 'La casa paga cuotas por cada reloj. Apuesta solo cuando la cuota vale más que el riesgo.',
    niveles: ['n3'], unidad: 'buenas decisiones', mejor: 'mayor', medallas: [6, 8, 10]
  },
  {
    id: 'memorama', nombre: 'Memorama de cadenas', icono: 'memorama',
    entrena: r`Modelar: cada escenario con su generador. Ojo con un barbero contra dos, una línea contra dos.`,
    resumen: 'Doce cartas boca abajo: seis escenarios y sus seis generadores. Encuentra las parejas.',
    niveles: ['n3', 'n4'], unidad: 'jugadas', mejor: 'menor', medallas: [99, 12, 9]
  },
  {
    id: 'mecha', nombre: 'La mecha sin memoria', icono: 'mecha',
    entrena: r`La falta de memoria: el riesgo de que explote en el próximo segundo es siempre $1-e^{-\lambda}$.`,
    resumen: 'Cada segundo encendida suma 10 puntos; si explota, pierdes los de la ronda. ¿Cuándo te plantas?',
    niveles: ['n2'], unidad: 'puntos', mejor: 'mayor', medallas: [20, 35, 50]
  },
  {
    id: 'cronometro', nombre: 'Cronómetro', icono: 'cronometro',
    entrena: 'Las cuentas que el control pide en segundos: tasas y medias, colas, filas, caminos, h pequeño, π.',
    resumen: 'Sesenta segundos. Responde todas las que puedas; acertar seguido multiplica.',
    niveles: ['n2', 'n3', 'n4', 'n7'], unidad: 'aciertos', mejor: 'mayor', medallas: [5, 9, 14]
  },
  {
    id: 'es-poisson', mundo: 'mercado', nombre: '¿Es Poisson?', icono: 'espoisson',
    entrena: r`Reconocer la aleatoriedad completa: esperas exponenciales (CV $=1$) contra un algoritmo a ritmo fijo y un mercado en ráfagas.`,
    resumen: 'Tres cintas de una hora de mercado. Una es Poisson; las otras, un algoritmo y un mercado nervioso. ¿Cuál es cuál?',
    niveles: ['p0', 'p9'], unidad: 'aciertos', mejor: 'mayor', medallas: [6, 8, 10]
  },
  {
    id: 'sobre-bajo', mundo: 'mercado', nombre: 'Más o menos', icono: 'sobrebajo',
    entrena: r`$P(N_t\le k)=\sum_{j\le k}e^{-\lambda t}(\lambda t)^j/j!$ y decidir por valor esperado.`,
    resumen: 'La casa paga cuotas por «más de k» o «k o menos» eventos en una ventana. Apuesta solo cuando la cuota vale la pena.',
    niveles: ['p1'], unidad: 'buenas decisiones', mejor: 'mayor', medallas: [6, 8, 10]
  },
  {
    id: 'pizarra', mundo: 'mercado', nombre: 'La pizarra', icono: 'pizarra',
    entrena: r`Las cuentas de la I3 en segundos: $\lambda t$, $e^{-\lambda t}$, superposición, adelgazamiento, $kt/(n+1)$, compuesto y mixto.`,
    resumen: 'Sesenta segundos en la pizarra de la mesa de dinero. Responde todas las que puedas; acertar seguido multiplica.',
    niveles: ['p1', 'p3', 'p4', 'p7', 'p8'], unidad: 'aciertos', mejor: 'mayor', medallas: [5, 9, 14]
  }
];
MINIJUEGOS.push({
  id: 'comite', mundo: 'riesgo', nombre: 'El comité de riesgo', icono: 'comite',
  entrena: r`Las cuentas de la I3 (cap. 5) en segundos: tasas y estancias, $p_{ij}=g_{ij}/\lambda_i$, $\pi$ de dos estados, $g_{ij}h$, M/M/1, Yule, muerte pura, primer salto.`,
  resumen: 'Sesenta segundos frente al comité de riesgo del banco. Responde todas las que puedas; acertar seguido multiplica.',
  niveles: ['r2', 'r3', 'r4', 'r5', 'r7'], unidad: 'aciertos', mejor: 'mayor', medallas: [5, 9, 14]
});
MINIJUEGOS.forEach(m => { if (!m.mundo) m.mundo = 'cadena'; });

export function minijuego(id) { return MINIJUEGOS.find(m => m.id === id) || null; }

/** Cuántas medallas da un puntaje (0 a 3). */
export function medallasDe(m, puntaje) {
  if (puntaje == null || !isFinite(puntaje)) return 0;
  return m.medallas.filter(u => (m.mejor === 'menor' ? puntaje <= u : puntaje >= u)).length;
}

/* ------------------------------------------------------------ las parejas del memorama */

/** Escenario ↔ generador. Hay parejas «gemelas» a propósito (un barbero o dos). */
export const PAREJAS = [
  { id: 'central', escenario: 'Central telefónica: 2 líneas, llamadas λ = 3, conversaciones μ = 2. X = líneas ocupadas.',
    Q: [[-3, 3, 0], [2, -5, 3], [0, 4, -4]] },
  { id: 'barberia', escenario: 'Barbería con UN barbero, máximo 2 clientes, llegadas 3, atención 4. X = clientes.',
    Q: [[-3, 3, 0], [4, -7, 3], [0, 4, -4]] },
  { id: 'barberia2', escenario: 'Barbería con DOS barberos, máximo 2 clientes, llegadas 3, atención 4. X = clientes.',
    Q: [[-3, 3, 0], [4, -7, 3], [0, 8, -8]] },
  { id: 'fabrica', escenario: 'Fábrica: 2 máquinas (avería 1), UN técnico (repara a tasa 2). X = funcionando.',
    Q: [[-2, 2, 0], [1, -3, 2], [0, 2, -2]] },
  { id: 'fabrica2', escenario: 'Fábrica: 2 máquinas (avería 1), DOS técnicos (cada uno a tasa 2). X = funcionando.',
    Q: [[-4, 4, 0], [1, -3, 2], [0, 2, -2]] },
  { id: 'jesse', escenario: 'Jesse: come ½ h, juega 1 h, duerme 3 h; de C y J va a los otros dos al 50 %, de D siempre a J.',
    Q: [[-2, 1, 1], [0.5, -1, 0.5], [0, 1 / 3, -1 / 3]], nombres: ['C', 'J', 'D'] },
  { id: 'dos', escenario: 'Canal: de libre a ocupado con tasa 3, de ocupado a libre con tasa 1.',
    Q: [[-3, 3], [1, -1]] },
  { id: 'primera', escenario: 'Primera ocurrencia: espera un exp(2) en 0 y se queda en 1 para siempre.',
    Q: [[-2, 2], [0, 0]] },
  { id: 'absorbente', escenario: 'Desde 1: tasa 2, mitad a 2 y mitad a 3. Desde 2: tasa 3, ⅔ a 1. El 3 no se deja.',
    Q: [[-2, 1, 1], [2, -3, 1], [0, 0, 0]], nombres: ['1', '2', '3'] }
];
