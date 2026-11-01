/* ============================================================
   content/niveles/n3.js — Estado 3 · Saltar  (Alegría §7–§8)
   ============================================================ */

const r = String.raw;

export default {
  id: 'n3',
  num: 3,
  titulo: 'Saltar',
  corto: 'Construcción por saltos',
  bajada: r`Esperar una exponencial y saltar según una cadena discreta: el par $(v_i,r_{ij})$, y cómo se modela con relojes que compiten.`,
  vineta: 'saltos',
  apunte: '§7–§8',
  rincon: '§5.5 (cadena asociada)',
  control: true,
  bloques: [
    { t: 'h', txt: 'Construcción por saltos' },
    {
      t: 'p', fuente: 'Alegría §7',
      md: r`La descripción anterior entrega una receta para **simular** la cadena.`
    },
    {
      t: 'res', id: 'def-saltos', kind: 'def', rot: 'Construcción · §7', nombre: r`El par $(v_i,r_{ij})$`, hot: true, control: true,
      def: r`Estando en $i$ se espera un tiempo $T_i\sim\exp(v_i)$ y luego se salta a un estado $j\ne i$ elegido con probabilidad $r_{ij}$, donde
$$r_{ij}\ge0,\qquad r_{ii}=0,\qquad \sum_{j\ne i}r_{ij}=1.$$
La matriz $(r_{ij})$ define la **cadena de saltos**, que es una cadena a tiempo discreto y registra únicamente la sucesión de estados visitados, sin el tiempo que el proceso pasa en cada uno. El destino es **independiente** del tiempo que se esperó, de modo que la cadena queda descrita por el par $(v_i,r_{ij})$.`,
      rincon: [r`Rincón (§5.5) la llama **cadena a tiempo discreto asociada**: la continua observada en los instantes de salto. Al revés, a partir de una cadena discreta con $r_{ii}=0$ se arma una continua poniendo esperas exponenciales independientes entre salto y salto.`],
      notas: [{ titulo: 'Ojo', md: r`$r_{ii}=0$ **siempre**: un salto lleva a otro estado. Algo que «pasa» pero no cambia el estado (una llamada que se pierde, un cliente que se va porque el local está lleno) **no es un salto** y no entra en $v_i$.` }]
    },
    { t: 'h', txt: 'Relojes que compiten' },
    {
      t: 'p', fuente: 'Nota de estudio',
      md: r`El apunte da el par $(v_i,r_{ij})$; los problemas, en cambio, dan **cosas que pasan** a ciertas tasas: llegan clientes, termina una atención, se avería una máquina. El puente es este resultado.`
    },
    {
      t: 'res', id: 'extra-relojes', kind: 'extra', rot: 'Extra · relojes', nombre: 'El mínimo de exponenciales independientes', hot: true, control: true,
      fuente: 'resultado clásico de exponenciales',
      hip: r`$E_1,\dots,E_m$ independientes, $E_j\sim\exp(q_j)$, y $v=q_1+\dots+q_m$.`,
      tes: r`$\min_jE_j\sim\exp(v)$; el reloj que suena primero es el $j$ con probabilidad $q_j/v$; y **cuál** suena primero es independiente de **cuándo** suena.`,
      sim: r`$\min_jE_j\sim\exp\big(\textstyle\sum_jq_j\big),\qquad P(\text{gana }j)=\dfrac{q_j}{\sum_kq_k}$`,
      idea: r`Cada cosa que puede pasar en el estado $i$ es un reloj exponencial; la primera que suena decide el salto. Entonces $v_i$ es la **suma** de las tasas, y $r_{ij}$ es la tasa de lo que lleva a $j$ dividida por $v_i$.`,
      origen: 'nuestra',
      demo: [
        { md: r`$P(\min_jE_j>t)=P(E_1>t,\dots,E_m>t)=\prod_je^{-q_jt}=e^{-vt}$.`, por: 'independencia' },
        { md: r`$P(E_j\ \text{es el mínimo y}\ E_j>t)=\displaystyle\int_t^\infty q_je^{-q_js}\prod_{k\ne j}e^{-q_ks}\,ds=\int_t^\infty q_je^{-vs}\,ds=\frac{q_j}{v}\,e^{-vt}$.`, por: 'condicionar en $E_j=s$' },
        { md: r`Con $t=0$: $P(\text{gana }j)=q_j/v$. Y el resultado de arriba es $P(\text{gana }j)\,P(\min>t)$: los dos eventos son independientes.`, por: 'se factoriza' }
      ]
    },
    {
      t: 'fig', fig: 'relojes', id: 'fig-relojes', corto: 'Relojes',
      titulo: r`Tres relojes, una carrera: el mínimo es $\exp(v)$ y gana $j$ con probabilidad $q_j/v$`,
      uso: r`Ajusta las tres tasas y dale a **Una carrera** o a **100 carreras**. Las barras comparan lo que salió con $q_j/v$.`,
      md: r`Cada barra horizontal es un reloj que corre hasta que suena; el primero en sonar (en verde) decide el salto. Arriba, las tres tasas son las salidas del estado; abajo, la tabla de ganadores tiende a $r_{ij}=q_{ij}/v_i$ y el tiempo medio del ganador a $1/v_i$. Es exactamente la receta del Ej 1 de la ayudantía: **cada cosa que puede pasar, su reloj**.`
    },
    {
      t: 'receta', titulo: 'Receta para modelar un escenario', id: 'receta-modelar',
      pasos: [
        r`**Define $X_t$** con palabras («número de líneas ocupadas en el instante $t$») y su **espacio de estados** $S$. Mira los topes: si se pierde lo que llega con el sistema lleno, $S$ es finito.`,
        r`**Para cada estado $i$, haz la lista** de lo que puede pasar y su tasa: cada cosa, su reloj. Lo que no cambia el estado no es un salto.`,
        r`**$v_i$ = suma de las tasas** de la lista. Si hay $k$ relojes iguales de tasa $\mu$ (dos llamadas en curso, dos máquinas funcionando), suman $k\mu$. Si hay un solo servidor, uno solo trabaja: $\mu$.`,
        r`**$r_{ij}$ = (tasa de lo que lleva a $j$) / $v_i$.** Cada fila de $r$ suma uno y $r_{ii}=0$.`,
        r`**El generador:** $q_{ij}=v_ir_{ij}$ fuera de la diagonal y $q_{ii}=-v_i$. Comprueba que **cada fila suma cero**: es lo que piden siempre.`
      ]
    },
    { t: 'h', txt: 'Ejemplo: el proceso de Poisson' },
    {
      t: 'p', fuente: 'Alegría §8',
      md: r`Un proceso de Poisson de parámetro $\lambda$ es la cadena con $S=\{0,1,2,\dots\}$ que permanece en cada estado un tiempo $T_i\sim\exp(\lambda)$ y siempre salta al siguiente, es decir
$$v_i=\lambda,\qquad r_{i,i+1}=1.$$
Las permanencias son los tiempos de interarribo y la cadena de saltos es **determinística**, puesto que el destino nunca es incierto.`
    },
    {
      t: 'nota', tono: 'rincon', titulo: 'Rincón · tres ejemplos',
      md: r`Rincón abre el capítulo con tres cadenas (Ej. 5.1–5.3): el **proceso de Poisson**; la **cadena de primera ocurrencia**, $\{0,1\}$ con $v_0=\lambda$ y $1$ absorbente (espera un evento y se queda); y la **cadena de dos estados**, que alterna $\exp(\lambda)$ en $0$ y $\exp(\mu)$ en $1$, la del [[nivel:n7|estado 7]].`
    },
    { t: 'h', txt: 'Tu música de fondo es una cadena así' },
    { t: 'musica' },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'reto', id: 'n3-d1', tipo: 'numero',
      md: r`En una cola con un servidor, cuando hay **un** cliente pueden pasar dos cosas: llega otro (tasa $2$) o termina la atención (tasa $5$). ¿Cuánto vale $v_1$?`,
      respuesta: 7,
      porque: r`Dos relojes: $v_1=2+5=7$. La permanencia en $1$ es el mínimo de los dos.`
    },
    {
      t: 'reto', id: 'n3-d2', tipo: 'numero',
      md: r`En esa misma cola, ¿cuánto vale $r_{10}$?`,
      respuesta: 5 / 7,
      trampas: [{ valor: 2 / 7, md: r`Ese es $r_{12}$: una llegada lleva a $2$. A $0$ se va cuando termina la atención.` }],
      porque: r`$r_{10}=\dfrac{\text{tasa de lo que lleva a }0}{v_1}=\dfrac57$.`
    },
    {
      t: 'reto', id: 'n3-d3', tipo: 'opcion',
      md: r`Dos máquinas funcionan y cada una se avería, independiente de la otra, a tasa $1$ por día. El tiempo hasta la **primera** avería es…`,
      opciones: [
        { md: r`$\exp(2)$` },
        { md: r`$\exp(1)$`, no: r`Esa es una sola máquina. Con dos, hay dos relojes: el mínimo tiene la suma de las tasas.` },
        { md: r`$\exp(1/2)$`, no: r`Al revés: con más relojes se espera **menos**, la tasa sube.` },
        { md: r`la suma de dos $\exp(1)$`, no: r`La suma (una Gamma) sería esperar a que se averíen **las dos**.` }
      ],
      correcta: 0,
      porque: r`El mínimo de $\exp(1)$ y $\exp(1)$ independientes es $\exp(2)$. Es el $v_2=2$ del Ej 1(c) de la ayudantía.`
    },
    {
      t: 'reto', id: 'n3-d4', tipo: 'vf',
      md: r`En la construcción por saltos, el destino del salto depende de cuánto se esperó.`,
      correcta: false,
      porque: r`El destino es independiente del tiempo de espera: es el tercer punto del resultado de los relojes. Por eso la probabilidad de un camino se calcula multiplicando $r$'s y su tiempo esperado sumando $1/v$'s.`
    },
    {
      t: 'reto', id: 'n3-d5', tipo: 'numero',
      md: r`Si $r_{01}=0{,}4$ y $r_{12}=0{,}25$, ¿cuál es la probabilidad de que, partiendo de $0$, los dos primeros saltos sean $0\to1\to2$?`,
      respuesta: 0.1,
      porque: r`La cadena de saltos es una cadena discreta: $P(0\to1\to2)=r_{01}\,r_{12}=0{,}4\cdot0{,}25=0{,}1$.`
    }
  ]
};
