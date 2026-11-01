/* ============================================================
   content/niveles/n4.js — Estado 4 · El generador  (Alegría §9–§14)
   ============================================================ */

const r = String.raw;

export default {
  id: 'n4',
  num: 4,
  titulo: 'El generador',
  corto: 'Generador infinitesimal',
  bajada: r`Todo el comportamiento de $\PP(t)$ cerca del origen cabe en una matriz $Q$, y se lee del par $(v_i,r_{ij})$.`,
  vineta: 'tangente',
  apunte: '§9–§14',
  rincon: '§5.2 (Prop. 5.3–5.5)',
  control: true,
  bloques: [
    { t: 'h', txt: 'Generador infinitesimal' },
    {
      t: 'p', fuente: 'Alegría §9',
      md: r`El comportamiento de $\PP(t)$ cerca del origen se resume en una sola matriz.`
    },
    {
      t: 'res', id: 'def-generador', kind: 'def', rot: 'Def. · §9', nombre: 'Generador infinitesimal', hot: true, control: true,
      def: r`Se define el **generador infinitesimal** $Q=(q_{ij})$ mediante
$$q_{ij}=\lim_{h\to0}\frac{p_{ij}(h)}{h}\quad(j\ne i),\qquad q_{ii}=\lim_{h\to0}\frac{p_{ii}(h)-1}{h}.$$
Como $p_{ij}(0)=0$ para $j\ne i$ y $p_{ii}(0)=1$, ambas expresiones son la derivada $p_{ij}'(0)$, de modo que $Q=\PP'(0)$.`,
      rincon: [r`Rincón lo llama $G=(g_{ij})$, los **parámetros infinitesimales** (Def. 5.2), y lo obtiene derivando en $t=0$ una ecuación integral para $p_{ij}(t)$ (Prop. 5.1 y 5.3), un camino distinto al de las cotas del apunte.`]
    },
    { t: 'h', txt: 'Cotas para tiempos cortos' },
    {
      t: 'p', fuente: 'Alegría §10',
      md: r`Para calcular esos límites se encierra $p_{ij}(h)$ entre probabilidades conocidas. Partiendo de $i$, sea $A_0$ el evento de no dar ningún salto en $[0,h]$, con $P(A_0)=P(T_i>h)=e^{-v_ih}$, y sea $A_{\ge2}$ el de dar dos o más saltos, con $\eps_i(h)=P(A_{\ge2})$.`
    },
    {
      t: 'res', id: 'prop-cotas', kind: 'prop', rot: 'Cotas · §10', nombre: r`El encierro de $p_{ij}(h)$`, control: true,
      hip: r`La cadena parte de $i$; $A_0$, $A_{\ge2}$ y $\eps_i(h)$ como arriba; $j\ne i$.`,
      tes: r`$$e^{-v_ih}\le p_{ii}(h)\le e^{-v_ih}+\eps_i(h),$$
$$r_{ij}\big(1-e^{-v_ih}\big)e^{-v_jh}\le p_{ij}(h)\le r_{ij}\big(1-e^{-v_ih}\big)+\eps_i(h).$$`,
      origen: 'apunte',
      demo: [
        { md: r`Si no hay saltos la cadena sigue en $i$, y estar en $i$ en el instante $h$ solo es posible sin saltar o habiendo saltado al menos dos veces: $A_0\subseteq\{X_h=i\}\subseteq A_0\cup A_{\ge2}$.`, por: 'casos según los saltos' },
        { md: r`Tomando probabilidades: $e^{-v_ih}\le p_{ii}(h)\le e^{-v_ih}+\eps_i(h)$.`, por: 'monotonía y subaditividad' },
        { md: r`Para $j\ne i$, sea $B_j$: el primer salto ocurre antes de $h$, tiene destino $j$ y la permanencia en $j$ dura más de $h$; y $C_j$: solo las dos primeras condiciones.`, por: 'eventos auxiliares' },
        { md: r`Por independencia, $P(B_j)=r_{ij}(1-e^{-v_ih})e^{-v_jh}$ y $P(C_j)=r_{ij}(1-e^{-v_ih})$.`, por: 'destino ⟂ espera' },
        { md: r`De $B_j\subseteq\{X_h=j\}\subseteq C_j\cup A_{\ge2}$ salen las cotas de $p_{ij}(h)$.`, por: 'los mismos dos argumentos' }
      ]
    },
    {
      t: 'res', id: 'prop-eps', kind: 'prop', rot: '§11', nombre: 'Dos o más saltos son despreciables', control: true,
      hip: r`Tasas acotadas: $\bar v=\sup_{j\in S}v_j<\infty$ (lo que ocurre si $S$ es finito).`,
      tes: r`$\eps_i(h)\le v_i\bar v\,h^2$, de modo que $0\le\dfrac{\eps_i(h)}h\le v_i\bar v\,h\longrightarrow0$ cuando $h\to0$.`,
      sim: r`$\eps_i(h)=o(h)$`,
      origen: 'apunte',
      demo: [
        { md: r`Dos o más saltos en $[0,h]$ obligan a que $T_i\le h$ y a que la permanencia $T_j$ posterior al primer salto cumpla $T_j\le h$.`, por: 'qué exige saltar dos veces' },
        { md: r`Ambas son independientes dado $j$, y $P(T_j\le h)\le1-e^{-\bar vh}$.`, por: r`$v_j\le\bar v$` },
        { md: r`$\eps_i(h)\le\big(1-e^{-v_ih}\big)\big(1-e^{-\bar vh}\big)\le v_i\bar v\,h^2$.`, por: r`$1-e^{-x}\le x$ para $x\ge0$` }
      ]
    },
    {
      t: 'fig', fig: 'zoom-origen', id: 'fig-zoom', corto: 'Zoom al origen',
      titulo: r`Acercarse al origen: $p_{ij}(h)$ se vuelve una recta de pendiente $q_{ij}$`,
      uso: r`Mueve el **zoom** hacia $h\to0$ (o **Reproducir**). Elige qué entrada mirar.`,
      md: r`La curva es la $p_{ij}(h)$ exacta de la cadena del Ej 2 de la ayudantía; la banda lila es el encierro de §10. Al acercarse, la banda se aprieta contra la curva (el término de dos saltos es $O(h^2)$, se ve desaparecer) y la curva se pega a su tangente (la punteada dorada), $1-v_ih$ o $q_{ij}h$. El cociente $p_{ij}(h)/h$ de la lectura tiende a $q_{ij}$: eso **es** el generador.`
    },
    { t: 'h', txt: 'Cálculo del generador' },
    {
      t: 'res', id: 'teo-generador', kind: 'teo', rot: 'Teo · §12', nombre: r`El generador desde $(v_i,r_{ij})$`, hot: true, control: true,
      hip: r`Tasas acotadas ($S$ finito, por ejemplo).`,
      tes: r`Los límites que definen el generador existen y valen
$$q_{ij}=v_i\,r_{ij}\quad(j\ne i),\qquad q_{ii}=-v_i.$$`,
      sim: r`$Q=\big(v_ir_{ij}\big)_{j\ne i},\ \ q_{ii}=-v_i$`,
      idea: r`Divide las cotas de §10 por $h$: los dos extremos de cada desigualdad tienen el mismo límite.`,
      origen: 'apunte',
      demo: [
        { md: r`Se dividen por $h$ las cotas de $p_{ii}(h)-1$ y de $p_{ij}(h)$.`, por: '§10' },
        { md: r`$\dfrac{e^{-v_ih}-1}h\to-v_i$ y $\dfrac{1-e^{-v_ih}}h\to v_i$.`, por: 'derivada de $e^{-v_ih}$ en $0$' },
        { md: r`$e^{-v_jh}\to1$ y $\eps_i(h)/h\to0$.`, por: '§11' },
        { md: r`Por el sándwich, $q_{ii}=-v_i$ y $q_{ij}=v_ir_{ij}$.`, por: 'límites iguales' }
      ]
    },
    {
      t: 'res', id: 'prop-filas', kind: 'prop', rot: '§13', nombre: 'Propiedades del generador', hot: true, control: true,
      hip: r`$Q$ generador de una cadena con tasas $v_i$ y saltos $r_{ij}$.`,
      tes: r`$q_{ij}\ge0$ si $j\ne i$, $q_{ii}=-v_i\le0$, y **cada fila suma cero**:
$$\sum_{j\in S}q_{ij}=-v_i+\sum_{j\ne i}v_ir_{ij}=-v_i+v_i=0.$$
Conocer $Q$ equivale a conocer el par: $v_i=-q_{ii}$ y $r_{ij}=q_{ij}/v_i$ cuando $v_i>0$.`,
      sim: r`$Q\mathbf 1=0,\qquad v_i=-q_{ii},\qquad r_{ij}=q_{ij}/v_i$`,
      idea: r`$q_{ij}$ es la **tasa instantánea** con que la cadena pasa de $i$ a $j$, y la tasa total de salida $v_i$ se reparte entre los destinos según $r_{ij}$.`,
      rincon: [r`Rincón, Prop. 5.4: el generador **determina** la cadena; por eso a veces se le llama, a la matriz misma, «la cadena de Markov».`]
    },
    {
      t: 'res', id: 'prop-infinitesimal', kind: 'prop', rot: 'Rincón · Prop. 5.5', nombre: 'Probabilidades infinitesimales', hot: true, control: true,
      fuente: 'Rincón p. 155',
      hip: r`$Q$ generador; $h\to0$.`,
      tes: r`$p_{ii}(h)=1+q_{ii}h+o(h)=1-v_ih+o(h)$ y $p_{ij}(h)=q_{ij}h+o(h)$ para $j\ne i$.`,
      sim: r`$\PP(h)=I+Qh+o(h)$`,
      idea: r`Es Taylor a primer orden de $p_{ij}$ en $0$, con $p_{ij}'(0)=q_{ij}$. Es lo que pide el Ej 2(c) de la ayudantía.`,
      origen: 'rincon'
    },
    {
      t: 'fig', fig: 'constructor', id: 'fig-constructor', corto: 'Q ⇄ (v, r)',
      titulo: r`El diagrama, la matriz y el par: tres maneras de escribir la misma cadena`,
      uso: r`Elige una cadena. **Reproducir** suelta una partícula que salta por el diagrama; las barras cuentan dónde pasó el tiempo.`,
      md: r`Cada flecha $i\to j$ lleva su tasa $q_{ij}$; en la matriz, la diagonal es **menos la suma de las flechas que salen**, y por eso cada fila suma cero. A la derecha, el par $(v_i,r_{ij})$ leído de la misma matriz. La partícula espera en cada estado un $\exp(v_i)$ —el anillo que se cierra es su reloj— y elige la flecha según $r_{ij}$. Con el tiempo, las barras de ocupación llegan a la distribución estacionaria del [[nivel:n7|estado 7]] (las rayas verdes).`
    },
    { t: 'h', txt: 'Ejemplo: el generador del proceso de Poisson' },
    {
      t: 'p', fuente: 'Alegría §14',
      md: r`Para el proceso de Poisson se tiene $v_i=\lambda$ y $r_{i,i+1}=1$, de modo que $q_{i,i+1}=\lambda$, $q_{ii}=-\lambda$ y las demás entradas son nulas,
$$Q=\begin{pmatrix}-\lambda&\lambda&0&\cdots\\0&-\lambda&\lambda&\cdots\\0&0&-\lambda&\cdots\\\vdots&\vdots&\vdots&\ddots\end{pmatrix}.$$
Cada fila suma cero, como corresponde a un generador.`
    },
    { t: 'jefe', jefe: 'j-central' },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'reto', id: 'n4-d1', tipo: 'numero',
      md: r`La fila del estado $0$ de un generador es $(-5,\;2,\;3)$. ¿Cuánto vale $v_0$?`,
      respuesta: 5,
      trampas: [{ valor: -5, md: r`$v_0=-q_{00}$: la tasa es positiva.` }],
      porque: r`$v_0=-q_{00}=5$.`
    },
    {
      t: 'reto', id: 'n4-d2', tipo: 'numero',
      md: r`Con esa fila, ¿cuánto vale $r_{02}$?`,
      respuesta: 3 / 5,
      trampas: [{ valor: 3, md: r`Eso es $q_{02}$, la tasa. La probabilidad de salto es $q_{02}/v_0$.` }],
      porque: r`$r_{02}=q_{02}/v_0=3/5$.`
    },
    {
      t: 'reto', id: 'n4-d3', tipo: 'matriz',
      md: r`Escribe el generador de la cadena con $v=(1,2,4)$ y saltos $r_{01}=1$, $r_{10}=r_{12}=\tfrac12$, $r_{20}=\tfrac14$, $r_{21}=\tfrac34$. (Puedes escribir fracciones: $3/4$.)`,
      respuesta: [[-1, 1, 0], [1, -2, 1], [1, 3, -4]],
      pista: r`Fila $i$: $v_i$ por la fila $i$ de $r$, y $-v_i$ en la diagonal.`,
      porque: r`$q_{ij}=v_ir_{ij}$: la fila $2$ es $4\cdot(\tfrac14,\tfrac34,0)$ con $-4$ en la diagonal, es decir $(1,3,-4)$. Las tres filas suman cero.`
    },
    {
      t: 'reto', id: 'n4-d4', tipo: 'numero',
      md: r`Si $q_{12}=3$, aproxima $P(X_h=2\mid X_0=1)$ con $h=0{,}01$.`,
      respuesta: 0.03,
      porque: r`$p_{12}(h)=q_{12}h+o(h)\approx3\cdot0{,}01=0{,}03$.`
    },
    {
      t: 'reto', id: 'n4-d5', tipo: 'vf',
      md: r`Las entradas de la diagonal de un generador son menores o iguales que cero.`,
      correcta: true,
      porque: r`$q_{ii}=-v_i\le0$, y vale cero exactamente en los estados absorbentes.`
    }
  ]
};
