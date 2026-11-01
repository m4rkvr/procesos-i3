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

export const MINUTOS_RELAMPAGO = 8;
