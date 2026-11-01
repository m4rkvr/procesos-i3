/* ============================================================
   content/jefes.js — los jefes: los ejercicios, por fases

   Un jefe es un ejercicio entero. Su vida son sus FASES: cada una es un
   desafío (los de juego/desafio.js, con valor 20) y cada acierto le quita
   un trozo. Las fases `bonus` no cuentan para la vida: dan XP y van más
   allá de lo que pide el enunciado (casi siempre, πQ = 0 del estado 7).

   Después vienen, plegados, el DESARROLLO (paso a paso, con la
   justificación entre corchetes, como en los formularios), el COMPACTO
   (cómo se escribe en la prueba) y las TRAMPAS.

   El enunciado es el del profesor o el del ayudante, tal cual; todo lo
   demás es nuestro.

   Los jefes de la historia previa (el mercado: Poisson) viven en
   content/jefes-mercado.js y los de la I3 (la mesa de riesgo: cadenas,
   cap. 5) en content/jefes-riesgo.js; se agregan al final de JEFES. Cada jefe
   dice su `mundo` (sin mundo = la cadena) y si es `secreto`.
   ============================================================ */

import { JEFES_MERCADO } from './jefes-mercado.js';
import { JEFES_RIESGO } from './jefes-riesgo.js';

const r = String.raw;

export const JEFES = [
  /* -------------------------------------------------- la central telefónica */
  {
    id: 'j-central',
    nombre: 'La central telefónica',
    fuente: 'Alegría · ejercicio «para resolver en clase»',
    control: true,
    estrella: true,
    resumen: r`Dos líneas, llamadas de Poisson y conversaciones exponenciales: el ejercicio del apunte.`,
    enunciado: r`Una central telefónica tiene dos líneas. Las llamadas llegan según un proceso de Poisson de parámetro $\lambda$ y cada conversación dura un tiempo exponencial de parámetro $\mu$, todo independiente. Una llamada que encuentra ambas líneas ocupadas se pierde. Sea $X_t$ el número de líneas ocupadas en el instante $t$.

(a) Determine el espacio de estados y describa la cadena mediante el par $(v_i,r_{ij})$.

(b) Escriba el generador $Q$ y verifique que cada una de sus filas suma cero.`,
    estrategia: r`Es la [[nivel:n3#receta-modelar|receta de los relojes]]. En cada estado, lista lo que puede pasar: una llegada (tasa $\lambda$) y el fin de **cada** conversación en curso (tasa $\mu$ cada una). Cuidado con el estado lleno.`,
    fases: [
      {
        id: 'j-central/f1', tipo: 'opcion',
        md: r`¿Cuál es el espacio de estados $S$?`,
        opciones: [
          { md: r`$\{0,1,2\}$` },
          { md: r`$\{0,1,2,\dots\}$`, no: r`Una llamada que encuentra las dos líneas ocupadas **se pierde**: nunca hay más de 2 ocupadas.` },
          { md: r`$\{1,2\}$`, no: r`Puede no haber ninguna conversación: el $0$ es un estado.` },
          { md: r`$\{\text{libre},\text{ocupada}\}$`, no: r`Eso describe una línea; $X_t$ cuenta cuántas de las dos están ocupadas.` }
        ],
        correcta: 0,
        porque: r`$X_t\in\{0,1,2\}$: ninguna, una o las dos líneas ocupadas.`
      },
      {
        id: 'j-central/f2', tipo: 'opcion',
        md: r`Estado $0$: ¿cuál es el par $(v_0,r_{0\cdot})$?`,
        opciones: [
          { md: r`$v_0=\lambda$, $r_{01}=1$` },
          { md: r`$v_0=\lambda+\mu$, $r_{01}=\frac\lambda{\lambda+\mu}$`, no: r`Con las dos líneas libres no hay conversaciones que terminen: el único reloj es el de las llegadas.` },
          { md: r`$v_0=\mu$, $r_{01}=1$`, no: r`$\mu$ es la tasa de **terminar** una conversación; en $0$ no hay ninguna.` },
          { md: r`$v_0=0$: es absorbente`, no: r`Las llamadas siguen llegando: de $0$ se sale.` }
        ],
        correcta: 0,
        porque: r`Solo puede llegar una llamada (tasa $\lambda$), que ocupa una línea: $v_0=\lambda$, $r_{01}=1$.`
      },
      {
        id: 'j-central/f3', tipo: 'opcion',
        md: r`Estado $1$ (una línea ocupada): ¿cuánto vale $v_1$?`,
        opciones: [
          { md: r`$\lambda+\mu$` },
          { md: r`$\lambda$`, no: r`Además de las llegadas, la conversación en curso puede terminar: son **dos** relojes.` },
          { md: r`$\mu$`, no: r`Además de que termine la conversación, puede llegar otra llamada.` },
          { md: r`$2\mu$`, no: r`En $1$ hay **una** conversación, no dos.` }
        ],
        correcta: 0,
        porque: r`Dos relojes compiten: llega una llamada ($\lambda$) o termina la conversación ($\mu$). La permanencia es el mínimo: $\exp(\lambda+\mu)$.`
      },
      {
        id: 'j-central/f4', tipo: 'opcion',
        md: r`Desde el estado $1$, ¿con qué probabilidad el salto es a $2$?`,
        opciones: [
          { md: r`$\dfrac\lambda{\lambda+\mu}$` },
          { md: r`$\dfrac\mu{\lambda+\mu}$`, no: r`Ese es $r_{10}$: cuando termina la conversación se pasa a $0$.` },
          { md: r`$\dfrac12$`, no: r`Solo si $\lambda=\mu$. El ganador de la carrera es proporcional a su tasa.` },
          { md: r`$\lambda$`, no: r`Eso es una tasa ($q_{12}$), no una probabilidad: hay que dividir por $v_1$.` }
        ],
        correcta: 0,
        porque: r`$r_{12}=\dfrac{\text{tasa de llegar}}{v_1}=\dfrac\lambda{\lambda+\mu}$ y $r_{10}=\dfrac\mu{\lambda+\mu}$.`
      },
      {
        id: 'j-central/f5', tipo: 'opcion',
        md: r`Estado $2$ (las dos ocupadas): ¿cuánto vale $v_2$?`,
        opciones: [
          { md: r`$2\mu$` },
          { md: r`$\mu$`, no: r`Hay **dos** conversaciones en curso, cada una con su reloj $\exp(\mu)$: la primera que termina lo hace con tasa $2\mu$.` },
          { md: r`$\lambda+2\mu$`, no: r`Las llamadas que llegan con las dos líneas ocupadas **se pierden**: no cambian el estado, así que no son saltos.` },
          { md: r`$\lambda+\mu$`, no: r`Ni las llegadas cuentan (se pierden), ni hay una sola conversación.` }
        ],
        correcta: 0,
        porque: r`Lo único que cambia el estado es que termine una de las dos conversaciones: $\min$ de dos $\exp(\mu)$ independientes, $\exp(2\mu)$. Y siempre se va a $1$: $r_{21}=1$.`
      },
      {
        id: 'j-central/f6', tipo: 'matriz', nombres: ['0', '1', '2'],
        md: r`Para comprobar con números: con $\lambda=3$ y $\mu=2$, escribe el generador $Q$.`,
        respuesta: [[-3, 3, 0], [2, -5, 3], [0, 4, -4]],
        pista: r`$Q=\begin{pmatrix}-\lambda&\lambda&0\\\mu&-(\lambda+\mu)&\lambda\\0&2\mu&-2\mu\end{pmatrix}$, y reemplaza.`,
        porque: r`$q_{01}=\lambda=3$; $q_{10}=\mu=2$, $q_{12}=\lambda=3$, $q_{11}=-5$; $q_{21}=2\mu=4$, $q_{22}=-4$. Cada fila suma cero.`
      },
      {
        id: 'j-central/bonus', tipo: 'numero', bonus: true,
        md: r`**Bonus (estado 7).** Con $\lambda=3$, $\mu=2$: a la larga, ¿qué fracción del tiempo están **las dos** líneas ocupadas? (Resuelve $\pi Q=0$.)`,
        respuesta: 9 / 29,
        pista: r`Flujo entre vecinos: $\pi_0\lambda=\pi_1\mu$ y $\pi_1\lambda=\pi_2\,2\mu$. Con $\rho=\lambda/\mu$: $\pi\propto(1,\rho,\rho^2/2)$.`,
        porque: r`$\rho=3/2$, así que $\pi\propto(1,\tfrac32,\tfrac98)$, que suma $\tfrac{29}8$: $\pi_2=\tfrac{9/8}{29/8}=\tfrac9{29}\approx0{,}31$. Como las llamadas llegan según Poisson, esa es también la fracción de llamadas que **se pierden** (la fórmula de pérdida de Erlang).`
      }
    ],
    desarrollo: [
      { md: r`**Espacio de estados.** $X_t$ es el número de líneas ocupadas; una llamada que encuentra las dos ocupadas se pierde, así que $S=\{0,1,2\}$.`, por: 'el tope del sistema' },
      { md: r`**Estado 0.** Solo puede llegar una llamada, a tasa $\lambda$: $v_0=\lambda$, $r_{01}=1$.`, por: 'un reloj' },
      { md: r`**Estado 1.** Compiten la llegada de una llamada ($\exp(\lambda)$) y el fin de la conversación ($\exp(\mu)$), independientes. El mínimo es $\exp(\lambda+\mu)$ y gana cada uno con probabilidad proporcional a su tasa: $v_1=\lambda+\mu$, $r_{10}=\frac\mu{\lambda+\mu}$, $r_{12}=\frac\lambda{\lambda+\mu}$.`, por: 'mínimo de exponenciales' },
      { md: r`**Estado 2.** Las llamadas que llegan se pierden y no cambian el estado. Hay dos conversaciones, cada una termina a tasa $\mu$: la primera en terminar es $\exp(2\mu)$, y entonces queda una. $v_2=2\mu$, $r_{21}=1$.`, por: 'dos relojes iguales' },
      { md: r`**Generador.** $q_{ij}=v_ir_{ij}$ y $q_{ii}=-v_i$:
$$Q=\begin{pmatrix}-\lambda&\lambda&0\\\mu&-(\lambda+\mu)&\lambda\\0&2\mu&-2\mu\end{pmatrix}.$$`, por: '§12' },
      { md: r`**Filas.** $-\lambda+\lambda+0=0$; $\mu-(\lambda+\mu)+\lambda=0$; $0+2\mu-2\mu=0$.`, por: '§13' }
    ],
    compacto: r`$S=\{0,1,2\}$ ($X_t$ = líneas ocupadas; con ambas ocupadas la llamada se pierde).

- $i=0$: solo llegadas. $v_0=\lambda$, $r_{01}=1$.
- $i=1$: llegada $\exp(\lambda)$ vs. término $\exp(\mu)$ indep. ⇒ $T_1\sim\exp(\lambda+\mu)$; $v_1=\lambda+\mu$, $r_{10}=\frac{\mu}{\lambda+\mu}$, $r_{12}=\frac{\lambda}{\lambda+\mu}$.
- $i=2$: llegadas se pierden (no hay salto); dos términos $\exp(\mu)$ indep. ⇒ $T_2\sim\exp(2\mu)$; $v_2=2\mu$, $r_{21}=1$.

$$Q=\begin{pmatrix}-\lambda&\lambda&0\\\mu&-(\lambda+\mu)&\lambda\\0&2\mu&-2\mu\end{pmatrix},\qquad \text{filas: } 0,\ 0,\ 0.\ \checkmark$$`,
    trampas: [
      r`Poner $v_2=\mu$: hay **dos** conversaciones en curso.`,
      r`Poner $v_2=\lambda+2\mu$ o $r_{22}>0$: la llamada que se pierde no es un salto.`,
      r`Confundir $q_{12}=\lambda$ (tasa) con $r_{12}=\lambda/(\lambda+\mu)$ (probabilidad).`,
      r`Olvidar decir por qué el mínimo de exponenciales independientes es exponencial con la suma de las tasas: es la justificación que da el punto.`
    ]
  },

  /* -------------------------------------------------- Ayudantía 10, 1(a) */
  {
    id: 'j-jesse',
    nombre: 'Jesse, el bebé',
    fuente: 'Ayudantía 10 · Ej 1(a)',
    control: true,
    resumen: r`Comer, jugar o dormir: medias que hay que invertir y saltos con probabilidades dadas.`,
    enunciado: r`Modele el escenario como una cadena de Markov a tiempo continuo: defina $X_t$, identifique el espacio de estados $S$, las tasas de salida $v_i$ y las probabilidades de la cadena de saltos $r_{ij}$, y construya el generador $Q$ verificando que cada fila suma cero.

Jesse, un bebé recién nacido, está siempre comiendo, jugando o durmiendo ($X_t$ es su actividad en el instante $t$). Permanece en cada actividad un tiempo exponencial, con media de $1/2$ hora comiendo, $1$ hora jugando y $3$ horas durmiendo. Al terminar de comer pasa a jugar o a dormir con igual probabilidad; al terminar de jugar, a comer o a dormir con igual probabilidad; y al despertar siempre decide jugar.`,
    estrategia: r`Aquí el enunciado ya da el par: las **medias** (que hay que invertir) y las probabilidades de destino. Ordena los estados $C,J,D$ y no los cambies.`,
    fases: [
      {
        id: 'j-jesse/f1', tipo: 'numero', etq: r`$v_C$ (por hora)`,
        md: r`¿Cuál es la tasa de salida de «comiendo», $v_C$, en horas$^{-1}$?`,
        respuesta: 2,
        trampas: [{ valor: 0.5, md: r`Eso es la media. $v_C=1/E(T_C)$.` }],
        porque: r`$E(T_C)=\tfrac12$ hora, así que $v_C=2$ por hora.`
      },
      {
        id: 'j-jesse/f2', tipo: 'numero', etq: r`$v_D$ (por hora)`,
        md: r`¿Y la de «durmiendo», $v_D$?`,
        respuesta: 1 / 3,
        trampas: [{ valor: 3, md: r`$3$ horas es la media; la tasa es $1/3$.` }],
        porque: r`$v_D=1/3$ por hora (y $v_J=1$).`
      },
      {
        id: 'j-jesse/f3', tipo: 'opcion',
        md: r`¿Cuál es la fila de «durmiendo» en la cadena de saltos, $(r_{DC},r_{DJ},r_{DD})$?`,
        opciones: [
          { md: r`$(0,\,1,\,0)$` },
          { md: r`$(\tfrac12,\,\tfrac12,\,0)$`, no: r`«Al despertar siempre decide jugar».` },
          { md: r`$(0,\,0,\,1)$`, no: r`$r_{DD}=0$ siempre: un salto lleva a otro estado.` },
          { md: r`$(0,\,\tfrac13,\,0)$`, no: r`$\tfrac13$ es la tasa $v_D$; la fila de $r$ tiene que sumar uno.` }
        ],
        correcta: 0,
        porque: r`Al despertar siempre juega: $r_{DJ}=1$.`
      },
      {
        id: 'j-jesse/f4', tipo: 'matriz', nombres: ['C', 'J', 'D'],
        md: r`Escribe el generador $Q$, con los estados en el orden $C,J,D$.`,
        respuesta: [[-2, 1, 1], [0.5, -1, 0.5], [0, 1 / 3, -1 / 3]],
        pista: r`Fila $i$ = $v_i$ por la fila $i$ de $r$, con $-v_i$ en la diagonal. Fila $C$: $2\cdot(0,\tfrac12,\tfrac12)$.`,
        porque: r`$Q=\begin{pmatrix}-2&1&1\\\tfrac12&-1&\tfrac12\\0&\tfrac13&-\tfrac13\end{pmatrix}$: cada fila suma cero.`
      },
      {
        id: 'j-jesse/bonus', tipo: 'numero', bonus: true,
        md: r`**Bonus (estado 7).** A la larga, ¿qué fracción del tiempo duerme Jesse? (Resuelve $\pi Q=0$.)`,
        respuesta: 9 / 14,
        pista: r`Columna $C$: $\pi_J\cdot\tfrac12=\pi_C\cdot2$, así que $\pi_J=4\pi_C$. Columna $D$: $\pi_C\cdot1+\pi_J\cdot\tfrac12=\pi_D\cdot\tfrac13$.`,
        porque: r`$\pi_J=4\pi_C$ y $\pi_D=3(\pi_C+2\pi_C)=9\pi_C$; normalizando, $\pi=\tfrac1{14}(1,4,9)$: duerme $\tfrac9{14}\approx64\,\%$ del tiempo.`
      }
    ],
    desarrollo: [
      { md: r`$X_t\in S=\{C,J,D\}$: comiendo, jugando o durmiendo.`, por: 'definir el proceso' },
      { md: r`Las permanencias son exponenciales con medias $\tfrac12$, $1$ y $3$ horas, así que $v_C=2$, $v_J=1$, $v_D=\tfrac13$ (por hora).`, por: '$v_i=1/E(T_i)$' },
      { md: r`Cadena de saltos: $r_{CJ}=r_{CD}=\tfrac12$; $r_{JC}=r_{JD}=\tfrac12$; $r_{DJ}=1$; el resto, $0$.`, por: 'enunciado' },
      { md: r`$$Q=\begin{pmatrix}-2&1&1\\\tfrac12&-1&\tfrac12\\0&\tfrac13&-\tfrac13\end{pmatrix}$$ y las filas suman $0$, $0$, $0$.`, por: '$q_{ij}=v_ir_{ij}$' }
    ],
    compacto: r`$S=\{C,J,D\}$. $v=(2,\,1,\,\tfrac13)$ por hora (recíproco de las medias).

$r$: $C\to J,D$ con $\tfrac12$ c/u; $J\to C,D$ con $\tfrac12$ c/u; $D\to J$ con $1$.

$$Q=\begin{pmatrix}-2&1&1\\\tfrac12&-1&\tfrac12\\0&\tfrac13&-\tfrac13\end{pmatrix},\qquad\text{filas: }0,0,0.\ \checkmark$$`,
    trampas: [
      r`Poner la media en vez de la tasa: $v_D=3$ en vez de $\tfrac13$.`,
      r`Escribir $r$ en la diagonal de $Q$: en la diagonal va $-v_i$.`,
      r`Cambiar el orden de los estados entre la definición y la matriz.`
    ]
  },

  /* -------------------------------------------------- Ayudantía 10, 1(b) */
  {
    id: 'j-barberia',
    nombre: 'La barbería',
    fuente: 'Ayudantía 10 · Ej 1(b)',
    control: true,
    resumen: r`Un barbero, dos lugares, clientes que se van si está lleno: la prima de la central.`,
    enunciado: r`Modele como cadena de Markov a tiempo continuo: defina $X_t$, $S$, $v_i$, $r_{ij}$ y construya $Q$ verificando que cada fila suma cero.

Una barbería con un solo barbero admite como máximo $2$ clientes en el local, incluido el que está en la silla. Los clientes llegan según un proceso de Poisson de tasa $3$ por hora y, si el local está lleno, se van sin entrar. Cada atención dura un tiempo exponencial de media $1/4$ de hora, independiente de todo lo demás. Sea $X_t$ el número de clientes en el local.`,
    estrategia: r`Igual que la central, con **una** diferencia que vale el punto: hay un solo barbero.`,
    fases: [
      {
        id: 'j-barberia/f1', tipo: 'numero', etq: r`$\mu$ (por hora)`,
        md: r`La atención dura en media $1/4$ de hora. ¿Cuál es la tasa de servicio $\mu$, por hora?`,
        respuesta: 4,
        trampas: [{ valor: 0.25, md: r`Esa es la media; la tasa es su recíproco.` }],
        porque: r`$\mu=1/(1/4)=4$ por hora.`
      },
      {
        id: 'j-barberia/f2', tipo: 'numero', etq: r`$v_1$`,
        md: r`Con un cliente en la silla, ¿cuánto vale $v_1$?`,
        respuesta: 7,
        porque: r`Llega otro ($3$) o termina la atención ($4$): $v_1=7$, con $r_{10}=\tfrac47$, $r_{12}=\tfrac37$.`
      },
      {
        id: 'j-barberia/f3', tipo: 'opcion',
        md: r`Con el local lleno ($X_t=2$), ¿cuánto vale $v_2$?`,
        opciones: [
          { md: r`$4$` },
          { md: r`$8$`, no: r`Hay **un solo barbero**: aunque haya dos clientes, se atiende a uno; el otro espera. Compara con la central, que tiene dos líneas trabajando a la vez.` },
          { md: r`$7$`, no: r`Con el local lleno, los que llegan se van sin entrar: no cambian el estado.` },
          { md: r`$3$`, no: r`$3$ es la tasa de llegadas, que con el local lleno no cuentan.` }
        ],
        correcta: 0,
        porque: r`Solo termina la atención en curso: $v_2=\mu=4$, $r_{21}=1$.`
      },
      {
        id: 'j-barberia/f4', tipo: 'matriz', nombres: ['0', '1', '2'],
        md: r`Escribe el generador $Q$.`,
        respuesta: [[-3, 3, 0], [4, -7, 3], [0, 4, -4]],
        porque: r`$Q=\begin{pmatrix}-3&3&0\\4&-7&3\\0&4&-4\end{pmatrix}$; las filas suman cero.`
      },
      {
        id: 'j-barberia/bonus', tipo: 'numero', bonus: true,
        md: r`**Bonus (estado 7).** A la larga, ¿qué fracción del tiempo está el local lleno?`,
        respuesta: 9 / 37,
        pista: r`Flujo entre vecinos: $3\pi_0=4\pi_1$ y $3\pi_1=4\pi_2$.`,
        porque: r`$\pi\propto(1,\tfrac34,\tfrac9{16})$, que suma $\tfrac{37}{16}$: $\pi=\tfrac1{37}(16,12,9)$ y $\pi_2=\tfrac9{37}\approx0{,}24$. Casi un cuarto de los clientes se va sin entrar.`
      }
    ],
    desarrollo: [
      { md: r`$X_t\in S=\{0,1,2\}$ (como máximo 2 en el local; con el local lleno, el que llega se va y no cambia el estado).`, por: 'el tope' },
      { md: r`Llegadas a tasa $\lambda=3$; servicio $\exp(\mu)$ con media $\tfrac14$: $\mu=4$.`, por: r`$\mu=1/E$` },
      { md: r`$i=0$: solo llegadas. $v_0=3$, $r_{01}=1$.`, por: 'un reloj' },
      { md: r`$i=1$: llegada ($3$) vs. fin de atención ($4$). $v_1=7$, $r_{10}=\tfrac47$, $r_{12}=\tfrac37$.`, por: 'mínimo de exponenciales' },
      { md: r`$i=2$: un solo barbero atiende; las llegadas se pierden. $v_2=4$, $r_{21}=1$.`, por: 'un solo servidor' },
      { md: r`$$Q=\begin{pmatrix}-3&3&0\\4&-7&3\\0&4&-4\end{pmatrix},$$ filas $0,0,0$.`, por: '$q_{ij}=v_ir_{ij}$' }
    ],
    compacto: r`$S=\{0,1,2\}$, $\lambda=3$, $\mu=4$ (por hora).

- $0$: $v_0=3$, $r_{01}=1$. $1$: $v_1=3+4=7$, $r_{10}=\tfrac47$, $r_{12}=\tfrac37$. $2$: un barbero ⇒ $v_2=4$, $r_{21}=1$ (llegadas se pierden).

$$Q=\begin{pmatrix}-3&3&0\\4&-7&3\\0&4&-4\end{pmatrix}.\ \checkmark$$`,
    trampas: [
      r`$v_2=2\mu=8$: eso sería con dos barberos (la central sí tiene dos líneas).`,
      r`$\mu=\tfrac14$: la media no es la tasa.`,
      r`Incluir las llegadas en $v_2$: con el local lleno se van y el estado no cambia.`
    ]
  },

  /* -------------------------------------------------- Ayudantía 10, 1(c) */
  {
    id: 'j-fabrica',
    nombre: 'La fábrica',
    fuente: 'Ayudantía 10 · Ej 1(c)',
    control: true,
    resumen: r`Dos máquinas que se averían y un técnico: relojes que suman en un sentido y no en el otro.`,
    enunciado: r`Modele como cadena de Markov a tiempo continuo: defina $X_t$, $S$, $v_i$, $r_{ij}$ y construya $Q$ verificando que cada fila suma cero.

Una fábrica tiene dos máquinas idénticas que se averían de forma independiente, cada una con tasa $1$ por día mientras funciona. Un único técnico repara una máquina a la vez, en un tiempo exponencial de tasa $2$ por día. Sea $X_t$ el número de máquinas en funcionamiento.`,
    estrategia: r`Las averías **suman** (cada máquina que funciona es un reloj); las reparaciones **no** (un solo técnico).`,
    fases: [
      {
        id: 'j-fabrica/f1', tipo: 'numero', etq: r`$v_2$ (por día)`,
        md: r`Con las dos máquinas funcionando, ¿cuánto vale $v_2$?`,
        respuesta: 2,
        trampas: [{ valor: 1, md: r`Son **dos** máquinas, cada una con su reloj de avería: la primera avería llega a tasa $1+1$.` }],
        porque: r`$\min$ de dos $\exp(1)$: $v_2=2$, y siempre se pasa a $1$.`
      },
      {
        id: 'j-fabrica/f2', tipo: 'opcion',
        md: r`Con **una** máquina funcionando (la otra en reparación), ¿qué puede pasar?`,
        opciones: [
          { md: r`Se avería la que funciona (tasa $1$, a $0$) o termina la reparación (tasa $2$, a $2$)` },
          { md: r`Solo termina la reparación (tasa $2$)`, no: r`La que funciona puede averiarse mientras tanto.` },
          { md: r`Se averían las dos (tasa $2$) o termina la reparación (tasa $2$)`, no: r`Solo **una** está funcionando: solo esa se puede averiar.` },
          { md: r`Se avería la que funciona (tasa $1$) o termina la reparación (tasa $1$)`, no: r`La reparación tiene tasa $2$.` }
        ],
        correcta: 0,
        porque: r`$v_1=1+2=3$, $r_{10}=\tfrac13$, $r_{12}=\tfrac23$.`
      },
      {
        id: 'j-fabrica/f3', tipo: 'opcion',
        md: r`Con las dos averiadas, ¿cuánto vale $v_0$?`,
        opciones: [
          { md: r`$2$` },
          { md: r`$4$`, no: r`El técnico es **uno solo** y repara una máquina a la vez.` },
          { md: r`$0$`, no: r`No es absorbente: el técnico sigue reparando.` },
          { md: r`$1$`, no: r`La reparación tiene tasa $2$.` }
        ],
        correcta: 0,
        porque: r`Un técnico, una reparación en curso: $v_0=2$, $r_{01}=1$.`
      },
      {
        id: 'j-fabrica/f4', tipo: 'matriz', nombres: ['0', '1', '2'],
        md: r`Escribe el generador $Q$ (estados $0,1,2$ = máquinas funcionando).`,
        respuesta: [[-2, 2, 0], [1, -3, 2], [0, 2, -2]],
        porque: r`$Q=\begin{pmatrix}-2&2&0\\1&-3&2\\0&2&-2\end{pmatrix}$; filas $0,0,0$.`
      },
      {
        id: 'j-fabrica/bonus', tipo: 'numero', bonus: true,
        md: r`**Bonus (estado 7).** A la larga, ¿qué fracción del tiempo funcionan **las dos**?`,
        respuesta: 2 / 5,
        pista: r`Vecinos: $2\pi_0=1\cdot\pi_1$ y $2\pi_1=2\pi_2$.`,
        porque: r`$\pi_1=2\pi_0$, $\pi_2=\pi_1$: $\pi=\tfrac15(1,2,2)$ y $\pi_2=\tfrac25$.`
      }
    ],
    desarrollo: [
      { md: r`$X_t$ = máquinas funcionando, $S=\{0,1,2\}$.`, por: 'definir' },
      { md: r`$i=2$: cada máquina se avería a tasa $1$, independientes: $v_2=2$, $r_{21}=1$.`, por: 'dos relojes' },
      { md: r`$i=1$: avería de la que funciona ($1$, a $0$) vs. fin de la reparación ($2$, a $2$): $v_1=3$, $r_{10}=\tfrac13$, $r_{12}=\tfrac23$.`, por: 'mínimo de exponenciales' },
      { md: r`$i=0$: el técnico repara una a la vez: $v_0=2$, $r_{01}=1$.`, por: 'un técnico' },
      { md: r`$$Q=\begin{pmatrix}-2&2&0\\1&-3&2\\0&2&-2\end{pmatrix},$$ filas $0,0,0$.`, por: '$q_{ij}=v_ir_{ij}$' }
    ],
    compacto: r`$S=\{0,1,2\}$ (funcionando).

- $2$: dos averías $\exp(1)$ indep. ⇒ $v_2=2$, $r_{21}=1$.
- $1$: avería ($1$) vs. reparación ($2$) ⇒ $v_1=3$, $r_{10}=\tfrac13$, $r_{12}=\tfrac23$.
- $0$: un técnico ⇒ $v_0=2$, $r_{01}=1$.

$$Q=\begin{pmatrix}-2&2&0\\1&-3&2\\0&2&-2\end{pmatrix}.\ \checkmark$$`,
    trampas: [
      r`$v_0=4$: hay un solo técnico.`,
      r`$v_2=1$: hay dos máquinas que pueden averiarse.`,
      r`Contar máquinas **averiadas** en una parte y **funcionando** en otra: el enunciado define $X_t$ como las que funcionan.`
    ]
  },

  /* -------------------------------------------------- Ayudantía 10, 2 */
  {
    id: 'j-generador',
    nombre: 'El generador con absorbente',
    fuente: 'Ayudantía 10 · Ej 2',
    control: true,
    estrella: true,
    resumen: r`Leer un $Q$ dado: tasas, saltos, el absorbente, un camino, su tiempo y las aproximaciones para $h$ chico.`,
    enunciado: r`Considere una cadena de Markov a tiempo continuo con $S=\{1,2,3\}$ y generador
$$Q=\begin{pmatrix}-2&1&1\\2&-3&1\\0&0&0\end{pmatrix}.$$

(a) Verifique que $Q$ es un generador, obtenga $v_i$ y $(r_{ij})$ e identifique el estado absorbente.

(b) Partiendo de $1$, calcule $P(T_1>1)$. Partiendo de $2$, calcule la probabilidad de que los dos primeros saltos sean $2\to1\to3$ y, dado ese camino, el tiempo esperado hasta completarlos.

(c) Usando la definición de $Q$, aproxime para $h$ pequeño $P(X_h=2\mid X_0=1)$ y $P(X_h=1\mid X_0=1)$.`,
    estrategia: r`Todo es leer $Q$ al revés: $v_i=-q_{ii}$, $r_{ij}=q_{ij}/v_i$ ([[prop-filas|§13]]). Para (b), el destino es independiente del tiempo de espera; para (c), [[prop-infinitesimal|$p_{ij}(h)=q_{ij}h+o(h)$]].`,
    fases: [
      {
        id: 'j-generador/f1', tipo: 'vf',
        md: r`(a) $Q$ es un generador.`,
        correcta: true,
        porque: r`Fuera de la diagonal todo es $\ge0$, la diagonal es $\le0$ y cada fila suma cero: $-2+1+1=0$, $2-3+1=0$, $0+0+0=0$.`
      },
      {
        id: 'j-generador/f2', tipo: 'numero', etq: r`$v_2$`,
        md: r`(a) ¿Cuánto vale $v_2$?`,
        respuesta: 3,
        porque: r`$v_i=-q_{ii}$: $v_1=2$, $v_2=3$, $v_3=0$.`
      },
      {
        id: 'j-generador/f3', tipo: 'numero', etq: r`$r_{21}$`,
        md: r`(a) ¿Cuánto vale $r_{21}$?`,
        respuesta: 2 / 3,
        trampas: [{ valor: 2, md: r`Eso es $q_{21}$, una tasa. Divide por $v_2$.` }],
        porque: r`$r_{21}=q_{21}/v_2=\tfrac23$ y $r_{23}=\tfrac13$; desde $1$: $r_{12}=r_{13}=\tfrac12$.`
      },
      {
        id: 'j-generador/f4', tipo: 'opcion',
        md: r`(a) ¿Cuál es el estado absorbente?`,
        opciones: [
          { md: '$3$' },
          { md: '$1$', no: r`$v_1=2>0$: de $1$ se sale.` },
          { md: '$2$', no: r`$v_2=3>0$.` },
          { md: 'Ninguno', no: r`La fila de $3$ es de ceros: $v_3=0$.` }
        ],
        correcta: 0,
        porque: r`La fila de $3$ es nula: $v_3=0$, la permanencia es infinita. (Su fila de $r$ no está definida; no hace falta.)`
      },
      {
        id: 'j-generador/f5', tipo: 'numero', etq: r`$P(T_1>1)$`,
        md: r`(b) Partiendo de $1$, ¿cuánto vale $P(T_1>1)$?`,
        respuesta: Math.exp(-2),
        trampas: [
          { valor: Math.exp(-0.5), md: r`Usaste la media $\tfrac12$ como tasa. $T_1\sim\exp(v_1)$ con $v_1=2$.` },
          { valor: 1 - Math.exp(-2), md: r`Esa es $P(T_1\le1)$.` }
        ],
        porque: r`$T_1\sim\exp(2)$: $P(T_1>1)=e^{-2}\approx0{,}1353$.`
      },
      {
        id: 'j-generador/f6', tipo: 'numero', etq: r`$P(2\to1\to3)$`,
        md: r`(b) Partiendo de $2$, ¿cuál es la probabilidad de que los dos primeros saltos sean $2\to1\to3$?`,
        respuesta: 1 / 3,
        trampas: [{ valor: 2 / 3, md: r`Ese es solo el primer salto, $r_{21}$. Falta $r_{13}$.` }, { valor: 2, md: r`Multiplicaste tasas ($q_{21}q_{13}$); el camino usa probabilidades de salto.` }],
        porque: r`Es un camino de la cadena de saltos: $r_{21}\,r_{13}=\tfrac23\cdot\tfrac12=\tfrac13$.`
      },
      {
        id: 'j-generador/f7', tipo: 'numero', etq: r`tiempo esperado`,
        md: r`(b) Dado ese camino, ¿cuál es el tiempo esperado hasta completar los dos saltos?`,
        respuesta: 5 / 6,
        trampas: [
          { valor: 1 / 3, md: r`Esa es solo $E(T_2)$. Después del primer salto la cadena espera $T_1$ en el estado $1$.` },
          { valor: 5, md: r`Sumaste las tasas. Lo que se suma son las **medias**, $1/v_i$.` },
          { valor: 1 / 2, md: r`Esa es solo $E(T_1)$.` }
        ],
        pista: r`El destino es independiente del tiempo de espera: saber el camino no cambia la distribución de $T_2$ ni de $T_1$.`,
        porque: r`Dado el camino, las esperas siguen siendo $T_2\sim\exp(3)$ y luego $T_1\sim\exp(2)$: $E=\tfrac13+\tfrac12=\tfrac56$.`
      },
      {
        id: 'j-generador/f8', tipo: 'numero', etq: r`$P(X_h=2\mid X_0=1)$`,
        md: r`(c) Con $h=0{,}01$, aproxima $P(X_h=2\mid X_0=1)$.`,
        respuesta: 0.01,
        porque: r`$p_{12}(h)=q_{12}h+o(h)\approx h=0{,}01$.`
      },
      {
        id: 'j-generador/f9', tipo: 'numero', etq: r`$P(X_h=1\mid X_0=1)$`,
        md: r`(c) Con $h=0{,}01$, aproxima $P(X_h=1\mid X_0=1)$.`,
        respuesta: 0.98,
        trampas: [{ valor: 0.99, md: r`$1-h$ sería con $v_1=1$; aquí $q_{11}=-2$.` }],
        porque: r`$p_{11}(h)=1+q_{11}h+o(h)\approx1-2h=0{,}98$.`
      },
      {
        id: 'j-generador/bonus', tipo: 'numero', bonus: true,
        md: r`**Bonus.** Partiendo de $1$, ¿cuál es el tiempo esperado hasta la absorción en $3$?`,
        respuesta: 1,
        pista: r`Primer paso: $m_1=\tfrac1{v_1}+r_{12}m_2$ y $m_2=\tfrac1{v_2}+r_{21}m_1$. O mira la columna de $3$.`,
        porque: r`$m_1=\tfrac12+\tfrac12m_2$, $m_2=\tfrac13+\tfrac23m_1$, de donde $m_1=m_2=1$. Hay una razón bonita: la tasa hacia $3$ es $q_{13}=q_{23}=1$ **desde los dos estados**, así que, se esté donde se esté, el reloj de «absorberse» es un $\exp(1)$. Por eso $p_{13}(t)=1-e^{-t}$.`
      }
    ],
    desarrollo: [
      { md: r`**(a)** Fuera de la diagonal, entradas $\ge0$; filas: $-2+1+1=0$, $2-3+1=0$, $0$. Es un generador.`, por: '§13' },
      { md: r`$v_i=-q_{ii}$: $v_1=2$, $v_2=3$, $v_3=0$.`, por: '§13' },
      { md: r`$r_{ij}=q_{ij}/v_i$: $r_{12}=r_{13}=\tfrac12$; $r_{21}=\tfrac23$, $r_{23}=\tfrac13$. El estado $3$ es absorbente ($v_3=0$).`, por: '§13' },
      { md: r`**(b)** $T_1\sim\exp(2)$, así que $P(T_1>1)=e^{-2}\approx0{,}135$.`, por: '§6' },
      { md: r`$P(\text{primeros saltos }2\to1\to3)=r_{21}r_{13}=\tfrac23\cdot\tfrac12=\tfrac13$.`, por: 'cadena de saltos' },
      { md: r`Como el destino es independiente de la espera, dado el camino las esperas son $T_2\sim\exp(3)$ y $T_1\sim\exp(2)$: $E(T_2+T_1)=\tfrac13+\tfrac12=\tfrac56$.`, por: 'destino ⟂ espera' },
      { md: r`**(c)** $p_{12}(h)=q_{12}h+o(h)\approx h$ y $p_{11}(h)=1+q_{11}h+o(h)\approx1-2h$.`, por: 'definición de $Q$' }
    ],
    compacto: r`(a) Filas suman $0$ y $q_{ij}\ge0$ ($i\ne j$) ⇒ generador. $v=(2,3,0)$; $r_{12}=r_{13}=\tfrac12$, $r_{21}=\tfrac23$, $r_{23}=\tfrac13$; $3$ absorbente ($v_3=0$).

(b) $T_1\sim\exp(2)$: $P(T_1>1)=e^{-2}$. $P(2\to1\to3)=r_{21}r_{13}=\tfrac13$. Destino ⟂ espera ⇒ $E=\tfrac1{v_2}+\tfrac1{v_1}=\tfrac13+\tfrac12=\tfrac56$.

(c) $p_{ij}(h)=\delta_{ij}+q_{ij}h+o(h)$: $P(X_h=2\mid X_0=1)\approx h$, $P(X_h=1\mid X_0=1)\approx1-2h$.`,
    trampas: [
      r`Usar $q_{21}=2$ como probabilidad de salto: es una tasa.`,
      r`Sumar tasas en vez de medias en el tiempo esperado del camino.`,
      r`No justificar por qué el tiempo esperado «dado el camino» es la suma de las medias: la independencia entre destino y espera.`,
      r`En (c), olvidar el $1$: $p_{11}(h)\approx1-2h$, no $-2h$.`
    ]
  },

  /* -------------------------------------------------- Ayudantía 10, 3 (secreto) */
  {
    id: 'j-canal',
    nombre: 'El canal (jefe secreto)',
    fuente: 'Ayudantía 10 · Ej 3',
    control: false,
    secreto: true,
    resumen: r`Kolmogorov a mano, diagonalizar y probar la serie: para después del control, rumbo a la I3.`,
    enunciado: r`Un canal de comunicación alterna entre libre (estado $0$) y ocupado (estado $1$): pasa de libre a ocupado con tasa $3$ y de ocupado a libre con tasa $1$ (por minuto), de modo que $Q=\begin{pmatrix}-3&3\\1&-1\end{pmatrix}$.

(a) Escriba la ecuación backward $\PP'(t)=Q\PP(t)$ para $p_{00}$ y $p_{10}$. Restando ambas, obtenga y resuelva una ecuación para $u(t)=p_{00}(t)-p_{10}(t)$, y deduzca $p_{00}(t)$.

(b) Diagonalice $Q=VDV^{-1}$ y calcule $\PP(t)=e^{Qt}=Ve^{Dt}V^{-1}$. Verifique que $p_{00}$ coincide con (a) y determine $\lim_{t\to\infty}\PP(t)$.

(c) Para $t=0{,}1$ aproxime $\PP(t)$ mediante $I+tQ$ y mediante $I+tQ+\frac{t^2}2Q^2$, y compare con el valor exacto de $p_{00}$ y $p_{01}$. Repita para $p_{00}$ con $t=0{,}5$ y comente.`,
    estrategia: r`Es la cadena de dos estados del [[nivel:n7|estado 7]] con $a=3$, $b=1$; la serie, la del [[nivel:n6|estado 6]].`,
    fases: [
      {
        id: 'j-canal/f1', tipo: 'opcion',
        md: r`(a) Restando las backward de $p_{00}$ y $p_{10}$, ¿qué ecuación cumple $u=p_{00}-p_{10}$?`,
        opciones: [
          { md: r`$u'=-4u$, $u(0)=1$` },
          { md: r`$u'=-2u$, $u(0)=1$`, no: r`$p_{00}'=-3p_{00}+3p_{10}$ y $p_{10}'=p_{00}-p_{10}$: al restar sale $-4(p_{00}-p_{10})$.` },
          { md: r`$u'=-4u$, $u(0)=0$`, no: r`$u(0)=p_{00}(0)-p_{10}(0)=1-0=1$.` },
          { md: r`$u'=4u$, $u(0)=1$`, no: r`Revisa el signo: la diferencia decae.` }
        ],
        correcta: 0,
        porque: r`$u'=(-3p_{00}+3p_{10})-(p_{00}-p_{10})=-4u$, así que $u=e^{-4t}$; luego $p_{00}'=-3u$ da $p_{00}=\tfrac14+\tfrac34e^{-4t}$.`
      },
      {
        id: 'j-canal/f2', tipo: 'numero', etq: r`$\lim p_{00}(t)$`,
        md: r`(b) ¿Cuánto vale $\lim_{t\to\infty}p_{00}(t)$?`,
        respuesta: 0.25,
        porque: r`Los valores propios son $0$ y $-4$: $\PP(t)\to\begin{pmatrix}\tfrac14&\tfrac34\\\tfrac14&\tfrac34\end{pmatrix}$, filas iguales a $\pi$.`
      },
      {
        id: 'j-canal/f3', tipo: 'numero', etq: r`$p_{00}(0{,}1)$ exacto`,
        md: r`(c) ¿Cuál es el valor exacto de $p_{00}(0{,}1)$?`,
        respuesta: 0.25 + 0.75 * Math.exp(-0.4),
        porque: r`$\tfrac14+\tfrac34e^{-0{,}4}\approx0{,}7527$, contra $0{,}70$ ($I+tQ$) y $0{,}76$ (segundo orden).`
      },
      {
        id: 'j-canal/f4', tipo: 'numero', etq: r`$p_{00}(0{,}5)$ con $I+tQ$`,
        md: r`(c) ¿Qué entrega $I+tQ$ para $p_{00}$ en $t=0{,}5$?`,
        respuesta: -0.5,
        porque: r`$1-3\cdot0{,}5=-0{,}5$: ni siquiera es una probabilidad. El exacto es $\tfrac14+\tfrac34e^{-2}\approx0{,}35$.`
      },
      {
        id: 'j-canal/f5', tipo: 'numero', etq: r`segundo orden en $t=0{,}5$`,
        md: r`(c) ¿Y la de segundo orden, $I+tQ+\frac{t^2}2Q^2$, en $t=0{,}5$?`,
        respuesta: 1,
        pista: r`Calcula $Q^2$: sale un múltiplo de $Q$.`,
        porque: r`$Q^2=-4Q$, así que $I+tQ+\tfrac{t^2}2Q^2=I+tQ(1-2t)$, que en $t=\tfrac12$ es **exactamente** $I$: como si el canal no se hubiera movido. La serie solo sirve para $t\ll1/4$.`
      }
    ],
    desarrollo: [
      { md: r`Backward: $p_{00}'=-3p_{00}+3p_{10}$, $p_{10}'=p_{00}-p_{10}$. Restando, $u'=-4u$ con $u(0)=1$: $u=e^{-4t}$.`, por: r`$\PP'=Q\PP$` },
      { md: r`$p_{00}'=-3u=-3e^{-4t}$, e integrando desde $p_{00}(0)=1$: $p_{00}(t)=\tfrac14+\tfrac34e^{-4t}$.`, por: 'integrar' },
      { md: r`$Q$ tiene valores propios $0$ (vector $(1,1)$) y $-4$ (vector $(3,-1)$). Con $V=\begin{pmatrix}1&3\\1&-1\end{pmatrix}$, $V^{-1}=\tfrac14\begin{pmatrix}1&3\\1&-1\end{pmatrix}$.`, por: 'diagonalizar' },
      { md: r`$\PP(t)=Ve^{Dt}V^{-1}=\begin{pmatrix}\tfrac14+\tfrac34e^{-4t}&\tfrac34-\tfrac34e^{-4t}\\\tfrac14-\tfrac14e^{-4t}&\tfrac34+\tfrac14e^{-4t}\end{pmatrix}\to\begin{pmatrix}\tfrac14&\tfrac34\\\tfrac14&\tfrac34\end{pmatrix}$.`, por: r`$e^{-4t}\to0$` },
      { md: r`$t=0{,}1$: exacto $p_{00}\approx0{,}7527$, $p_{01}\approx0{,}2473$; $I+tQ$ da $0{,}7$ y $0{,}3$; segundo orden ($Q^2=-4Q$), $0{,}76$ y $0{,}24$.`, por: 'comparar' },
      { md: r`$t=0{,}5$: exacto $0{,}3515$; primer orden $-0{,}5$; segundo orden $1$. La aproximación solo es buena para $t$ pequeño frente a $1/(a+b)=0{,}25$.`, por: 'comentar' }
    ],
    compacto: r`(a) $u'=-4u$, $u(0)=1$ ⇒ $u=e^{-4t}$; $p_{00}'=-3u$ ⇒ $p_{00}=\tfrac14+\tfrac34e^{-4t}$.

(b) $\sigma(Q)=\{0,-4\}$; $\PP(t)=Ve^{Dt}V^{-1}$, mismo $p_{00}$; $\PP(t)\to\begin{pmatrix}1/4&3/4\\1/4&3/4\end{pmatrix}$.

(c) $t=0{,}1$: $0{,}7527$ vs $0{,}70$ y $0{,}76$. $t=0{,}5$: $0{,}35$ vs $-0{,}5$ y $1$: la serie truncada falla para $t$ no pequeño.`,
    trampas: [
      r`$e^{Qt}\ne(e^{q_{ij}t})$.`,
      r`No comentar que $I+tQ$ puede dar entradas negativas.`
    ]
  }
];

JEFES.push(...JEFES_MERCADO, ...JEFES_RIESGO);
JEFES.forEach(j => { if (!j.mundo) j.mundo = 'cadena'; });

/* Cada fase vale 20 XP al primer intento (10 después de fallar), salvo que diga otra cosa. */
JEFES.forEach(j => j.fases.forEach(f => { if (!f.valor) f.valor = 20; }));

export function jefe(id) { return JEFES.find(j => j.id === id) || null; }

/** Las fases que cuentan para la vida (sin los bonus). */
export function fasesVida(j) { return j.fases.filter(f => !f.bonus); }
