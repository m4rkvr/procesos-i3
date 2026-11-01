/* ============================================================
   content/niveles/p4.js — Tick 4 · ¿Dónde cayeron las operaciones?
   (Rincón Prop. 4.4 y 4.6, ej. 105, 124, 130–133;
    Alegría, «El proceso de Poisson» §8)
   ============================================================ */

const r = String.raw;

export default {
  id: 'p4',
  mundo: 'mercado',
  num: 4,
  titulo: '¿Dónde cayeron las operaciones?',
  corto: 'Condicionar en el total',
  bajada: r`Si sabes cuántas operaciones hubo en la sesión, sus horas son uniformes ordenadas y $\lambda$ desaparece. Así se arma la hipótesis nula de una auditoría.`,
  vineta: 'puntos',
  apunte: 'Poisson §8',
  rincon: 'Prop. 4.4 y 4.6, pp. 122–125',
  bloques: [
    { t: 'h', txt: 'Sabiendo el total' },
    {
      t: 'res', id: 'prop-pp-binomial', kind: 'prop', rot: 'Prop. 4.4 · ej. 131, 133', nombre: 'Cuántos cayeron en un subintervalo', hot: true,
      hip: r`$0\le s\le t$; $0\le k\le n$.`,
      tes: r`$$P(N_s=k\mid N_t=n)=\binom nk\Big(\frac st\Big)^k\Big(1-\frac st\Big)^{n-k}.$$
Más en general, dado $N_t=n$, el número de eventos en un subintervalo de largo $\ell$ es $\text{bin}(n,\ell/t)$.`,
      sim: r`$N_s\mid(N_t=n)\sim\text{bin}(n,s/t)$`,
      idea: r`Cada uno de los $n$ eventos «elige» su hora al azar en $[0,t]$; cae en el subintervalo con probabilidad igual a su fracción del largo.`,
      origen: 'rincon',
      demo: [
        { md: r`$P(N_s=k\mid N_t=n)=\dfrac{P(N_s=k,\ N_t-N_s=n-k)}{P(N_t=n)}=\dfrac{P(N_s=k)\,P(N_{t-s}=n-k)}{P(N_t=n)}$.`, por: 'incrementos independientes y estacionarios' },
        { md: r`$=\dfrac{e^{-\lambda s}\frac{(\lambda s)^k}{k!}\,e^{-\lambda(t-s)}\frac{(\lambda(t-s))^{n-k}}{(n-k)!}}{e^{-\lambda t}\frac{(\lambda t)^n}{n!}}=\binom nk\frac{s^k(t-s)^{n-k}}{t^n}$. Las $e$ y las $\lambda$ se cancelan.`, por: 'simplificar' }
      ]
    },
    {
      t: 'res', id: 'prop-pp-uniformes', kind: 'prop', rot: 'Prop. 4.6 · §8', nombre: 'Las horas son uniformes ordenadas', hot: true,
      hip: r`$\{N_t\}$ de Poisson$(\lambda)$; se condiciona en $\{N_t=n\}$.`,
      tes: r`Los instantes de ocurrencia $W_1<\cdots<W_n$ se distribuyen como el **ordenamiento creciente** de $n$ variables independientes $\text{unif}(0,t)$:
$$f_{W_1,\dots,W_n\mid N_t=n}(w_1,\dots,w_n)=\frac{n!}{t^n},\qquad0<w_1<\cdots<w_n<t.$$`,
      sim: r`$(W_1,\dots,W_n)\mid(N_t=n)\overset d=(U_{(1)},\dots,U_{(n)})$`,
      idea: r`La densidad condicional **no depende de los $w_i$ ni de $\lambda$**: todos los acomodos son igual de probables.`,
      origen: 'apunte',
      demo: [
        { md: r`Se fija $0<w_1<\cdots<w_n<t$. Que los primeros $n$ saltos ocurran en esos instantes y que no haya otros antes de $t$ equivale a que los interarribos valgan $w_1,\ w_2-w_1,\dots,w_n-w_{n-1}$ y a que el siguiente supere $t-w_n$.`, por: 'traducir a esperas' },
        { md: r`Como los $T_i$ son $\exp(\lambda)$ independientes, la densidad conjunta de $(T_1,\dots,T_n)$ en esos valores es
$$\lambda^ne^{-\lambda w_1}e^{-\lambda(w_2-w_1)}\cdots e^{-\lambda(w_n-w_{n-1})}=\lambda^ne^{-\lambda w_n},$$
porque los exponentes se cancelan telescópicamente; además $P(T_{n+1}>t-w_n)=e^{-\lambda(t-w_n)}$.`, por: 'independencia' },
        { md: r`El cambio de variables de los interarribos a los tiempos de salto tiene jacobiano uno, así que la densidad conjunta de $(W_1,\dots,W_n)$ sobre $\{N_t=n\}$ es $\lambda^ne^{-\lambda w_n}e^{-\lambda(t-w_n)}=\lambda^ne^{-\lambda t}$, que no depende de los $w_i$.`, por: 'jacobiano 1' },
        { md: r`Dividiendo por $P(N_t=n)=e^{-\lambda t}(\lambda t)^n/n!$ queda $n!/t^n$, que es la densidad del ordenamiento de $n$ uniformes en $(0,t)$: $n$ uniformes independientes tienen densidad $1/t^n$ y hay $n!$ ordenaciones que dan el mismo vector ordenado.`, por: 'estadísticos de orden' }
      ],
      rincon: [r`Rincón (Prop. 4.6) deriva la misma densidad derivando $n$ veces $P(W_1\le w_1,\dots,W_n\le w_n\mid X_t=n)$; la del apunte, por interarribos, es más corta.`]
    },
    {
      t: 'p', fuente: 'Alegría · Poisson §8',
      md: r`Esto entrega un método simple de simulación. Se genera $N_t\sim\text{Poisson}(\lambda t)$ y, si $N_t=n$, se generan $n$ valores $\text{Unif}(0,t)$ y se ordenan.`
    },
    {
      t: 'reto', id: 'p4-predice', tipo: 'opcion', valor: 5,
      md: r`**Predice.** En una sesión de $6{,}5$ horas hubo exactamente $4$ operaciones en bloque. ¿Dónde esperas la **primera**, en promedio?`,
      opciones: [r`A las $6{,}5/5=1{,}3$ horas de la apertura`, r`A las $6{,}5/4\approx1{,}6$ horas`, r`Depende de $\lambda$: en $1/\lambda$`],
      correcta: 0,
      porque: r`Las $4$ horas son uniformes ordenadas: parten la sesión en $5$ tramos de largo medio $6{,}5/5$. La primera cae en promedio a $1{,}3$ horas. Y $\lambda$ no aparece: ya se sabe cuántas hubo.`
    },
    {
      t: 'fig', fig: 'uniformes', id: 'fig-uniformes', corto: 'Uniformes',
      titulo: r`Sesiones con exactamente $n$ operaciones: sus horas son uniformes ordenadas`,
      uso: r`Elige $n$ y $k$. Se simulan sesiones de Poisson de verdad y se guardan solo las que tuvieron $n$ operaciones.`,
      md: r`Arriba, algunas de esas sesiones: sus $n$ marcas están desparramadas sin preferencia. Abajo, el histograma de la hora de la $k$-ésima, $W_k$, contra la densidad $\frac{n!}{(k-1)!(n-k)!}\frac{s^{k-1}(t-s)^{n-k}}{t^n}$ (una beta reescalada), con su media $kt/(n+1)$. Cambia $\lambda$: el histograma no se mueve.`
    },
    {
      t: 'res', id: 'prop-pp-wk', kind: 'prop', rot: 'Rincón ej. 124, 130, 132', nombre: r`La hora del $k$-ésimo, sabiendo el total`,
      hip: r`$N_t=n$, $1\le k\le n$.`,
      tes: r`$$f_{W_k\mid N_t=n}(s)=\frac{n!}{(k-1)!\,(n-k)!}\,\frac{s^{k-1}(t-s)^{n-k}}{t^n},\qquad0<s<t;$$
es decir, $W_k/t\sim\text{beta}(k,n-k+1)$, con $E(W_k\mid N_t=n)=\dfrac{kt}{n+1}$. Con $n=1$ el único salto es **uniforme** en $(0,t)$, y lo mismo pasa en cualquier intervalo $(s,s+t]$ con un solo salto.`,
      sim: r`$E(W_k\mid N_t=n)=\dfrac{k\,t}{n+1}$`,
      origen: 'nuestra',
      demo: [
        { md: r`$W_k$ es el $k$-ésimo de $n$ uniformes en $(0,t)$. Para que caiga en $(s,s+ds)$: uno de los $n$ cae ahí ($n$ formas, prob. $ds/t$), $k-1$ de los restantes caen antes de $s$ y $n-k$ después: $\binom{n-1}{k-1}(s/t)^{k-1}(1-s/t)^{n-k}$.`, por: 'estadístico de orden' },
        { md: r`Multiplicando: $n\binom{n-1}{k-1}\frac{s^{k-1}(t-s)^{n-k}}{t^n}\,ds$, que es la fórmula. Con $u=s/t$ es la densidad $\text{beta}(k,n-k+1)$, de media $k/(n+1)$.`, por: 'reescalar' }
      ]
    },
    {
      t: 'nota', tono: 'idea', titulo: 'La auditoría: por qué importa que λ desaparezca',
      md: r`Un regulador sospecha que alguien operó con información privilegiada: hubo varias operaciones grandes justo antes de un anuncio. La hipótesis nula es «llegan como Poisson, sin relación con el anuncio». Como **dado el número** las horas son uniformes, la probabilidad de que se amontonen en la última hora no depende de la tasa, que nadie conoce: basta contar y comparar con la uniforme. Es el [[jefe:j-auditor|jefe de este tick]].`
    },
    {
      t: 'nota', tono: 'trampa', titulo: 'Condicionar cambia todo',
      md: r`Sin condición, $E(W_k)=k/\lambda$. Sabiendo $N_t=n$, es $kt/(n+1)$: no depende de $\lambda$. Y dado $N_t=n$ los $W_k$ **no** son independientes ni las esperas exponenciales.`
    },
    { t: 'jefe', jefe: 'j-auditor' },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'reto', id: 'p4-d1', tipo: 'numero',
      md: r`En $4$ horas de rueda hubo $3$ operaciones en bloque. ¿Probabilidad de que exactamente una haya ocurrido en la primera hora?`,
      respuesta: 3 * 0.25 * 0.75 * 0.75,
      trampas: [{ valor: 0.25, md: r`Esa es la probabilidad para **una** operación. Son $3$: binomial.` }],
      porque: r`$N_1\mid(N_4=3)\sim\text{bin}(3,1/4)$: $3\cdot\frac14\cdot(\frac34)^2=\frac{27}{64}\approx0{,}4219$.`
    },
    {
      t: 'reto', id: 'p4-d2', tipo: 'numero',
      md: r`En $10$ segundos hubo exactamente una orden. ¿Probabilidad de que haya llegado en los últimos $2$ segundos?`,
      respuesta: 0.2,
      porque: r`Un solo salto es uniforme en $(0,10)$: $2/10=0{,}2$.`
    },
    {
      t: 'reto', id: 'p4-d3', tipo: 'numero', unidad: 'h',
      md: r`En $6$ horas hubo $5$ eventos. ¿Cuánto vale $E(W_2\mid N_6=5)$?`,
      respuesta: 2,
      trampas: [{ valor: 2.4, md: r`Dividiste por $n=5$: son $n+1=6$ tramos.` }],
      porque: r`$kt/(n+1)=2\cdot6/6=2$ horas.`
    },
    {
      t: 'reto', id: 'p4-d4', tipo: 'numero',
      md: r`En una hora se minaron $3$ bloques. ¿Probabilidad de que los tres hayan sido en la primera media hora?`,
      respuesta: 1 / 8,
      porque: r`Cada uno cae en la primera mitad con probabilidad $1/2$, independientemente: $(1/2)^3=1/8$.`
    },
    {
      t: 'reto', id: 'p4-d5', tipo: 'numero',
      md: r`(Rincón, ej. 105d.) Con $\lambda=2$, ¿cuánto vale $E(W_7\mid N_2=3)$?`,
      respuesta: 4,
      trampas: [{ valor: 3.5, md: r`Eso es $E(W_7)=7/\lambda$, sin la condición. Sabes que en $t=2$ van $3$: faltan $4$ esperas desde ahí.` }],
      pista: r`Dado $N_2=3$, el proceso se reinicia en $t=2$ y faltan $4$ eventos.`,
      porque: r`$W_7=2+(\text{tiempo de }4\text{ eventos más})$: $E=2+4/\lambda=2+2=4$.`
    },
    {
      t: 'reto', id: 'p4-d6', tipo: 'numero',
      md: r`(Rincón, ej. 105e.) Con $\lambda=2$, ¿cuánto vale $E(W_7\mid W_5=4)$?`,
      respuesta: 5,
      porque: r`Desde $W_5=4$ faltan dos esperas $\exp(2)$ independientes de lo anterior: $4+2/2=5$.`
    },
    {
      t: 'reto', id: 'p4-d7', tipo: 'vf',
      md: r`Dado $N_t=n$, la distribución condicional de los tiempos de salto depende de $\lambda$.`,
      correcta: false,
      porque: r`La densidad condicional es $n!/t^n$: no hay $\lambda$. Por eso la auditoría no necesita conocer la tasa.`
    }
  ]
};
