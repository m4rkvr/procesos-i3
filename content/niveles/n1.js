/* ============================================================
   content/niveles/n1.js — Estado 1 · La matriz P(t)  (Alegría §3–§4)
   ============================================================ */

const r = String.raw;

export default {
  id: 'n1',
  num: 1,
  titulo: 'La matriz P(t)',
  corto: 'Funciones de transición',
  bajada: r`Las probabilidades de transición ahora dependen de un tiempo continuo, y Chapman–Kolmogorov las encadena.`,
  vineta: 'matriz',
  apunte: '§3–§4',
  rincon: '§5.1',
  control: true,
  bloques: [
    { t: 'h', txt: 'Funciones de transición' },
    {
      t: 'p', fuente: 'Alegría §3',
      md: r`Para una cadena homogénea se escribe
$$p_{ij}(t)=P(X_{s+t}=j\mid X_s=i),\qquad t\ge0,$$
y se agrupan estas cantidades en la matriz $\PP(t)=(p_{ij}(t))$, que ahora depende de un **tiempo continuo**.`
    },
    {
      t: 'res', id: 'prop-pt', kind: 'prop', rot: '§3', nombre: r`Lo que cumple $\PP(t)$`, control: true,
      hip: r`$X$ cadena homogénea con espacio de estados $S$.`,
      tes: r`$p_{ij}(t)\ge0$ y $\sum_{j\in S}p_{ij}(t)=1$ para cada $i$ y todo $t\ge0$; y como en tiempo cero la cadena no se ha movido, $\PP(0)=I$.`,
      sim: r`$\PP(t)\ \text{estocástica},\quad \PP(0)=I,\quad p_{ij}(0)=\delta_{ij}$`,
      rincon: [r`Rincón advierte (p. 148) que con $S$ **infinito** puede pasar $\sum_jp_{ij}(t)<1$: si la cadena explota, se «pierde» masa. Con $S$ finito, $\PP(t)$ siempre es estocástica.`],
      notas: [{ titulo: 'Ojo con la notación de Rincón', md: r`Rincón llama $p_{ij}$ (sin $t$) a la probabilidad de **salto**, lo que el apunte llama $r_{ij}$, y $p_{ij}(t)$ a la de transición. Son cosas distintas: $r_{ij}$ es «adónde va cuando salta»; $p_{ij}(t)$, «dónde está después de un tiempo $t$».` }]
    },
    { t: 'h', txt: 'Chapman–Kolmogorov' },
    {
      t: 'res', id: 'prop-ck', kind: 'prop', rot: 'Prop. · §4', nombre: 'Chapman–Kolmogorov', hot: true, control: true,
      hip: r`$X$ cadena homogénea; $t,s\ge0$.`,
      tes: r`$p_{ij}(t+s)=\sum_{k\in S}p_{ik}(t)\,p_{kj}(s)$, es decir, $\PP(t+s)=\PP(t)\,\PP(s)$.`,
      sim: r`$\PP(t+s)=\PP(t)\PP(s)$`,
      idea: r`Para ir de $i$ a $j$ en un tiempo $t+s$, la cadena tiene que estar en **algún** $k$ en el instante $t$: se condiciona en ese $k$ y se suma.`,
      origen: 'rincon',
      demo: [
        { md: r`$p_{ij}(t+s)=P(X_{t+s}=j\mid X_0=i)=\sum_kP(X_{t+s}=j,\ X_t=k\mid X_0=i)$.`, por: 'probabilidad total en $X_t$' },
        { md: r`$=\sum_kP(X_{t+s}=j\mid X_t=k,\ X_0=i)\,P(X_t=k\mid X_0=i)$.`, por: 'definición de condicional' },
        { md: r`$=\sum_kP(X_{t+s}=j\mid X_t=k)\,p_{ik}(t)$.`, por: 'propiedad de Markov' },
        { md: r`$=\sum_kp_{kj}(s)\,p_{ik}(t)$.`, por: 'homogénea' }
      ]
    },
    {
      t: 'fig', fig: 'chapman', id: 'fig-chapman', corto: 'Chapman–Kolmogorov',
      titulo: r`$\PP(t)\,\PP(s)=\PP(t+s)$, casilla por casilla`,
      uso: r`Mueve $t$ y $s$. Toca una casilla del producto para ver la suma que la forma. **Simular** lanza 400 trayectorias y compara.`,
      md: r`Cada matriz se pinta como un tablero: casilla más llena, probabilidad más alta. El tablero de la derecha se calcula **dos veces**: multiplicando $\PP(t)\PP(s)$ y como $\PP(t+s)$ directamente; la diferencia es cero salvo redondeo. La simulación es la prueba de fuego: de 400 cadenas que parten del estado elegido, la fracción que está en cada estado en el instante $t+s$ se acerca a la fila de $\PP(t+s)$.`
    },
    {
      t: 'nota', tono: 'idea', titulo: 'Un semigrupo',
      md: r`$\PP(0)=I$ y $\PP(t+s)=\PP(t)\PP(s)$: se comporta como $a^{t+s}=a^ta^s$. Eso sugiere que $\PP(t)=e^{tQ}$ para alguna matriz $Q$, y es exactamente lo que se probará en el [[nivel:n6|estado 6]].

Otra lectura (Rincón, p. 153): $\PP(t)=\PP(t/n)^n$ para todo $n$. **Basta conocer la cadena en tiempos muy cortos** para conocerla siempre. Esa es la idea del generador.`
    },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'reto', id: 'n1-d1', tipo: 'numero',
      md: r`Una cadena de dos estados cumple $\PP(1)=\begin{pmatrix}0{,}6&0{,}4\\0{,}2&0{,}8\end{pmatrix}$. ¿Cuánto vale $p_{00}(2)$?`,
      respuesta: 0.44,
      trampas: [{ valor: 0.36, md: r`Ese es solo el camino $0\to0\to0$ ($0{,}6\cdot0{,}6$). Falta el que pasa por $1$: $0{,}4\cdot0{,}2$.` }],
      pista: r`$\PP(2)=\PP(1)\PP(1)$: la entrada $(0,0)$ es la fila $0$ por la columna $0$.`,
      porque: r`$p_{00}(2)=p_{00}(1)p_{00}(1)+p_{01}(1)p_{10}(1)=0{,}6\cdot0{,}6+0{,}4\cdot0{,}2=0{,}44$.`
    },
    {
      t: 'reto', id: 'n1-d2', tipo: 'numero',
      md: r`Con la misma $\PP(1)$, si la cadena parte de $0$, ¿cuánto vale $P(X_2=1)$?`,
      respuesta: 0.56,
      porque: r`$p_{01}(2)=0{,}6\cdot0{,}4+0{,}4\cdot0{,}8=0{,}56$. Y cuadra: $0{,}44+0{,}56=1$, porque las filas de $\PP(2)$ suman uno.`
    },
    {
      t: 'reto', id: 'n1-d3', tipo: 'vf',
      md: r`$\PP(0)$ es la matriz identidad.`,
      correcta: true,
      porque: r`En tiempo cero la cadena no se ha movido: $p_{ij}(0)=P(X_0=j\mid X_0=i)=\delta_{ij}$.`
    },
    {
      t: 'reto', id: 'n1-d4', tipo: 'opcion',
      md: r`En la demostración de Chapman–Kolmogorov, ¿en qué paso se usa la propiedad de Markov?`,
      opciones: [
        { md: r`Al escribir $p_{ij}(t+s)$ como suma sobre el estado $k$ en el instante $t$`, no: 'Eso es probabilidad total: vale para cualquier proceso.' },
        { md: r`Al cambiar $P(X_{t+s}=j\mid X_t=k,\ X_0=i)$ por $P(X_{t+s}=j\mid X_t=k)$` },
        { md: r`Al cambiar $P(X_{t+s}=j\mid X_t=k)$ por $p_{kj}(s)$`, no: 'Ahí se usa que la cadena es homogénea: la probabilidad depende solo del largo $s$ del intervalo.' },
        { md: 'En ninguno: es pura álgebra de matrices', no: 'Sin Markov la fórmula es falsa en general.' }
      ],
      correcta: 1,
      porque: r`Olvidar que se partió de $i$ una vez que se sabe que $X_t=k$: eso es exactamente Markov.`
    }
  ]
};
