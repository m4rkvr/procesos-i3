/* ============================================================
   content/niveles/n6.js — Estado 6 · La exponencial de una matriz  (Alegría §17)
   ============================================================ */

const r = String.raw;

export default {
  id: 'n6',
  num: 6,
  titulo: 'La exponencial de una matriz',
  corto: 'Solución matricial',
  bajada: r`Con $S$ finito, $\PP'=Q\PP$ se resuelve como una ecuación escalar: $\PP(t)=e^{Qt}$. Cómo calcularla y cuándo aproximarla.`,
  vineta: 'serie',
  apunte: '§17',
  rincon: '—',
  control: false,
  bloques: [
    { t: 'h', txt: 'Solución matricial' },
    {
      t: 'p', fuente: 'Alegría §17',
      md: r`Cuando $S$ es finito el sistema anterior es lineal con coeficientes constantes y se resuelve igual que una ecuación escalar.`
    },
    {
      t: 'res', id: 'teo-expm', kind: 'teo', rot: 'Teo · §17', nombre: r`$\PP(t)=e^{Qt}$`, hot: true,
      hip: r`$S$ finito y $Q$ el generador.`,
      tes: r`La única solución de $\PP'(t)=Q\PP(t)$ con $\PP(0)=I$ es
$$\PP(t)=e^{Qt}=\sum_{n\ge0}\frac{t^n}{n!}\,Q^n.$$`,
      sim: r`$\PP(t)=e^{Qt}$`,
      idea: r`Como $y'=qy$, $y(0)=1$ tiene solución $e^{qt}$.`,
      origen: 'apunte',
      demo: [
        { md: r`La serie converge para todo $t$: $\big\|\tfrac{t^n}{n!}Q^n\big\|\le\tfrac{(|t|\,\|Q\|)^n}{n!}$, y se puede derivar término a término.`, por: 'serie de potencias' },
        { md: r`$\dfrac d{dt}\sum_{n\ge0}\frac{t^n}{n!}Q^n=\sum_{n\ge1}\frac{t^{n-1}}{(n-1)!}Q^n=Q\sum_{m\ge0}\frac{t^m}{m!}Q^m=Qe^{Qt}$.`, por: 'derivar y reindexar' },
        { md: r`En $t=0$ la serie vale $I$. Que sea la **única** solución es el teorema de unicidad de los sistemas lineales.`, por: 'condición inicial' }
      ]
    },
    {
      t: 'res', id: 'prop-diag', kind: 'formula', rot: 'Cálculo', nombre: 'Diagonalizar para exponenciar',
      fuente: 'Ayudantía 10, Ej 3(b)',
      hip: r`$Q=VDV^{-1}$ con $D=\operatorname{diag}(d_1,\dots,d_n)$.`,
      tes: r`$Q^n=VD^nV^{-1}$, así que $e^{Qt}=V\,e^{Dt}\,V^{-1}$ con $e^{Dt}=\operatorname{diag}(e^{d_1t},\dots,e^{d_nt})$. Como cada fila de $Q$ suma cero, $Q\mathbf 1=0$: **$0$ es siempre valor propio**, con vector propio $\mathbf 1$.`,
      sim: r`$e^{Qt}=Ve^{Dt}V^{-1}$`,
      origen: 'nuestra',
      demo: [
        { md: r`$Q^n=(VDV^{-1})(VDV^{-1})\cdots=VD^nV^{-1}$.`, por: 'se cancelan los $V^{-1}V$' },
        { md: r`$e^{Qt}=\sum_n\frac{t^n}{n!}VD^nV^{-1}=V\Big(\sum_n\frac{t^n}{n!}D^n\Big)V^{-1}=Ve^{Dt}V^{-1}$.`, por: 'linealidad' },
        { md: r`Para el canal, $Q=\begin{pmatrix}-3&3\\1&-1\end{pmatrix}$ tiene valores propios $0$ y $-4$, y $p_{00}(t)=\tfrac14+\tfrac34e^{-4t}$.`, por: 'Ej 3(b)' }
      ]
    },
    {
      t: 'fig', fig: 'taylor', id: 'fig-taylor', corto: 'La serie',
      titulo: r`Sumas parciales de $e^{Qt}$: buenas para $t$ chico, desastrosas para $t$ grande`,
      uso: r`Mueve $t$ y el número de términos $N$. $N=1$ es $I+tQ$; $N=2$ suma $\tfrac{t^2}2Q^2$.`,
      md: r`La curva cian es $p_{00}(t)$ exacta para el canal del Ej 3 de la ayudantía; la dorada, la suma parcial con $N$ términos. Con $N=1$ la aproximación es la tangente $1-3t$: excelente en $t=0{,}1$ y **negativa** pasado $t=1/3$ (ni siquiera es una probabilidad). Con $N=2$, en $t=0{,}5$ da **exactamente** $1$: aquí $Q^2=-4Q$, así que $I+tQ+\tfrac{t^2}2Q^2=I+tQ(1-2t)$, que en $t=\tfrac12$ es la identidad. Para usar la serie hay que tener $t\ll1/\max_iv_i$.`
    },
    {
      t: 'nota', tono: 'trampa', titulo: 'Lo que no es $e^{Qt}$',
      md: r`$e^{Qt}$ **no** es la matriz de las exponenciales de las entradas, $(e^{q_{ij}t})$: esa ni siquiera tiene filas que sumen uno. Es la serie de potencias de la matriz, o $Ve^{Dt}V^{-1}$.`
    },
    { t: 'jefe', jefe: 'j-canal' },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'reto', id: 'n6-d1', tipo: 'numero',
      md: r`Con $Q=\begin{pmatrix}-3&3\\1&-1\end{pmatrix}$ y $t=0{,}1$, ¿qué entrega la aproximación $I+tQ$ para $p_{00}$?`,
      respuesta: 0.7,
      porque: r`$1+0{,}1\cdot(-3)=0{,}7$. El valor exacto es $0{,}7527$: un error de 5 centésimas.`
    },
    {
      t: 'reto', id: 'n6-d2', tipo: 'numero',
      md: r`Y el valor exacto, $p_{00}(0{,}1)=\tfrac14+\tfrac34e^{-0{,}4}$?`,
      respuesta: 0.25 + 0.75 * Math.exp(-0.4),
      porque: r`$0{,}25+0{,}75\cdot0{,}6703\approx0{,}7527$.`
    },
    {
      t: 'reto', id: 'n6-d3', tipo: 'opcion',
      md: r`¿Qué valor propio tiene **siempre** un generador?`,
      opciones: [
        { md: '$0$' },
        { md: '$1$', no: r`Ese es el de una matriz estocástica $\PP(t)$ (que también tiene a $\mathbf 1$ como vector propio).` },
        { md: '$-1$', no: 'No en general.' },
        { md: '$-v_1$', no: 'Solo si la cadena es muy particular.' }
      ],
      correcta: 0,
      porque: r`Cada fila suma cero: $Q\mathbf 1=0$. Por eso $e^{Qt}$ tiene un término que no decae, $e^{0t}=1$: el equilibrio.`
    },
    {
      t: 'reto', id: 'n6-d4', tipo: 'vf',
      md: r`$e^{Qt}$ se calcula exponenciando cada entrada de $Qt$.`,
      correcta: false,
      porque: r`La exponencial de una matriz es su serie de potencias. Exponenciar entrada por entrada da una matriz cuyas filas ni siquiera suman uno.`
    }
  ]
};
