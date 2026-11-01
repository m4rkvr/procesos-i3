/* ============================================================
   content/niveles/n5.js — Estado 5 · Kolmogorov  (Alegría §15–§16)
   ============================================================ */

const r = String.raw;

export default {
  id: 'n5',
  num: 5,
  titulo: 'Hacia atrás y hacia adelante',
  corto: 'Ecuaciones de Kolmogorov',
  bajada: r`Partir el intervalo y poner el tramo corto al principio o al final: dos sistemas de ecuaciones diferenciales para $\PP(t)$.`,
  vineta: 'flechas',
  apunte: '§15–§16',
  rincon: '§5.3 y pp. 162–164',
  control: false,
  bloques: [
    { t: 'h', txt: 'Ecuación backward' },
    {
      t: 'p', fuente: 'Alegría §15',
      md: r`Las ecuaciones de Chapman–Kolmogorov separan un intervalo de largo $t+h$ en dos tramos, y hacer $h\to0$ en cada una de las dos maneras de separarlo entrega dos sistemas de ecuaciones diferenciales.`
    },
    {
      t: 'res', id: 'teo-backward', kind: 'teo', rot: 'Teo · §15', nombre: 'Ecuación backward (retrospectiva)', hot: true,
      hip: r`$S$ finito (o tasas acotadas), $Q$ el generador.`,
      tes: r`$$\PP'(t)=Q\,\PP(t),\qquad\text{es decir}\qquad p_{ij}'(t)=\sum_kq_{ik}\,p_{kj}(t),\qquad \PP(0)=I.$$`,
      sim: r`$\PP'=Q\PP$  (Q a la izquierda: el primer tramo)`,
      idea: r`Tramo corto **al principio**: ¿qué hace la cadena en $[0,h]$?`,
      origen: 'apunte',
      demo: [
        { md: r`$p_{ij}(t+h)=\sum_kp_{ik}(h)\,p_{kj}(t)$.`, por: 'C–K, tramo corto primero' },
        { md: r`Se resta $p_{ij}(t)=\sum_k\delta_{ik}p_{kj}(t)$ y se divide por $h$: $\dfrac{p_{ij}(t+h)-p_{ij}(t)}h=\sum_k\dfrac{p_{ik}(h)-\delta_{ik}}h\,p_{kj}(t)$.`, por: r`$\delta_{ik}=1$ si $i=k$` },
        { md: r`Cuando $h\to0$ los cocientes de la derecha tienden a $q_{ik}$ (con $S$ finito la suma es finita y el límite pasa adentro).`, por: 'definición de $Q$' },
        { md: r`Queda $p_{ij}'(t)=\sum_kq_{ik}p_{kj}(t)$, es decir $\PP'(t)=Q\PP(t)$.`, por: '' }
      ]
    },
    { t: 'h', txt: 'Ecuación forward' },
    {
      t: 'res', id: 'teo-forward', kind: 'teo', rot: 'Teo · §16', nombre: 'Ecuación forward (prospectiva)', hot: true,
      hip: r`Las mismas.`,
      tes: r`$$\PP'(t)=\PP(t)\,Q,\qquad\text{es decir}\qquad p_{ij}'(t)=\sum_kp_{ik}(t)\,q_{kj},\qquad \PP(0)=I.$$`,
      sim: r`$\PP'=\PP Q$  (Q a la derecha: el último tramo)`,
      idea: r`Tramo corto **al final**: ¿qué hace la cadena en $[t,t+h]$?`,
      origen: 'apunte',
      demo: [
        { md: r`$p_{ij}(t+h)=\sum_kp_{ik}(t)\,p_{kj}(h)$.`, por: 'C–K, tramo corto al final' },
        { md: r`El mismo paso al límite: $\dfrac{p_{kj}(h)-\delta_{kj}}h\to q_{kj}$.`, por: 'definición de $Q$' },
        { md: r`Queda $\PP'(t)=\PP(t)Q$.`, por: '' }
      ],
      obs: [r`Ambas tienen la condición inicial $\PP(0)=I$. Cuando el espacio de estados es finito las dos tienen una **única** solución y es la misma: $e^{Qt}$, en el [[nivel:n6|estado 6]].`]
    },
    {
      t: 'nota', tono: 'rincon', titulo: 'Rincón · cómo acordarse (pp. 162–164)',
      md: r`Rincón lo explica con un proceso de nacimiento y muerte (tasas $\lambda_i$ de subir, $\mu_i$ de bajar).

- **Retrospectiva**: en el tramo inicial $[0,h]$, partiendo de $i$, hay un nacimiento ($\lambda_ih$), una muerte ($\mu_ih$) o nada ($1-(\lambda_i+\mu_i)h$):
$$p_{ij}(t+h)=\lambda_ih\,p_{i+1,j}(t)+\mu_ih\,p_{i-1,j}(t)+\big(1-(\lambda_i+\mu_i)h\big)p_{ij}(t)+o(h).$$
Se mueve el índice de **partida**.
- **Prospectiva**: en el tramo final $[t,t+h]$, la cadena llegó a $j-1$ y nace uno, o a $j+1$ y muere uno, o estaba en $j$ y no pasó nada. Se mueve el índice de **llegada**.

Truco: en la backward $Q$ va **a la izquierda** porque actúa sobre la fila de partida; en la forward, **a la derecha**, sobre la columna de llegada.`
    },
    {
      t: 'fig', fig: 'kolmogorov', id: 'fig-kolmogorov', corto: 'Backward y forward',
      titulo: r`La pendiente de $p_{ij}(t)$, armada término a término`,
      uso: r`Mueve $t$ y elige **backward** o **forward**. Cada barra es un término de la suma; su total es la pendiente de la recta tangente.`,
      md: r`La curva es $p_{ij}(t)$ para la cadena de Jesse. En la **backward**, la pendiente es $\sum_kq_{ik}p_{kj}(t)$: «salgo de $i$ hacia $k$ (tasa $q_{ik}$) y después voy de $k$ a $j$». En la **forward**, $\sum_kp_{ik}(t)q_{kj}$: «voy de $i$ a $k$ y al final salto de $k$ a $j$». Los términos son distintos y la suma es la misma: la tangente no cambia al apretar el botón.`
    },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'reto', id: 'n5-d1', tipo: 'opcion',
      md: r`¿Cuál es la ecuación backward?`,
      opciones: [
        { md: r`$\PP'(t)=Q\PP(t)$` },
        { md: r`$\PP'(t)=\PP(t)Q$`, no: 'Esa es la forward: el tramo corto va al final.' },
        { md: r`$\PP'(t)=Q$`, no: r`Eso solo vale en $t=0$: $\PP'(0)=Q$.` },
        { md: r`$\PP(t)=Q\PP(t)$`, no: 'Falta la derivada.' }
      ],
      correcta: 0,
      porque: r`Tramo corto al principio: $\PP(t+h)=\PP(h)\PP(t)$, y $\PP(h)\approx I+hQ$ queda **a la izquierda**.`
    },
    {
      t: 'reto', id: 'n5-d2', tipo: 'numero',
      md: r`Para $Q=\begin{pmatrix}-3&3\\1&-1\end{pmatrix}$ (el canal del Ej 3 de la ayudantía), ¿cuánto vale $p_{00}'(0)$?`,
      respuesta: -3,
      porque: r`$\PP'(0)=Q$, así que $p_{00}'(0)=q_{00}=-3$. Arranca bajando a la velocidad con que se sale de $0$.`
    },
    {
      t: 'reto', id: 'n5-d3', tipo: 'opcion',
      md: r`Con el mismo $Q$, la backward para $p_{00}$ es…`,
      opciones: [
        { md: r`$p_{00}'=-3p_{00}+3p_{10}$` },
        { md: r`$p_{00}'=-3p_{00}+p_{01}$`, no: r`Esa es la forward: $p_{00}'=p_{00}q_{00}+p_{01}q_{10}$.` },
        { md: r`$p_{00}'=-3p_{00}+3p_{01}$`, no: r`En la backward el índice de llegada ($0$) queda fijo y se mueve el de partida: aparece $p_{10}$, no $p_{01}$.` },
        { md: r`$p_{00}'=-3p_{00}$`, no: 'Falta el término de saltar a 1 y volver.' }
      ],
      correcta: 0,
      porque: r`$p_{00}'=q_{00}p_{00}+q_{01}p_{10}=-3p_{00}+3p_{10}$. Es el primer paso del Ej 3(a).`
    },
    {
      t: 'reto', id: 'n5-d4', tipo: 'vf',
      md: r`Con $S$ finito, la backward y la forward (con $\PP(0)=I$) tienen la misma solución.`,
      correcta: true,
      porque: r`Las dos tienen solución única, $e^{Qt}$, y $Q$ conmuta con $e^{Qt}$: $Qe^{Qt}=e^{Qt}Q$.`
    }
  ]
};
