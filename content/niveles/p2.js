/* ============================================================
   content/niveles/p2.js — Tick 2 · La paradoja del bloque
   (Rincón pp. 117–121: pérdida de memoria, Ej. 4.1–4.2, ej. 104, 114, 116;
    Alegría, «El proceso de Poisson» §5)
   ============================================================ */

const r = String.raw;

export default {
  id: 'p2',
  mundo: 'mercado',
  num: 2,
  titulo: 'La paradoja del bloque',
  corto: 'Sin memoria y tiempos al azar',
  bajada: r`Esperar no acerca el próximo bloque. Y si llegas en un instante cualquiera, caes en un intervalo que dura el doble de lo normal.`,
  vineta: 'parada',
  apunte: 'Poisson §5',
  rincon: 'pp. 117–121, Ej. 4.1–4.2',
  bloques: [
    { t: 'h', txt: 'La pérdida de memoria' },
    {
      t: 'p', fuente: 'Alegría · Poisson §5',
      md: r`La llegada de autobuses a una estación se modela mediante un proceso de Poisson de parámetro $\lambda$, de modo que el tiempo $T$ entre dos llegadas consecutivas es $\exp(\lambda)$. La pérdida de memoria de la exponencial establece que
$$P(T>s+t\mid T>s)=P(T>t).$$
Así, quien ya esperó $s$ minutos tiene la misma probabilidad de esperar más de $t$ minutos adicionales que alguien que acaba de llegar a la estación.`
    },
    {
      t: 'res', id: 'prop-pp-reinicio', kind: 'prop', rot: 'Rincón p. 118 · ej. 114', nombre: 'El proceso se reinicia en cualquier instante fijo', hot: true,
      hip: r`$\{N_t\}$ de Poisson$(\lambda)$; $s\ge0$ fijo.`,
      tes: r`$\{N_{s+t}-N_s:t\ge0\}$ es otro proceso de Poisson de parámetro $\lambda$, independiente de $\{N_u:u\le s\}$. En particular, la espera desde $s$ hasta el siguiente evento, $W_{N_s+1}-s$, es $\exp(\lambda)$ **sin importar cuánto llevaba esperando** el proceso en $s$.`,
      sim: r`$W_{N_s+1}-s\sim\exp(\lambda)$`,
      idea: r`Llevar 30 minutos sin bloque no lo acerca: lo que falta sigue siendo $\exp(\lambda)$.`,
      rincon: [r`Rincón (Ej. 4.1) lo cuenta con el autobús y lo ilustra con la Figura 4.3: a partir de $s$, todos los tiempos de interarribo, **incluido el primero**, siguen siendo $\exp(\lambda)$.`]
    },
    {
      t: 'res', id: 'prop-pp-azar', kind: 'prop', rot: 'Rincón Ej. 4.2', nombre: 'También en un instante al azar independiente',
      hip: r`$S\ge0$ variable aleatoria **independiente** del proceso, con distribución $F$.`,
      tes: r`Para todo $t\ge0$, $N_{S+t}-N_S\sim\text{Poisson}(\lambda t)$.`,
      sim: r`$N_{S+t}-N_S\sim\text{Poisson}(\lambda t)$`,
      origen: 'rincon',
      demo: [
        { md: r`$P(N_{S+t}-N_S=k)=\int_0^\infty P(N_{s+t}-N_s=k\mid S=s)\,dF(s)$.`, por: 'probabilidad total' },
        { md: r`Por la independencia de $S$ y el proceso, la condicional es $P(N_{s+t}-N_s=k)=P(N_t=k)$, que no depende de $s$.`, por: 'incrementos estacionarios' },
        { md: r`Queda $\int_0^\infty P(N_t=k)\,dF(s)=P(N_t=k)$.`, por: r`$\int dF=1$` }
      ],
      notas: [{ titulo: 'Ojo', md: r`La independencia es esencial: si $S=W_3$ (un instante **elegido por** el proceso) la conclusión sigue valiendo por otra razón, pero si $S$ fuera «un segundo antes del próximo evento», el incremento $N_{S+1}-N_S$ sería $\ge1$ seguro: no sería Poisson.` }]
    },
    { t: 'h', txt: 'La paradoja de la inspección' },
    {
      t: 'reto', id: 'p2-predice', tipo: 'opcion', valor: 5,
      md: r`**Predice.** En Bitcoin pasa en promedio un bloque cada $10$ minutos. Envías una transacción en un instante cualquiera. ¿Cuánto esperas, en promedio, hasta el siguiente bloque?`,
      opciones: ['$5$ minutos: la mitad del intervalo', '$10$ minutos', '$20$ minutos'],
      correcta: 1,
      porque: r`$10$ minutos: desde un instante fijo, lo que falta es $\exp(1/10)$. El «sentido común» dice $5$ (la mitad de un intervalo típico), pero no caíste en un intervalo típico: los largos atrapan más instantes. Compruébalo en la figura.`
    },
    {
      t: 'fig', fig: 'inspeccion', id: 'fig-inspeccion', corto: 'Inspección',
      titulo: r`Caer al azar en la cinta de bloques: el intervalo que te toca es más largo`,
      uso: r`Lanza transacciones en instantes al azar y mira en qué intervalo caen. Compara su largo medio con el de un intervalo cualquiera.`,
      md: r`La cinta muestra bloques de Bitcoin con $\lambda=1/10$ por minuto. Cada flecha es una transacción enviada en un instante uniforme; se resalta el intervalo donde cayó. Un intervalo dura en promedio $10$ minutos, pero **el que contiene a la flecha** dura cerca de $20$: los intervalos largos son blancos más grandes. La espera hasta el bloque siguiente promedia $10$, y el tiempo desde el anterior, otros $10$.`
    },
    {
      t: 'res', id: 'extra-inspeccion', kind: 'extra', rot: 'Extra', nombre: 'El intervalo que contiene a un instante fijo',
      hip: r`$\{N_t\}$ de Poisson$(\lambda)$; $t>0$ fijo. $A_t=t-W_{N_t}$ (lo que ya pasó desde el último evento; $W_0=0$) y $R_t=W_{N_t+1}-t$ (lo que falta).`,
      tes: r`$R_t\sim\exp(\lambda)$; $A_t$ tiene $P(A_t>a)=e^{-\lambda a}$ para $a<t$ (y $A_t\le t$); son independientes, y el intervalo que contiene a $t$ mide en promedio
$$E(A_t+R_t)=\frac1\lambda+\frac{1-e^{-\lambda t}}\lambda\ \xrightarrow[t\to\infty]{}\ \frac2\lambda.$$`,
      sim: r`$E(\text{intervalo que contiene a }t)\to2/\lambda$`,
      idea: r`Muestreo **sesgado por tamaño**: escoger un instante al azar privilegia los intervalos largos.`,
      origen: 'extension',
      demo: [
        { md: r`$R_t\sim\exp(\lambda)$ es el reinicio en el instante fijo $t$.`, por: 'reinicio' },
        { md: r`Para $0\le a<t$: $\{A_t>a\}=\{$ningún evento en $(t-a,t]\}=\{N_t-N_{t-a}=0\}$, de probabilidad $e^{-\lambda a}$. Es un evento sobre $(t-a,t]$, y $R_t$ depende de lo que pasa después de $t$: independientes.`, por: 'incrementos independientes' },
        { md: r`$E(A_t)=\int_0^tP(A_t>a)\,da=\frac{1-e^{-\lambda t}}\lambda$, y sumando $E(R_t)=1/\lambda$ queda la fórmula. Para $t$ grande, $2/\lambda$: el doble de un intervalo típico.`, por: r`$E(X)=\int P(X>a)\,da$` }
      ],
      rincon: [r`No está en Rincón ni en el apunte con este nombre; es la otra cara del Ej. 4.1 (el autobús) y vuelve en el cap. 6 de Rincón (procesos de renovación) como **paradoja de la inspección**.`]
    },
    {
      t: 'nota', tono: 'idea', titulo: 'Dónde aparece en finanzas',
      md: r`Si un algoritmo **muestrea** el mercado a horas fijas (cada 5 minutos, por ejemplo), los intervalos entre operaciones que ve son sistemáticamente más largos que los reales. Es una fuente clásica de sesgo al estimar la liquidez con datos muestreados.`
    },
    { t: 'h', txt: 'Contar hasta un instante al azar' },
    {
      t: 'res', id: 'prop-pp-ntau', kind: 'prop', rot: 'Rincón ej. 104, 116', nombre: r`$N$ evaluado en un tiempo aleatorio`, hot: true,
      hip: r`$\tau\ge0$ independiente del proceso, con media y varianza finitas.`,
      tes: r`$E(N_\tau)=\lambda E(\tau)$ y $\operatorname{Var}(N_\tau)=\lambda E(\tau)+\lambda^2\operatorname{Var}(\tau)$. Si $\tau\sim\exp(\theta)$, $N_\tau$ es **geométrica**:
$$P(N_\tau=k)=\frac\theta{\lambda+\theta}\Big(\frac\lambda{\lambda+\theta}\Big)^k,\qquad k=0,1,\dots$$`,
      sim: r`$E(N_\tau\mid\tau)=\lambda\tau,\quad\operatorname{Var}(N_\tau\mid\tau)=\lambda\tau$`,
      idea: r`Condicionar en $\tau$: dentro, todo es Poisson$(\lambda\tau)$; afuera, se promedia sobre $\tau$.`,
      origen: 'nuestra',
      demo: [
        { md: r`Dado $\tau=t$, $N_\tau=N_t\sim\text{Poisson}(\lambda t)$ por la independencia. Así $E(N_\tau\mid\tau)=\lambda\tau$ y $\operatorname{Var}(N_\tau\mid\tau)=\lambda\tau$.`, por: 'condicionar' },
        { md: r`$E(N_\tau)=E(\lambda\tau)=\lambda E(\tau)$; $\operatorname{Var}(N_\tau)=E(\lambda\tau)+\operatorname{Var}(\lambda\tau)=\lambda E(\tau)+\lambda^2\operatorname{Var}(\tau)$.`, por: 'esperanza y varianza totales' },
        { md: r`Si $\tau\sim\exp(\theta)$: $P(N_\tau=k)=\int_0^\infty e^{-\lambda t}\frac{(\lambda t)^k}{k!}\theta e^{-\theta t}dt=\frac{\theta\lambda^k}{k!}\cdot\frac{k!}{(\lambda+\theta)^{k+1}}$, que es la geométrica.`, por: r`$\int_0^\infty t^ke^{-ct}dt=k!/c^{k+1}$` },
        { md: r`Otra lectura: corren dos relojes, el del próximo evento ($\lambda$) y el de $\tau$ ($\theta$). Cada vez gana el evento con probabilidad $\lambda/(\lambda+\theta)$ y, por falta de memoria, la carrera se repite igual: el número de eventos antes de $\tau$ es el número de «éxitos» antes del primer «fracaso».`, por: 'relojes que compiten' }
      ]
    },
    {
      t: 'nota', tono: 'idea', titulo: 'La noticia y las órdenes',
      md: r`Las órdenes llegan a tasa $\lambda$; una noticia que mueve el precio llega en un tiempo $\exp(\theta)$. ¿Cuántas órdenes alcanzan a entrar **antes** de la noticia, al precio viejo? Una geométrica. Con $\lambda=9$ por minuto y una noticia esperada en un minuto ($\theta=1$), la probabilidad de que no entre ninguna es $1/10$.`
    },
    { t: 'jefe', jefe: 'j-bloques' },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'reto', id: 'p2-d1', tipo: 'numero',
      md: r`Bitcoin: un bloque cada $10$ minutos en promedio. Llevas $15$ minutos sin ver un bloque. ¿Cuál es la probabilidad de esperar **más de $10$ minutos adicionales**?`,
      respuesta: Math.exp(-1),
      trampas: [{ valor: Math.exp(-2.5), md: r`Eso es $P(T>25)$: la condición no se ignora. Sin memoria, vale $P(T>10)$.` }],
      porque: r`$P(T>25\mid T>15)=P(T>10)=e^{-10/10}=e^{-1}\approx0{,}3679$. Los $15$ minutos ya esperados no cuentan.`
    },
    {
      t: 'reto', id: 'p2-d2', tipo: 'numero', unidad: 'min',
      md: r`Con la misma red ($\lambda=1/10$ por minuto) y un instante $t$ muy grande, ¿cuánto mide en promedio el intervalo entre bloques que contiene a $t$?`,
      respuesta: 20,
      trampas: [{ valor: 10, md: r`Ese es un intervalo **cualquiera**. El que contiene a $t$ está sesgado hacia los largos: $1/\lambda$ hacia atrás y $1/\lambda$ hacia adelante.` }],
      porque: r`$E(A_t+R_t)\to2/\lambda=20$ minutos.`
    },
    {
      t: 'reto', id: 'p2-d3', tipo: 'numero',
      md: r`(Rincón, ej. 104.) Los pasajeros llegan como Poisson con $\lambda=2$ y el bus llega en $\tau\sim\text{unif}(0,1)$, independiente. ¿Cuánto vale $E(N_\tau)$?`,
      respuesta: 1,
      porque: r`$E(N_\tau)=\lambda E(\tau)=2\cdot\frac12=1$.`
    },
    {
      t: 'reto', id: 'p2-d4', tipo: 'numero',
      md: r`Mismo caso. ¿Cuánto vale $\operatorname{Var}(N_\tau)$?`,
      respuesta: 4 / 3,
      trampas: [{ valor: 1, md: r`Eso sería si $\tau$ fuera fijo en $1/2$. La incertidumbre de $\tau$ agrega $\lambda^2\operatorname{Var}(\tau)$.` }],
      pista: r`$\operatorname{Var}(\tau)=1/12$ para la uniforme en $(0,1)$.`,
      porque: r`$\lambda E(\tau)+\lambda^2\operatorname{Var}(\tau)=1+4\cdot\frac1{12}=\frac43$.`
    },
    {
      t: 'reto', id: 'p2-d5', tipo: 'numero',
      md: r`(Rincón, ej. 116, con disfraz.) Órdenes a $\lambda=9$ por minuto; la noticia llega en $\tau\sim\exp(1)$. ¿Probabilidad de que **ninguna** orden entre antes de la noticia?`,
      respuesta: 0.1,
      trampas: [{ valor: 0.9, md: r`Esa es la probabilidad de que la primera orden le gane a la noticia.` }],
      porque: r`$P(N_\tau=0)=\frac\theta{\lambda+\theta}=\frac1{10}$: la noticia le gana a la primera orden.`
    },
    {
      t: 'reto', id: 'p2-d6', tipo: 'numero',
      md: r`Mismo caso. ¿Cuántas órdenes entran en promedio antes de la noticia?`,
      respuesta: 9,
      porque: r`$E(N_\tau)=\lambda E(\tau)=9\cdot1=9$. (También es la media de la geométrica: $\frac{\lambda/(\lambda+\theta)}{\theta/(\lambda+\theta)}=\lambda/\theta$.)`
    },
    {
      t: 'reto', id: 'p2-d7', tipo: 'vf',
      md: r`Si llevas media hora sin ver un bloque de Bitcoin, el próximo está «más cerca» que si recién empezaras a esperar.`,
      correcta: false,
      porque: r`Esa es la falacia del jugador en tiempo continuo. Lo que falta es $\exp(\lambda)$ siempre. (En la red real la tasa cambia algo con la potencia de cómputo, pero eso es otro modelo: el no homogéneo del tick 6.)`
    }
  ]
};
