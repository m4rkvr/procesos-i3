/* ============================================================
   content/niveles/n0.js — Estado 0 · Tiempo continuo  (Alegría §1–§2)

   Lo que dice el apunte va en bloques 'p' y 'res' (crema). Lo nuestro
   —intuición, Rincón, figuras, desafíos— en 'nota', 'fig' y 'reto'.
   ============================================================ */

const r = String.raw;

export default {
  id: 'n0',
  num: 0,
  titulo: 'Tiempo continuo',
  corto: 'Tiempo continuo',
  bajada: r`Qué cambia cuando el estado puede saltar en cualquier instante, y la propiedad de Markov que lo gobierna.`,
  vineta: 'escalera',
  apunte: '§1–§2',
  rincon: 'Cap. 5, intro',
  control: true,
  bloques: [
    { t: 'h', txt: 'Procesos de Markov a tiempo continuo' },
    {
      t: 'p', fuente: 'Alegría §1',
      md: r`En una cadena a tiempo discreto el estado cambia en los instantes $0,1,2,\dots$, mientras que aquí puede cambiar en **cualquier instante** $t\ge0$. El espacio de estados $S$ sigue siendo numerable, de modo que las trayectorias son funciones **escalonadas**, constantes entre dos saltos consecutivos.`
    },
    {
      t: 'p', fuente: 'Alegría §1',
      md: r`Con esa forma se describen los procesos que avanzan en tiempo continuo pero toman valores discretos, como el número de clientes en una fila o el tamaño de una población. El proceso de Poisson es el caso particular en que el estado solo sube una unidad y siempre a la misma velocidad, y lo que se gana aquí es permitir que el estado también **baje**, que haya **varios destinos** posibles y que la **velocidad** del cambio dependa del estado ocupado.`
    },
    {
      t: 'reto', id: 'n0-predice', tipo: 'opcion', valor: 5,
      md: r`**Predice antes de mirar.** Abajo vas a ver al bebé Jesse de la ayudantía: come (en promedio media hora), juega (una hora) o duerme (tres horas). A la larga, ¿en qué actividad crees que pasa más tiempo?`,
      opciones: ['Comiendo', 'Jugando', 'Durmiendo', 'Lo mismo en las tres'],
      correcta: 2,
      porque: r`Durmiendo: a la larga, un $64\,\%$ del tiempo ($\pi_D=9/14$). No solo porque cada siesta es larga: además, al terminar de comer o de jugar, la mitad de las veces se va a dormir. Lo calcularás tú en el [[jefe:j-jesse|jefe de Jesse]] con $\pi Q=0$ (estado 7). Mientras, en la figura: elige «Jesse», dale a **Reproducir** y mira las barras de ocupación.`
    },
    {
      t: 'fig', fig: 'trayectoria', id: 'fig-trayectoria', corto: 'Una trayectoria',
      titulo: r`Una trayectoria: escalones de largo aleatorio`,
      uso: r`Elige una cadena y dale a **Reproducir**; **Otra trayectoria** sortea otra. Debajo, la ocupación: qué fracción del tiempo lleva en cada estado.`,
      md: r`Cada escalón es una **permanencia**: la cadena se queda en un estado un tiempo aleatorio y después **salta**. El punto rosa marca cada salto; la franja de abajo es la **cadena de saltos**, la lista de estados visitados sin los tiempos. Compara «Poisson» (solo sube de a uno) con «Central» o «Jesse», que suben, bajan y eligen destino. Con la trayectoria larga, las barras de ocupación se acercan a una distribución fija: eso es el equilibrio del [[nivel:n7|estado 7]].`
    },
    { t: 'h', txt: 'La definición' },
    {
      t: 'res', id: 'def-cmtc', kind: 'def', rot: 'Def. · §2', nombre: 'Cadena de Markov a tiempo continuo', control: true,
      def: r`Un proceso $\{X_t:t\ge0\}$ con valores en $S$ es una **cadena de Markov a tiempo continuo** si para todo $0\le s_1<\dots<s_k<s$, todo $t>0$ y todos los estados involucrados,
$$P(X_{s+t}=j\mid X_s=i,\,X_{s_1}=i_1,\dots,X_{s_k}=i_k)=P(X_{s+t}=j\mid X_s=i).$$
La cadena es **homogénea** si esa probabilidad no depende de $s$, y ese es el único caso que veremos.`,
      idea: r`Conocido el estado presente, el pasado no aporta información sobre el futuro.`,
      rincon: [
        r`Rincón (Def. 5.1) arma la cadena al revés: parte de un **proceso de saltos** —esperas aleatorias y saltos con probabilidades $p_{ij}$, $p_{ii}=0$— y pide la propiedad de Markov en una colección **finita** de tiempos pasados, como aquí: no se condiciona en todo el pasado continuo.`
      ]
    },
    {
      t: 'nota', tono: 'idea', titulo: 'Las dos preguntas',
      md: r`En tiempo discreto la cadena da un paso por unidad de tiempo y solo hay que decir **adónde** va. Aquí no hay «próximo paso»: la cadena también decide **cuándo** se mueve. Por eso todo el capítulo se organiza en dos preguntas:

- **¿Cuándo salta?** El tiempo que se queda en un estado: una exponencial ([[nivel:n2|estado 2]]).
- **¿Adónde salta?** Una cadena discreta de saltos, $r_{ij}$ ([[nivel:n3|estado 3]]).

Juntas dan el generador $Q$ ([[nivel:n4|estado 4]]), que es lo que el control pide escribir.`
    },
    {
      t: 'nota', tono: 'rincon', titulo: 'Rincón · la explosión',
      md: r`Si los tiempos de estancia fueran cada vez más cortos, podría haber **infinitos saltos en un intervalo acotado** (la cadena *explota* y deja de estar definida). Rincón lo excluye suponiendo que los instantes de salto $W_n$ cumplen $W_n\to\infty$ casi seguramente. Con $S$ finito eso nunca pasa: las tasas están acotadas. (Pp. 145–146.)`
    },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'reto', id: 'n0-d1', tipo: 'opcion',
      md: r`¿Cuál de estas cantidades **no** puede ser una cadena de Markov a tiempo continuo como las del curso?`,
      opciones: [
        { md: 'El número de clientes en una barbería', no: r`Sí puede: toma valores en $\{0,1,2,\dots\}$, un conjunto numerable. Es la del Ej 1(b) de la ayudantía.` },
        { md: 'La actividad de un bebé (comer, jugar, dormir)', no: r`Sí puede: tres estados. Es la del Ej 1(a).` },
        { md: 'La temperatura exacta de una sala', no: '' },
        { md: 'El número de máquinas funcionando', no: r`Sí puede: $\{0,1,2\}$. Es la del Ej 1(c).` }
      ],
      correcta: 2,
      porque: r`El espacio de estados tiene que ser **numerable** (las trayectorias son escalonadas). La temperatura toma un continuo de valores y cambia de a poco, no a saltos.`
    },
    {
      t: 'reto', id: 'n0-d2', tipo: 'opcion',
      md: r`La propiedad de Markov dice que…`,
      opciones: [
        { md: 'el futuro es independiente del pasado', no: r`Demasiado fuerte: el futuro sí depende del pasado, pero **solo a través del presente** $X_s$.` },
        { md: 'conocido el presente, el pasado no agrega información sobre el futuro' },
        { md: 'los incrementos en intervalos disjuntos son independientes', no: r`Eso es del proceso de Poisson. Una cadena general no lo cumple: el próximo salto depende del estado en que está.` },
        { md: 'el estado no cambia con el tiempo', no: 'Eso sería una cadena quieta.' }
      ],
      correcta: 1,
      porque: r`Es la definición: $P(X_{s+t}=j\mid X_s=i,\ \text{pasado})=P(X_{s+t}=j\mid X_s=i)$.`
    },
    {
      t: 'reto', id: 'n0-d3', tipo: 'vf',
      md: r`En el proceso de Poisson el estado puede bajar.`,
      correcta: false,
      porque: r`Solo sube, de a una unidad y siempre a la misma tasa $\lambda$. Lo que se gana con las cadenas a tiempo continuo es justamente permitir que baje.`
    },
    {
      t: 'reto', id: 'n0-d4', tipo: 'vf',
      md: r`Las trayectorias de una cadena a tiempo continuo son escalonadas: constantes entre dos saltos consecutivos.`,
      correcta: true,
      porque: r`Como $S$ es numerable, el estado no puede moverse de a poco: se queda y salta. Es lo que muestra la figura de arriba.`
    }
  ]
};
