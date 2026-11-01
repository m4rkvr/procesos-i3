/* ============================================================
   content/relampago.js — el test relámpago: verdadero o falso

   Dieciséis afirmaciones, cada una con su porqué y la caja del formulario
   que la decide. En la arena hay reloj (8 minutos) y 5 XP por acierto
   nuevo; acertarlas todas en una ronda da un logro.
   ============================================================ */

const r = String.raw;

export const RELAMPAGO = [
  { id: 'rl-1', v: true, md: r`En una CMTC, el tiempo que la cadena permanece en un estado no absorbente es exponencial.`, porque: r`La propiedad de Markov obliga a la falta de memoria, y la única continua sin memoria es la exponencial (§5).`, caja: 'c-expo' },
  { id: 'rl-2', v: false, md: r`Si la media de permanencia en $i$ es $4$, entonces $v_i=4$.`, porque: r`$v_i=1/E(T_i)=1/4$.`, caja: 'c-expo' },
  { id: 'rl-3', v: false, md: r`En la cadena de saltos puede ser $r_{ii}>0$.`, porque: r`$r_{ii}=0$ siempre: un salto lleva a otro estado.`, caja: 'c-saltos' },
  { id: 'rl-4', v: true, md: r`Cada fila de un generador suma cero.`, porque: r`$\sum_jq_{ij}=-v_i+v_i\sum_{j\ne i}r_{ij}=0$ (§13).`, caja: 'c-filas' },
  { id: 'rl-5', v: false, md: r`Cada columna de un generador suma cero.`, porque: r`Son las filas. Por ejemplo, en el Ej 2 la primera columna suma $-2+2+0=0$, pero la segunda suma $1-3+0=-2$.`, caja: 'c-filas' },
  { id: 'rl-6', v: true, md: r`El mínimo de dos exponenciales independientes de tasas $1$ y $2$ es exponencial de tasa $3$.`, porque: r`$P(\min>t)=e^{-t}e^{-2t}=e^{-3t}$.`, caja: 'c-relojes' },
  { id: 'rl-7', v: false, md: r`En una central con dos líneas ocupadas, $v_2=\lambda+2\mu$.`, porque: r`Las llamadas que llegan se pierden y no cambian el estado: $v_2=2\mu$.`, caja: 'c-relojes' },
  { id: 'rl-8', v: true, md: r`El destino de un salto es independiente del tiempo que la cadena esperó antes de saltar.`, porque: r`Es parte de la construcción (§7), y es lo que permite sumar medias en el tiempo de un camino.`, caja: 'c-saltos' },
  { id: 'rl-9', v: true, md: r`Para $h$ pequeño, $P(X_h=j\mid X_0=i)\approx q_{ij}h$ si $j\ne i$.`, porque: r`$p_{ij}(h)=q_{ij}h+o(h)$ (Rincón, Prop. 5.5).`, caja: 'c-h' },
  { id: 'rl-10', v: false, md: r`Para $h$ pequeño, $P(X_h=i\mid X_0=i)\approx-v_ih$.`, porque: r`Falta el $1$: $p_{ii}(h)\approx1-v_ih$.`, caja: 'c-h' },
  { id: 'rl-11', v: true, md: r`Un estado con fila nula en $Q$ es absorbente.`, porque: r`$v_i=-q_{ii}=0$: la permanencia es infinita.`, caja: 'c-expo' },
  { id: 'rl-12', v: false, md: r`La ecuación backward es $\PP'(t)=\PP(t)Q$.`, porque: r`Esa es la forward. La backward pone $Q$ a la izquierda: $\PP'=Q\PP$.`, caja: 'c-kolm' },
  { id: 'rl-13', v: true, md: r`Con $S$ finito, $\PP(t)=e^{Qt}$.`, porque: r`Es la única solución de $\PP'=Q\PP$ con $\PP(0)=I$ (§17).`, caja: 'c-expm' },
  { id: 'rl-14', v: false, md: r`$I+tQ$ es una buena aproximación de $\PP(t)$ para todo $t$.`, porque: r`Solo para $t$ pequeño: con el canal de la ayudantía en $t=0{,}5$ da $p_{00}\approx-0{,}5$.`, caja: 'c-expm' },
  { id: 'rl-15', v: true, md: r`$0$ es valor propio de todo generador.`, porque: r`$Q\mathbf 1=0$ porque las filas suman cero.`, caja: 'c-expm' },
  { id: 'rl-16', v: true, md: r`En la cadena de dos estados, $p_{00}(t)$ y $p_{10}(t)$ tienen el mismo límite.`, porque: r`Ambas tienden a $b/(a+b)$: la cadena olvida el estado inicial (§18).`, caja: 'c-dos' }
];

export const RELAMPAGO_MERCADO = [
  { id: 'rm-1', v: true, md: r`Si $N_t$ es Poisson$(\lambda)$, entonces $E(N_t)=\operatorname{Var}(N_t)=\lambda t$.`, porque: r`$N_t\sim\text{Poisson}(\lambda t)$ (Prop. 4.1).`, caja: 'c-pp-poisson' },
  { id: 'rm-2', v: false, md: r`$W_n$, el instante del $n$-ésimo evento, es $\text{Poisson}(n/\lambda)$.`, porque: r`Es un **tiempo**: $W_n\sim\text{gama}(n,\lambda)$, de media $n/\lambda$.`, caja: 'c-pp-def' },
  { id: 'rm-3', v: true, md: r`$\{N_t\ge n\}=\{W_n\le t\}$.`, porque: r`Al tiempo $t$ van al menos $n$ si y solo si el $n$-ésimo ya ocurrió.`, caja: 'c-pp-def' },
  { id: 'rm-4', v: false, md: r`$N_1$ y $N_3$ son independientes.`, porque: r`$\operatorname{Cov}(N_1,N_3)=\lambda\ne0$. Los independientes son $N_1$ y $N_3-N_1$.`, caja: 'c-pp-incr' },
  { id: 'rm-5', v: true, md: r`$P(N_5=7\mid N_2=3)=P(N_3=4)$.`, porque: r`Es el incremento $N_5-N_2=4$, independiente de $N_2$ y con la ley de $N_3$.`, caja: 'c-pp-incr' },
  { id: 'rm-6', v: false, md: r`Si ya pasaron 30 minutos sin bloques, el próximo bloque llega antes que si recién empezara a esperar.`, porque: r`Sin memoria: lo que falta es $\exp(\lambda)$ siempre.`, caja: 'c-pp-reinicio' },
  { id: 'rm-7', v: true, md: r`El intervalo entre eventos que contiene a un instante fijo (grande) mide en promedio $2/\lambda$.`, porque: r`$1/\lambda$ hacia atrás y $1/\lambda$ hacia adelante: la paradoja de la inspección.`, caja: 'c-pp-reinicio' },
  { id: 'rm-8', v: true, md: r`La suma de dos procesos de Poisson independientes de tasas $2$ y $3$ es Poisson de tasa $5$.`, porque: r`Superposición (Rincón Ej. 4.3; apunte §9).`, caja: 'c-pp-suma' },
  { id: 'rm-9', v: false, md: r`Si cada orden es compra con probabilidad $p$, el número de compras y el de ventas en un minuto son dependientes.`, porque: r`Adelgazamiento: son Poisson **independientes**, de tasas $\lambda p$ y $\lambda(1-p)$.`, caja: 'c-pp-marcas' },
  { id: 'rm-10', v: false, md: r`$\{2N_t\}$ es un proceso de Poisson de parámetro $2\lambda$.`, porque: r`Salta de a dos. El que sí es Poisson$(2\lambda)$ es $\{N_{2t}\}$.`, caja: 'c-pp-equiv' },
  { id: 'rm-11', v: true, md: r`Dado $N_t=n$, las horas de los eventos no dependen de $\lambda$.`, porque: r`Son uniformes ordenadas: densidad $n!/t^n$ (Prop. 4.6).`, caja: 'c-pp-uniformes' },
  { id: 'rm-12', v: false, md: r`Dado $N_{10}=4$, $E(W_1\mid N_{10}=4)=10/4$.`, porque: r`Son $n+1$ tramos: $E(W_1\mid N_{10}=4)=10/5=2$.`, caja: 'c-pp-uniformes' },
  { id: 'rm-13', v: true, md: r`En un Poisson no homogéneo, $N_t\sim\text{Poisson}\big(\int_0^t\lambda(u)\,du\big)$.`, porque: r`Prop. 4.8.`, caja: 'c-pp-nohomo' },
  { id: 'rm-14', v: false, md: r`En un Poisson no homogéneo, los tiempos entre eventos son independientes.`, porque: r`$P(T_2>t\mid T_1=s)=e^{-(\Lambda(s+t)-\Lambda(s))}$ depende de $s$.`, caja: 'c-pp-nohomo' },
  { id: 'rm-15', v: false, md: r`En el Poisson compuesto, $\operatorname{Var}(X_t)=\lambda t\operatorname{Var}(Y)$.`, porque: r`Es $\lambda tE(Y^2)$: cuenta también la incertidumbre de cuántos saltos hay.`, caja: 'c-pp-compuesto' },
  { id: 'rm-16', v: true, md: r`El Poisson mixto tiene incrementos estacionarios pero, en general, no independientes.`, porque: r`$\operatorname{Cov}(X_t,X_{t+s}-X_t)=st\operatorname{Var}(\Lambda)$ (Prop. 4.12).`, caja: 'c-pp-mixto' }
];

export const RELAMPAGO_RIESGO = [
  { id: 'rr-1', v: true, md: r`En una cadena de Markov a tiempo continuo, las estancias en los estados no absorbentes son exponenciales.`, porque: r`Rincón, p. 147: es de Markov si y solo si lo son.`, caja: 'c-r-def' },
  { id: 'rr-2', v: false, md: r`En la notación de Rincón, $p_{ij}$ y $p_{ij}(t)$ son lo mismo.`, porque: r`$p_{ij}$ es la probabilidad de **salto**; $p_{ij}(t)$, la de **transición** en un tiempo $t$.`, caja: 'c-r-def' },
  { id: 'rr-3', v: true, md: r`$P_{t+s}=P_tP_s$ para todos $s,t\ge0$.`, porque: r`Chapman–Kolmogorov (Prop. 5.2).`, caja: 'c-r-ck' },
  { id: 'rr-4', v: true, md: r`Si $g_{ii}=0$, el estado $i$ es absorbente.`, porque: r`$\lambda_i=-g_{ii}=0$: la estancia es infinita.`, caja: 'c-r-g' },
  { id: 'rr-5', v: false, md: r`$p_{ij}=g_{ij}$ para $i\ne j$.`, porque: r`$p_{ij}=g_{ij}/\lambda_i=-g_{ij}/g_{ii}$: la tasa se divide por la tasa de salida.`, caja: 'c-r-g' },
  { id: 'rr-6', v: true, md: r`Para $h$ pequeño, $p_{ij}(h)\approx g_{ij}h$ si $i\ne j$.`, porque: r`Prop. 5.5.`, caja: 'c-r-g' },
  { id: 'rr-7', v: false, md: r`Las ecuaciones prospectivas de Kolmogorov se cumplen siempre.`, porque: r`Las que siempre valen son las retrospectivas; las prospectivas piden condiciones extra (con $S$ finito valen).`, caja: 'c-r-kolm' },
  { id: 'rr-8', v: true, md: r`En la ecuación retrospectiva $P'=GP$, el índice que se mueve es el del estado de partida.`, porque: r`$p_{ij}'=\sum_kg_{ik}p_{kj}$: se mira el primer intervalito, desde $i$.`, caja: 'c-r-kolm' },
  { id: 'rr-9', v: true, md: r`En la cadena de dos estados, $p_{00}(t)\to\mu/(\lambda+\mu)$.`, porque: r`El término $e^{-(\lambda+\mu)t}$ se apaga.`, caja: 'c-r-ejemplos' },
  { id: 'rr-10', v: false, md: r`En un nacimiento y muerte, la estancia en $i$ es $\exp(\lambda_i)$.`, porque: r`Compiten el nacimiento y la muerte: $\exp(\lambda_i+\mu_i)$.`, caja: 'c-r-nym' },
  { id: 'rr-11', v: true, md: r`En la cola M/M/1 con $\rho<1$, $P(X\ge n)=\rho^n$ en equilibrio.`, porque: r`$\sum_{k\ge n}(1-\rho)\rho^k=\rho^n$.`, caja: 'c-r-balance' },
  { id: 'rr-12', v: false, md: r`En el proceso de Yule, $E(X_t)$ crece linealmente en $t$.`, porque: r`$E(X_t)=ke^{\lambda t}$: exponencial.`, caja: 'c-r-yule' },
  { id: 'rr-13', v: true, md: r`En una muerte pura con $\mu_k=k\mu$ y $X_0=N$, el primer salto es $\exp(N\mu)$.`, porque: r`Con $N$ vivos, $N$ relojes de tasa $\mu$ compiten.`, caja: 'c-r-muerte' },
  { id: 'rr-14', v: true, md: r`Si el impago es absorbente y alcanzable desde todas las notas, todas las notas son transitorias.`, porque: r`Desde cada una se llega a D y de D no se vuelve: el tiempo en cada nota es acotado.`, caja: 'c-r-clases' },
  { id: 'rr-15', v: true, md: r`$\pi$ es estacionaria si y solo si $\pi G=0$.`, porque: r`Prop. 5.8.`, caja: 'c-r-pi' },
  { id: 'rr-16', v: false, md: r`La estacionaria de una cadena a tiempo continuo coincide siempre con la de su cadena de saltos.`, porque: r`$\pi_j\propto\psi_j/\lambda_j$: coinciden solo si todas las tasas de salida son iguales.`, caja: 'c-r-saltos' }
];

export const MINUTOS_RELAMPAGO = 8;
