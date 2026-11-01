/* ============================================================
   content/niveles/p5.js — Tick 5 · Tres definiciones, un proceso
   (Rincón §4.2: Def. 4.2–4.3, Ej. 4.4, Prop. 4.7, ej. 111;
    Alegría, «El proceso de Poisson» §4, §6–§7)
   ============================================================ */

const r = String.raw;

export default {
  id: 'p5',
  mundo: 'mercado',
  num: 5,
  titulo: 'Tres definiciones, un proceso',
  corto: 'Infinitesimal, incrementos, esperas',
  bajada: r`Por las esperas, por los incrementos o por lo que pasa en un microsegundo: las tres definiciones dan el mismo proceso, y cada una sirve para algo distinto.`,
  vineta: 'lupa',
  apunte: 'Poisson §4, §6–§7',
  rincon: '§4.2, pp. 125–128',
  bloques: [
    { t: 'h', txt: 'Lo que pasa en un microsegundo' },
    {
      t: 'p',
      md: r`Un motor de calce (*matching engine*) estampa cada orden con la hora en nanosegundos. Mirado con esa lupa, en un intervalo diminuto llega **una** orden o **ninguna**: dos exactamente a la vez es tan raro que, en el límite, no ocurre. Esa es la segunda definición.`
    },
    {
      t: 'res', id: 'def-pp-infinitesimal', kind: 'def', rot: 'Def. 4.2 · Rincón', nombre: 'Definición infinitesimal', hot: true,
      hip: r`$\{N_t:t\ge0\}$ a tiempo continuo, con valores en $\{0,1,\dots\}$; $\lambda>0$.`,
      tes: r`Es un proceso de Poisson de parámetro $\lambda$ si
1. $N_0=0$;
2. tiene incrementos independientes y estacionarios;
3. para todo $t\ge0$, cuando $h\to0$:
   - $P(N_{t+h}-N_t=1)=\lambda h+o(h)$;
   - $P(N_{t+h}-N_t\ge2)=o(h)$.`,
      sim: r`$P(\text{un evento en }h)=\lambda h+o(h),\quad P(\ge2)=o(h)$`,
      idea: r`En un intervalo diminuto solo caben dos cosas: un evento (con probabilidad $\approx\lambda h$) o ninguno ($\approx1-\lambda h$).`
    },
    {
      t: 'reto', id: 'p5-predice', tipo: 'opcion', valor: 5,
      md: r`**Predice.** Con $\lambda=3$ por segundo, achica el intervalo $h$. ¿Qué le pasa a $P(\text{un evento en }h)/h$?`,
      opciones: ['Tiende a $3$', 'Tiende a $0$', 'Tiende a $1$', 'Crece sin límite'],
      correcta: 0,
      porque: r`$P(N_h=1)=\lambda he^{-\lambda h}$, así que el cociente es $\lambda e^{-\lambda h}\to\lambda=3$. Y $P(N_h\ge2)/h\to0$: eso es ser $o(h)$.`
    },
    {
      t: 'fig', fig: 'zoom-h', id: 'fig-zoom-h', corto: 'Lupa',
      titulo: r`Achicar $h$: un evento con probabilidad $\approx\lambda h$, dos o más casi nunca`,
      uso: r`Mueve $h$ (escala logarítmica) y la tasa $\lambda$.`,
      md: r`Izquierda: $P(N_h=0)$, $P(N_h=1)$ y $P(N_h\ge2)$ exactas, contra $1-\lambda h$ y $\lambda h$. Derecha: los cocientes $P(N_h=1)/h\to\lambda$ y $P(N_h\ge2)/h\to0$. Con $h$ grande frente a $1/\lambda$ (un milisegundo cuando llegan $1500$ órdenes por segundo) la aproximación $\lambda h$ ni siquiera es una probabilidad.`
    },
    {
      t: 'res', id: 'prop-pp-edo', kind: 'prop', rot: 'Rincón Ej. 4.4', nombre: 'De la lupa a la distribución: las ecuaciones', hot: true,
      hip: r`$\{N_t\}$ cumple la Def. 4.2; $p_n(t)=P(N_t=n)$.`,
      tes: r`$$p_0'(t)=-\lambda p_0(t),\qquad p_n'(t)=-\lambda p_n(t)+\lambda p_{n-1}(t)\quad(n\ge1),$$
con $p_0(0)=1$, $p_n(0)=0$. La solución es $p_n(t)=e^{-\lambda t}(\lambda t)^n/n!$: $N_t\sim\text{Poisson}(\lambda t)$.`,
      sim: r`$p_n'=-\lambda p_n+\lambda p_{n-1}$`,
      idea: r`Para estar en $n$ al tiempo $t+h$: estabas en $n$ y no pasó nada, o estabas en $n-1$ y pasó uno. Dos o más, $o(h)$.`,
      origen: 'rincon',
      demo: [
        { md: r`$p_0(t+h)=p_0(t)\,P(N_{t+h}-N_t=0)=p_0(t)(1-\lambda h+o(h))$. Restando, dividiendo por $h$ y con $h\to0$: $p_0'=-\lambda p_0$, de donde $p_0(t)=e^{-\lambda t}$.`, por: 'incrementos independientes' },
        { md: r`Para $n\ge1$: $p_n(t+h)=p_n(t)(1-\lambda h+o(h))+p_{n-1}(t)(\lambda h+o(h))+o(h)$, así que $p_n'=-\lambda p_n+\lambda p_{n-1}$.`, por: 'probabilidad total' },
        { md: r`Con $q_n(t)=e^{\lambda t}p_n(t)$ la ecuación queda $q_n'=\lambda q_{n-1}$, $q_n(0)=0$, $q_0=1$. Iterando: $q_1=\lambda t$, $q_2=(\lambda t)^2/2$, …, $q_n=(\lambda t)^n/n!$.`, por: 'factor integrante' }
      ]
    },
    {
      t: 'nota', tono: 'idea', titulo: 'Es la ecuación forward de una cadena',
      md: r`El proceso de Poisson es la cadena a tiempo continuo que solo sube de a uno: $q_{i,i+1}=\lambda$, $q_{ii}=-\lambda$. Y $p_n'=-\lambda p_n+\lambda p_{n-1}$ es exactamente la **ecuación forward** $\PP'=\PP Q$ de esa cadena, mirada en la fila $0$. Volver al [[nivel:n5|estado 5 de la cadena]] para comparar.`
    },
    { t: 'h', txt: 'Por los incrementos' },
    {
      t: 'res', id: 'def-pp-incrementos', kind: 'def', rot: 'Def. 4.3 · §4', nombre: 'Definición por incrementos', hot: true,
      hip: r`$\{N_t\}$ a tiempo continuo con espacio de estados $\{0,1,\dots\}$ y trayectorias no decrecientes.`,
      tes: r`Es un proceso de Poisson de parámetro $\lambda$ si
- $N_0=0$;
- tiene incrementos independientes;
- $N_{t+s}-N_s\sim\text{Poisson}(\lambda t)$, para todos $s\ge0$, $t>0$.`,
      sim: r`$N_{t+s}-N_s\sim\text{Poisson}(\lambda t)$`,
      idea: r`La más usada en las referencias. La estacionariedad no se pide aparte: está escondida en que la ley del incremento depende solo de su largo $t$.`
    },
    {
      t: 'res', id: 'teo-pp-equivalencia', kind: 'teo', rot: 'Prop. 4.7 · §6–§7', nombre: 'Las tres definiciones son equivalentes', hot: true,
      hip: r`Def. 4.1 (constructiva: esperas $\exp(\lambda)$), Def. 4.2 (infinitesimal), Def. 4.3 (incrementos).`,
      tes: r`Def. 4.1 $\iff$ Def. 4.3 $\iff$ Def. 4.2. Para demostrar que algo **es** un proceso de Poisson se puede usar la que más acomode.`,
      sim: r`$4.1\iff4.3\iff4.2$`,
      origen: 'reordenada',
      demo: [
        { md: r`**4.1 ⇒ 4.3.** Es el tick 1: $N_t\sim\text{Poisson}(\lambda t)$ y el reinicio por falta de memoria da incrementos independientes y Poisson (apunte §6).`, por: 'constructiva ⇒ incrementos' },
        { md: r`**4.3 ⇒ 4.1.** Como $\{T_1>t\}=\{N_t=0\}$, $P(T_1>t)=e^{-\lambda t}$: $T_1\sim\exp(\lambda)$. Dado $T_1=s$, $\{T_2>t\}=\{N_{s+t}-N_s=0\}$, que depende solo de un incremento posterior a $s$: $P(T_2>t\mid T_1=s)=e^{-\lambda t}$, así que $T_2\sim\exp(\lambda)$ independiente de $T_1$; igual con $T_3,T_4,\dots$ (apunte §7).`, por: 'incrementos ⇒ constructiva' },
        { md: r`**4.3 ⇒ 4.2.** $P(N_{t+h}-N_t=1)=\lambda he^{-\lambda h}=\lambda h+o(h)$ y $P(\ge2)=1-e^{-\lambda h}-\lambda he^{-\lambda h}=o(h)$, desarrollando $e^{-\lambda h}=1-\lambda h+o(h)$.`, por: 'Taylor' },
        { md: r`**4.2 ⇒ 4.3.** Las ecuaciones de Rincón, Ej. 4.4 (arriba): $N_t\sim\text{Poisson}(\lambda t)$ y, por estacionariedad, cada incremento también.`, por: 'ecuaciones diferenciales' }
      ],
      rincon: [r`Rincón (Prop. 4.7) hace 4.3 ⇒ 4.1 con un argumento «no completamente riguroso» de probabilidades en intervalitos $\Delta t_i$ (Figura 4.5). El apunte, §7, lo hace condicionando en $T_1=s$, que es más limpio.`]
    },
    {
      t: 'tabla', titulo: 'Cuál definición usar',
      cols: ['Si quieres…', 'Usa'],
      filas: [
        ['Simular, o hablar de esperas y del instante del $n$-ésimo evento', 'Def. 4.1 (constructiva)'],
        ['Calcular probabilidades con varios tiempos; probar que una suma o un adelgazamiento es Poisson', 'Def. 4.3 (incrementos)'],
        [r`Modelar desde cero («en un instante corto ocurre a lo más uno, con probabilidad $\approx\lambda h$»); generalizar a $\lambda(t)$`, 'Def. 4.2 (infinitesimal)']
      ]
    },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'reto', id: 'p5-d1', tipo: 'numero',
      md: r`En el incidente de Knight Capital (2012) llegaron del orden de $1500$ ejecuciones por segundo. Con $\lambda=1500$ y $h=1$ ms, ¿cuánto vale **exactamente** $P(N_h=1)$?`,
      respuesta: 1.5 * Math.exp(-1.5),
      trampas: [{ valor: 1.5, md: r`$\lambda h=1{,}5$ ni siquiera es una probabilidad: la aproximación $\lambda h$ solo sirve con $h\ll1/\lambda$. Calcula $\lambda he^{-\lambda h}$.` }],
      porque: r`$\lambda h=1{,}5$, así que $P(N_h=1)=1{,}5e^{-1{,}5}\approx0{,}3347$. Un milisegundo **no** es infinitesimal a esa tasa.`
    },
    {
      t: 'reto', id: 'p5-d2', tipo: 'numero',
      md: r`Con $\lambda=3$ y $h=0{,}01$, ¿cuánto vale aproximadamente $P(N_{t+h}-N_t=1)$ según la Def. 4.2?`,
      respuesta: 0.03, tol: 0.0006,
      porque: r`$\lambda h=0{,}03$ (el valor exacto, $0{,}03e^{-0{,}03}\approx0{,}0291$, difiere en $o(h)$).`
    },
    {
      t: 'reto', id: 'p5-d3', tipo: 'opcion',
      md: r`Para el proceso $\{2N_t\}$, ¿qué condición de la Def. 4.2 **falla**?`,
      opciones: [
        { md: r`$P(\text{incremento}\ge2\text{ en }h)=o(h)$` },
        { md: r`$N_0=0$`, no: r`$2N_0=0$: esa se cumple.` },
        { md: r`Incrementos independientes`, no: r`Multiplicar por $2$ no rompe la independencia de los incrementos.` },
        { md: r`Incrementos estacionarios`, no: r`La ley de $2(N_{t+s}-N_s)$ depende solo de $t$.` }
      ],
      correcta: 0,
      porque: r`Cada salto es de tamaño $2$: $P(\text{incremento}\ge2)=1-e^{-\lambda h}=\lambda h+o(h)$, que **no** es $o(h)$. (También falla $P(=1)=\lambda h+o(h)$: vale $0$.)`
    },
    {
      t: 'reto', id: 'p5-d4', tipo: 'numero',
      md: r`En $p_n'(t)=-\lambda p_n(t)+\lambda p_{n-1}(t)$ con $\lambda=2$, ¿cuánto vale $p_1'(0)$?`,
      respuesta: 2,
      pista: r`$p_1(0)=0$ y $p_0(0)=1$.`,
      porque: r`$p_1'(0)=-2\cdot0+2\cdot1=2=\lambda$: la tasa a la que se deja el $0$. Es la entrada $q_{01}$ del generador.`
    },
    {
      t: 'reto', id: 'p5-d5', tipo: 'vf',
      md: r`La Def. 4.3 necesita pedir aparte que los incrementos sean estacionarios.`,
      correcta: false,
      porque: r`Está implícito: $N_{t+s}-N_s\sim\text{Poisson}(\lambda t)$ no depende de $s$.`
    },
    {
      t: 'reto', id: 'p5-d6', tipo: 'matriz', nombres: ['0', '1', '2', '3'], generador: false,
      md: r`El Poisson es una cadena a tiempo continuo. Con $\lambda=2$, escribe el trozo $4\times4$ (estados $0$ a $3$) de su generador $Q$.`,
      respuesta: [[-2, 2, 0, 0], [0, -2, 2, 0], [0, 0, -2, 2], [0, 0, 0, -2]],
      pista: r`$q_{i,i+1}=\lambda$, $q_{ii}=-\lambda$ y el resto cero. (La última fila no suma cero porque cortamos la matriz: el $3$ también salta al $4$.)`,
      porque: r`$v_i=\lambda$ y $r_{i,i+1}=1$ en todo estado: $q_{i,i+1}=2$, $q_{ii}=-2$. La fila $3$ tiene su $2$ en la columna $4$, fuera del trozo.`
    },
    {
      t: 'reto', id: 'p5-d7', tipo: 'numero',
      md: r`(Rincón, ej. 111b.) Con $\lambda=2$, ¿cuánto vale $P(N_1=N_{2{,}5})$?`,
      respuesta: Math.exp(-3), tol: 5e-4,
      porque: r`Es que no haya eventos en $(1;2{,}5]$: $e^{-\lambda(2{,}5-1)}=e^{-3}\approx0{,}0498$.`
    }
  ]
};
