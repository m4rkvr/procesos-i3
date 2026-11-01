/* ============================================================
   content/niveles/r7.js — Salto 7 · El equilibrio de la mesa
   (Rincón §5.5: distribuciones estacionarias, Prop. 5.8, Ej. 5.13, cadena a
    tiempo discreto asociada, pp. 168–169; ej. 143 y 147)
   ============================================================ */

const r = String.raw;

export default {
  id: 'r7',
  mundo: 'riesgo',
  num: 7,
  titulo: 'El equilibrio de la mesa',
  corto: 'Estacionaria y cadena de saltos',
  bajada: r`A la larga, ¿qué fracción del tiempo pasa la economía en recesión, o el creador de mercado en su tope? La estacionaria: $\pi G=0$. Y no es lo mismo que la fracción de los saltos.`,
  vineta: 'equilibrio',
  apunte: '—',
  rincon: '§5.5, pp. 168–169',
  bloques: [
    { t: 'h', txt: 'Distribuciones estacionarias' },
    {
      t: 'res', id: 'prop-estacionaria-g', kind: 'prop', rot: 'Prop. 5.8 · Ej. 5.13', nombre: r`$\pi$ es estacionaria si y solo si $\pi G=0$`, hot: true,
      hip: r`$\pi$ distribución de probabilidad sobre $S$; $G$ generador.`,
      tes: r`$\pi$ es **estacionaria**, $\pi P(t)=\pi$ para todo $t\ge0$, si y solo si $\pi G=0$. Si $X_0\sim\pi$, entonces $X_t\sim\pi$ para todo $t$. Para dos estados (Ej. 5.13): $\pi=\big(\frac\mu{\lambda+\mu},\frac\lambda{\lambda+\mu}\big)$, y $P(t)$ converge a la matriz de filas $\pi$.`,
      sim: r`$\pi G=0,\quad\textstyle\sum_i\pi_i=1$`,
      idea: r`Columna por columna, $\pi G=0$ dice **entra = sale**: $\sum_{i\ne j}\pi_ig_{ij}=\pi_j\lambda_j$.`,
      origen: 'nuestra',
      demo: [
        { md: r`Si $\pi P(t)=\pi$ para todo $t$, derivando en $t=0$: $\pi P'(0)=\pi G=0$.`, por: '⇒' },
        { md: r`Si $\pi G=0$: $\frac d{dt}\big(\pi P(t)\big)=\pi P'(t)=\pi GP(t)=0$ (retrospectiva), así que $\pi P(t)$ es constante e igual a $\pi P(0)=\pi$.`, por: '⇐ (con S finito)' }
      ],
      rincon: [r`Rincón la enuncia sin demostración. La demostración de arriba usa la retrospectiva $P'=GP$; es la del apunte, [[nivel:n7|estado 7 de la cadena]].`]
    },
    {
      t: 'res', id: 'prop-fraccion', kind: 'prop', rot: 'ej. 143', nombre: 'Fracción del tiempo a la larga',
      hip: r`Cadena de dos estados, cualquier estado inicial.`,
      tes: r`$$\lim_{t\to\infty}E\Big(\frac1t\int_0^t\mathbf 1_{\{X_s=0\}}ds\Big)=\frac\mu{\lambda+\mu}=\pi_0.$$
En general, para una cadena irreducible y finita, la fracción del tiempo en $j$ tiende a $\pi_j$.`,
      sim: r`$\frac1t\int_0^t\mathbf 1_{\{X_s=j\}}ds\to\pi_j$`,
      origen: 'nuestra',
      demo: [
        { md: r`$E\big(\frac1t\int_0^t\mathbf 1_{\{X_s=0\}}ds\big)=\frac1t\int_0^tP(X_s=0)\,ds$, y $P(X_s=0)=\nu_0p_{00}(s)+\nu_1p_{10}(s)$ para la distribución inicial $\nu$.`, por: 'Fubini' },
        { md: r`Ambas $p_{\cdot0}(s)=\frac\mu{\lambda+\mu}+(\text{algo})e^{-(\lambda+\mu)s}$: el promedio en $[0,t]$ del término exponencial es $O(1/t)\to0$.`, por: 'Ej. 5.3' }
      ]
    },
    { t: 'h', txt: 'La cadena de saltos' },
    {
      t: 'res', id: 'prop-saltos-tiempo', kind: 'prop', rot: '§5.5 · Extra', nombre: 'Fracción de saltos contra fracción de tiempo', hot: true,
      hip: r`Cadena irreducible y finita, con cadena de saltos $(p_{ij})$ (la «cadena a tiempo discreto asociada») de estacionaria $\psi$, $\psi=\psi P$.`,
      tes: r`La estacionaria de la cadena a tiempo continuo es
$$\pi_j=\frac{\psi_j/\lambda_j}{\sum_k\psi_k/\lambda_k}.$$
Los saltos se reparten según $\psi$; el **tiempo**, según $\psi$ ponderada por la estancia media $1/\lambda_j$.`,
      sim: r`$\pi_j\propto\psi_j/\lambda_j$`,
      idea: r`Un estado puede visitarse a menudo y aun así ocupar poco tiempo, si se sale rápido de él.`,
      origen: 'extension',
      demo: [
        { md: r`Sea $\pi_j\propto\psi_j/\lambda_j$. Para la columna $j$ de $\pi G$: $\sum_{i\ne j}\pi_ig_{ij}-\pi_j\lambda_j\propto\sum_{i\ne j}\frac{\psi_i}{\lambda_i}\lambda_ip_{ij}-\psi_j=\sum_i\psi_ip_{ij}-\psi_j=0$.`, por: r`$g_{ij}=\lambda_ip_{ij}$, $p_{jj}=0$` },
        { md: r`Así $\pi G=0$ y, normalizando, $\pi$ es la estacionaria (Prop. 5.8).`, por: 'Prop. 5.8' }
      ],
      rincon: [r`Rincón solo describe la cadena a tiempo discreto asociada: «la primera pero observada en los tiempos en donde se efectúan los saltos», y al revés, una discreta se vuelve continua poniéndole esperas exponenciales.`]
    },
    {
      t: 'reto', id: 'r7-predice', tipo: 'opcion', valor: 5,
      md: r`**Predice.** En el ciclo económico de dos estados, ¿qué fracción de los **cambios de régimen** son entradas en recesión? ¿Y qué fracción del **tiempo** se pasa en recesión?`,
      opciones: [
        r`La mitad de los cambios, pero solo $1/7$ del tiempo`,
        r`$1/7$ de los cambios y $1/7$ del tiempo`,
        r`La mitad de los cambios y la mitad del tiempo`
      ],
      correcta: 0,
      porque: r`Los regímenes se alternan: la cadena de saltos va 0, 1, 0, 1…, así que $\psi=(\tfrac12,\tfrac12)$. Pero las recesiones duran poco ($1/\mu$): $\pi_1\propto\tfrac12\cdot\tfrac1{1{,}2}$ contra $\tfrac12\cdot\tfrac1{0{,}2}$, es decir $1/7$. Míralo en la figura.`
    },
    {
      t: 'fig', fig: 'saltos-tiempo', id: 'fig-saltos-tiempo', corto: 'Saltos y tiempo',
      titulo: r`La misma cadena contada en saltos o en tiempo`,
      uso: r`Elige la cadena (ciclo económico, régimen de tres estados, inventario) y simula más tiempo.`,
      md: r`Para cada estado, dos barras: la fracción de los **saltos** que llegan a él (va a $\psi$) y la fracción del **tiempo** que pasa en él (va a $\pi$). Las rayas son los límites teóricos: $\psi=\psi P$ y $\pi\propto\psi/\lambda$, que es lo mismo que $\pi G=0$.`
    },
    { t: 'jefe', jefe: 'j-recesion' },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'reto', id: 'r7-d1', tipo: 'numero',
      md: r`Ciclo con $\lambda=0{,}2$ y $\mu=1{,}2$ por año. ¿Fracción del tiempo en recesión a la larga?`,
      respuesta: 0.2 / 1.4,
      porque: r`$\pi_1=\frac\lambda{\lambda+\mu}=\frac17\approx0{,}143$ (ej. 143).`
    },
    {
      t: 'reto', id: 'r7-d2', tipo: 'numero',
      md: r`A la larga, ¿cuántas recesiones empiezan, en promedio, por década?`,
      respuesta: 10 * (1.2 / 1.4) * 0.2,
      pista: r`La tasa de entrada en recesión es $\pi_0\lambda$: hay que estar en expansión y salir de ella.`,
      porque: r`$10\cdot\pi_0\lambda=10\cdot\tfrac67\cdot0{,}2\approx1{,}71$ recesiones por década.`
    },
    {
      t: 'reto', id: 'r7-d3', tipo: 'numero',
      md: r`Régimen de mercado de tres estados (alcista, lateral, bajista) con $G=\begin{pmatrix}-0{,}5&0{,}4&0{,}1\\0{,}5&-1&0{,}5\\0{,}2&0{,}8&-1\end{pmatrix}$ (por año). ¿Fracción del tiempo en régimen alcista?`,
      respuesta: (() => { /* πG = 0: π0 = (0,5π1 + 0,2π2)/0,5 ; resuelto abajo */ const a = [[-0.5, 0.5, 0.2], [0.4, -1, 0.8], [1, 1, 1]], b = [0, 0, 1];
        /* Cramer 3×3 */ const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
        const D = det(a), A0 = a.map((f, i) => [b[i], f[1], f[2]]); return det(A0) / D; })(),
      pista: r`Columna por columna, $\pi G=0$, más $\pi_0+\pi_1+\pi_2=1$.`,
      porque: r`De las columnas: $-0{,}5\pi_0+0{,}5\pi_1+0{,}2\pi_2=0$ y $0{,}4\pi_0-\pi_1+0{,}8\pi_2=0$. Resolviendo con la suma $1$: $\pi=\big(\tfrac{10}{23},\tfrac8{23},\tfrac5{23}\big)\approx(0{,}435;\ 0{,}348;\ 0{,}217)$. Algo más del $43\,\%$ del tiempo alcista.`
    },
    {
      t: 'reto', id: 'r7-d4', tipo: 'numero',
      md: r`Una cadena con cadena de saltos de estacionaria $\psi=(0{,}5;\ 0{,}5)$ y tasas $\lambda_0=1$, $\lambda_1=4$. ¿Cuánto vale $\pi_0$?`,
      respuesta: (0.5 / 1) / (0.5 / 1 + 0.5 / 4),
      trampas: [{ valor: 0.5, md: r`Esa es la fracción de los **saltos**. El tiempo se pondera por $1/\lambda_j$.` }],
      porque: r`$\pi_0\propto0{,}5/1$, $\pi_1\propto0{,}5/4$: $\pi_0=\frac{0{,}5}{0{,}625}=0{,}8$.`
    },
    {
      t: 'reto', id: 'r7-d5', tipo: 'numero',
      md: r`(Rincón, ej. 147.) Una cadena de dos estados con la misma tasa $\lambda=3$ en ambos. ¿Probabilidad de exactamente $2$ cambios de estado en un año?`,
      respuesta: 4.5 * Math.exp(-3),
      pista: r`Con tasas iguales, el número de saltos hasta $t$ es un Poisson$(\lambda)$.`,
      porque: r`Cada estancia es $\exp(3)$, siempre: los saltos forman un Poisson de tasa $3$ y $P(N_1=2)=e^{-3}\frac{3^2}{2!}\approx0{,}224$.`
    },
    {
      t: 'reto', id: 'r7-d6', tipo: 'vf',
      md: r`Si $\pi$ es estacionaria y la cadena parte con $X_0\sim\pi$, entonces $X_t\sim\pi$ para todo $t$.`,
      correcta: true,
      porque: r`$P(X_t=j)=\sum_i\pi_ip_{ij}(t)=(\pi P(t))_j=\pi_j$.`
    },
    {
      t: 'reto', id: 'r7-d7', tipo: 'vf',
      md: r`La estacionaria de una cadena a tiempo continuo es la misma que la de su cadena de saltos.`,
      correcta: false,
      porque: r`Solo si todas las $\lambda_j$ son iguales. En general $\pi_j\propto\psi_j/\lambda_j$.`
    }
  ]
};
