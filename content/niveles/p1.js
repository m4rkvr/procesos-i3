/* ============================================================
   content/niveles/p1.js — Tick 1 · Contar es Poisson
   (Rincón Prop. 4.1–4.3, ej. 112–113; Alegría, «El proceso de Poisson» §6)
   ============================================================ */

const r = String.raw;

export default {
  id: 'p1',
  mundo: 'mercado',
  num: 1,
  titulo: 'Contar es Poisson',
  corto: 'Poisson(λt) e incrementos',
  bajada: r`El número de operaciones en una ventana de largo $t$ es Poisson de media $\lambda t$, y lo que pasa en ventanas disjuntas no se entera de lo otro.`,
  vineta: 'barras',
  apunte: 'Poisson §6',
  rincon: 'Prop. 4.1–4.3, pp. 117–120',
  bloques: [
    { t: 'h', txt: 'La distribución de N_t' },
    {
      t: 'res', id: 'prop-pp-poisson', kind: 'prop', rot: 'Prop. 4.1 · §6', nombre: r`$N_t\sim\text{Poisson}(\lambda t)$`, hot: true,
      hip: r`$\{N_t\}$ proceso de Poisson de parámetro $\lambda$; $t\ge0$.`,
      tes: r`Para $n=0,1,2,\dots$
$$P(N_t=n)=e^{-\lambda t}\frac{(\lambda t)^n}{n!}.$$
En consecuencia $E(N_t)=\operatorname{Var}(N_t)=\lambda t$, y $\lambda$ es el **número medio de eventos por unidad de tiempo**.`,
      sim: r`$N_t\sim\text{Poisson}(\lambda t),\quad E=\operatorname{Var}=\lambda t$`,
      idea: r`Media igual a varianza: la «firma» del Poisson. En datos reales, si la varianza de los conteos es mucho mayor que la media, el modelo no es Poisson homogéneo (tick 8).`,
      origen: 'apunte',
      demo: [
        { md: r`Para $n=0$: $P(N_t=0)=P(T_1>t)=e^{-\lambda t}$.`, por: 'ningún evento ⇔ la primera espera supera $t$' },
        { md: r`Para $n\ge1$, la igualdad $\{N_t\ge n\}=\{W_n\le t\}$ entrega
$$P(N_t=n)=P(W_n\le t)-P(W_{n+1}\le t).$$`, por: 'diferencia de colas' },
        { md: r`Integrando por partes la densidad $\text{gama}(n+1,\lambda)$:
$$P(W_{n+1}\le t)=\int_0^t\frac{\lambda^{n+1}s^n}{n!}e^{-\lambda s}ds=-e^{-\lambda t}\frac{(\lambda t)^n}{n!}+P(W_n\le t).$$`, por: r`partes, con $u=(\lambda s)^n/n!$` },
        { md: r`Restando: $P(N_t=n)=e^{-\lambda t}(\lambda t)^n/n!$, es decir, $N_t\sim\text{Poisson}(\lambda t)$, y por eso $E(N_t)=\operatorname{Var}(N_t)=\lambda t$.`, por: 'conclusión' }
      ],
      rincon: [r`Rincón (Prop. 4.1) hace lo mismo partiendo de la fórmula cerrada de la acumulada de la gama: $P(W_n\le t)=1-e^{-\lambda t}\sum_{k=0}^{n-1}(\lambda t)^k/k!$.`]
    },
    {
      t: 'reto', id: 'p1-predice', tipo: 'opcion', valor: 5,
      md: r`**Predice.** En la red de Bitcoin se minan en promedio $3$ bloques por media hora. ¿Cuál es la **varianza** del número de bloques en media hora?`,
      opciones: ['$3$', '$9$', r`$\sqrt3$`, r`$1/3$`],
      correcta: 0,
      porque: r`$N\sim\text{Poisson}(3)$: media y varianza valen $3$. En la figura, simula ventanas y mira cómo la varianza empírica se pega a la media.`
    },
    {
      t: 'fig', fig: 'conteos', id: 'fig-conteos', corto: 'Conteos',
      titulo: r`Cuenta ventanas de largo $t$: el histograma se vuelve Poisson$(\lambda t)$`,
      uso: r`Elige $\lambda$ y el largo $t$ de la ventana; simula 500 ventanas, construidas sumando esperas exponenciales.`,
      md: r`Cada ventana se arma **desde la definición**: se suman esperas $\exp(\lambda)$ hasta pasarse de $t$ y se cuenta cuántas cupieron. Las barras son las frecuencias; los puntos, $e^{-\lambda t}(\lambda t)^n/n!$. Abajo, la media y la varianza empíricas contra $\lambda t$.`
    },
    { t: 'h', txt: 'Incrementos: el reloj se reinicia' },
    {
      t: 'res', id: 'prop-pp-incrementos', kind: 'prop', rot: 'Prop. 4.2–4.3 · §6', nombre: 'Incrementos independientes y estacionarios', hot: true,
      hip: r`$\{N_t\}$ de Poisson$(\lambda)$; $0\le s<t$.`,
      tes: r`$N_t-N_s\sim\text{Poisson}(\lambda(t-s))$ y es independiente de $\{N_u:u\le s\}$. Por lo tanto el proceso:
- tiene **incrementos independientes** (en intervalos disjuntos) y **estacionarios** (la ley depende solo del largo);
- es **de Markov**, con probabilidades de transición
$$p_{ij}(t)=P(N_{s+t}=j\mid N_s=i)=e^{-\lambda t}\frac{(\lambda t)^{j-i}}{(j-i)!},\qquad j\ge i.$$`,
      sim: r`$N_t-N_s\sim\text{Poisson}(\lambda(t-s))\ \perp\ \{N_u\}_{u\le s}$`,
      idea: r`Desde cualquier instante fijo $s$, lo que viene es **otro proceso de Poisson** del mismo parámetro, que no se entera del pasado.`,
      origen: 'apunte',
      demo: [
        { md: r`Se fija $s\ge0$ y se supone $N_s=k$. El siguiente evento ocurre en $W_{k+1}$.`, por: 'condicionar' },
        { md: r`Por la pérdida de memoria, el tiempo residual $W_{k+1}-s$ es $\exp(\lambda)$ e independiente de lo ocurrido en $[0,s]$.`, por: 'sin memoria (tick 2)' },
        { md: r`Los interarribos posteriores, $T_{k+2},T_{k+3},\dots$, también son $\exp(\lambda)$ independientes. Entonces $\{N_{s+t}-N_s:t\ge0\}$ se construye con esperas iid $\exp(\lambda)$: es otro proceso de Poisson de parámetro $\lambda$, independiente de $\{N_u:u\le s\}$.`, por: 'Def. constructiva' },
        { md: r`En particular, los incrementos sobre intervalos disjuntos son independientes y $N_{t+s}-N_s\sim\text{Poisson}(\lambda t)$, por el tick anterior.`, por: 'Prop. 4.1' }
      ],
      rincon: [r`Rincón separa el resultado en la Prop. 4.2 (el incremento es Poisson, por probabilidad total sobre $X_s=k$) y la Prop. 4.3 (Markov, incrementos independientes y estacionarios, y la fórmula de $p_{ij}(t)$). Nota que $p_{ij}(t)=p_{0,j-i}(t)$: el proceso es estacionario también **en el espacio**.`]
    },
    {
      t: 'nota', tono: 'idea', titulo: 'La receta: partir en ventanas disjuntas',
      md: r`Toda probabilidad con varios tiempos se resuelve igual: reescribirla con **incrementos** sobre intervalos disjuntos y multiplicar. Por ejemplo,
$$P(N_1=3,\ N_2=6)=P(N_1=3)\,P(N_2-N_1=3)=P(N_1=3)^2,$$
porque «$N_2=6$ con $N_1=3$» es lo mismo que «$3$ eventos en $(1,2]$».`
    },
    {
      t: 'nota', tono: 'trampa', titulo: 'Dos condicionales que parecen iguales',
      md: r`$P(N_2=4\mid N_1=2)$ es **hacia adelante**: es $P(N_2-N_1=2)=P(N_1=2)$, por independencia. En cambio $P(N_1=0\mid N_3=4)$ es **hacia atrás**: sabiendo el total, $\lambda$ se va y queda una binomial (tick 4). No es $e^{-\lambda}$.`
    },
    {
      t: 'res', id: 'prop-pp-cov', kind: 'prop', rot: 'Rincón ej. 112', nombre: 'Covarianza',
      hip: r`$\{N_t\}$ de Poisson$(\lambda)$; $s,t\ge0$.`,
      tes: r`$\operatorname{Cov}(N_s,N_t)=\lambda\min(s,t)$.`,
      sim: r`$\operatorname{Cov}(N_s,N_t)=\lambda\,(s\wedge t)$`,
      origen: 'nuestra',
      demo: [
        { md: r`Si $s\le t$, escribir $N_t=N_s+(N_t-N_s)$.`, por: 'incrementos' },
        { md: r`$\operatorname{Cov}(N_s,N_t)=\operatorname{Var}(N_s)+\operatorname{Cov}(N_s,N_t-N_s)=\lambda s+0$.`, por: 'independencia del incremento' }
      ]
    },
    { t: 'jefe', jefe: 'j-mesa' },
    { t: 'jefe', jefe: 'j-ventanilla' },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'p',
      md: r`En una acción poco líquida, las órdenes de compra llegan como Poisson con $\lambda=2$ por minuto.`
    },
    {
      t: 'reto', id: 'p1-d1', tipo: 'numero',
      md: r`¿Cuántas órdenes se esperan en $5$ minutos?`,
      respuesta: 10,
      trampas: [{ valor: 2.5, md: r`Dividiste. La media de $N_t$ es $\lambda t=2\cdot5$.` }],
      porque: r`$E(N_5)=\lambda\cdot5=10$.`
    },
    {
      t: 'reto', id: 'p1-d2', tipo: 'numero',
      md: r`¿Cuál es la probabilidad de exactamente $2$ órdenes en un minuto?`,
      respuesta: 2 * Math.exp(-2),
      trampas: [{ valor: 4 * Math.exp(-2), md: r`Falta dividir por $2!$: $e^{-2}2^2/2!$.` }],
      porque: r`$P(N_1=2)=e^{-2}\frac{2^2}{2!}=2e^{-2}\approx0{,}2707$.`
    },
    {
      t: 'reto', id: 'p1-d3', tipo: 'numero',
      md: r`¿Cuál es $P(N_1=1,\ N_3=4)$?`,
      respuesta: 2 * Math.exp(-2) * Math.exp(-4) * 64 / 6,
      trampas: [{ valor: 2 * Math.exp(-2) * Math.exp(-6) * Math.pow(6, 4) / 24, md: r`Multiplicaste $P(N_1=1)P(N_3=4)$, pero esos eventos no son independientes. Usa el incremento $N_3-N_1$.` }],
      pista: r`«$N_1=1$ y $N_3=4$» $=$ «$N_1=1$ y $3$ órdenes en $(1,3]$», un intervalo de largo $2$.`,
      porque: r`$P(N_1=1)\,P(N_3-N_1=3)=2e^{-2}\cdot e^{-4}\frac{4^3}{3!}\approx0{,}2707\cdot0{,}1954\approx0{,}0529$.`
    },
    {
      t: 'reto', id: 'p1-d4', tipo: 'numero',
      md: r`¿Cuánto vale $\operatorname{Cov}(N_2,N_5)$?`,
      respuesta: 4,
      trampas: [{ valor: 10, md: r`Va el **mínimo** de los tiempos: $\lambda\min(2,5)$.` }],
      porque: r`$\operatorname{Cov}(N_2,N_5)=\lambda\min(2,5)=2\cdot2=4$.`
    },
    {
      t: 'reto', id: 'p1-d5', tipo: 'numero',
      md: r`¿Cuál es la probabilidad de que entre el minuto $1$ y el minuto $3$ no llegue ninguna orden?`,
      respuesta: Math.exp(-4), tol: 2e-4,
      trampas: [{ valor: Math.exp(-6), md: r`El intervalo $(1,3]$ mide $2$, no $3$.` }],
      porque: r`$N_3-N_1\sim\text{Poisson}(2\cdot2)$, así que $P(N_3-N_1=0)=e^{-4}\approx0{,}0183$.`
    },
    {
      t: 'reto', id: 'p1-d6', tipo: 'vf',
      md: r`$N_1$ y $N_2$ son independientes.`,
      correcta: false,
      porque: r`$N_2$ **contiene** a $N_1$: $\operatorname{Cov}(N_1,N_2)=\lambda\cdot1=2\ne0$. Los independientes son los **incrementos** $N_1$ y $N_2-N_1$.`
    },
    {
      t: 'reto', id: 'p1-d7', tipo: 'numero',
      md: r`(Rincón, ej. 113.) ¿Cuál es la probabilidad de que $N_1$ sea **par**? (El $0$ es par.)`,
      respuesta: (1 + Math.exp(-4)) / 2,
      pista: r`$\sum_{k\text{ par}}\frac{x^k}{k!}=\cosh x=\frac{e^x+e^{-x}}2$.`,
      porque: r`$P(N_1\text{ par})=e^{-2}\cosh2=e^{-2}\frac{e^2+e^{-2}}2=\frac{1+e^{-4}}2\approx0{,}5092$. Un poco más que $1/2$, gracias al cero.`
    }
  ]
};
