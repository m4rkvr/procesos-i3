/* ============================================================
   content/niveles/r2.js — Salto 2 · El generador G
   (Rincón §5.2: Prop. 5.3–5.5, Def. 5.2, Ej. 5.4–5.5, pp. 153–156)
   ============================================================ */

const r = String.raw;

export default {
  id: 'r2',
  mundo: 'riesgo',
  num: 2,
  titulo: 'El generador G',
  corto: 'Tasas de migración',
  bajada: r`Las matrices anuales se pueden multiplicar; las tasas instantáneas, se pueden **estimar**. El generador $G$ guarda todas las tasas de migración de una vez, y se lee directo de los datos.`,
  vineta: 'tangente',
  apunte: '—',
  rincon: '§5.2, pp. 153–156',
  bloques: [
    { t: 'h', txt: 'Derivar en cero' },
    {
      t: 'res', id: 'prop-derivada', kind: 'prop', rot: 'Prop. 5.3', nombre: r`$p_{ij}(t)$ es diferenciable`,
      hip: r`Cadena de Markov a tiempo continuo.`,
      tes: r`$$p_{ij}'(t)=-\lambda_ip_{ij}(t)+\lambda_i\sum_{k\ne i}p_{ik}\,p_{kj}(t).$$
En $t=0$: $p_{ij}'(0)=-\lambda_i$ si $i=j$, y $p_{ij}'(0)=\lambda_ip_{ij}$ si $i\ne j$.`,
      sim: r`$p_{ij}'(0)=-\lambda_i\delta_{ij}+\lambda_ip_{ij}$`,
      origen: 'rincon',
      demo: [
        { md: r`Se deriva la ecuación del primer salto (Prop. 5.1): el producto $e^{-\lambda_it}\int_0^te^{\lambda_is}(\cdots)ds$ da $-\lambda_i$ por él mismo más el integrando en $s=t$.`, por: 'regla del producto y teorema fundamental' },
        { md: r`En $t=0$, $p_{kj}(0)=\delta_{kj}$: $p_{ij}'(0)=-\lambda_i\delta_{ij}+\lambda_i\sum_{k\ne i}p_{ik}\delta_{kj}=-\lambda_i\delta_{ij}+\lambda_ip_{ij}$ (porque $p_{ii}=0$).`, por: 'evaluar' }
      ]
    },
    {
      t: 'res', id: 'def-generador-g', kind: 'def', rot: 'Def. 5.2', nombre: 'El generador infinitesimal G', hot: true,
      hip: r`Las derivadas en cero: $g_{ij}=p_{ij}'(0)$.`,
      tes: r`$$g_{ij}=\begin{cases}-\lambda_i&i=j,\\\lambda_ip_{ij}&i\ne j,\end{cases}\qquad G=\begin{pmatrix}-\lambda_0&\lambda_0p_{01}&\lambda_0p_{02}&\cdots\\\lambda_1p_{10}&-\lambda_1&\lambda_1p_{12}&\cdots\\\vdots&&\ddots\end{pmatrix}$$
con a) $g_{ij}\ge0$ si $i\ne j$; b) $g_{ii}\le0$; c) $\sum_jg_{ij}=0$. Una fila de ceros es un estado absorbente.`,
      sim: r`$g_{ij}=\lambda_ip_{ij},\quad g_{ii}=-\lambda_i,\quad\sum_jg_{ij}=0$`,
      idea: r`$g_{ij}$, para $j\ne i$, es la **tasa de migración** de $i$ a $j$: cuántas veces por año, por bono, pasa de $i$ a $j$.`,
      rincon: [r`Es el $Q$ del apunte (§9, §12): [[nivel:n4|estado 4 de la cadena]]. Ejemplos de Rincón: el Poisson tiene $g_{i,i+1}=\lambda$, $g_{ii}=-\lambda$ (Ej. 5.4); la cadena de dos estados, $G=\begin{pmatrix}-\lambda&\lambda\\\mu&-\mu\end{pmatrix}$ (Ej. 5.5).`]
    },
    {
      t: 'res', id: 'prop-g-determina', kind: 'prop', rot: 'Prop. 5.4 y 5.5', nombre: 'G determina la cadena, y la describe en tiempos cortos', hot: true,
      hip: r`$G$ generador de una cadena; $h\to0$.`,
      tes: r`De $G$ se recuperan los parámetros: $\lambda_i=-g_{ii}$ y $p_{ij}=-g_{ij}/g_{ii}$ ($i\ne j$, si $g_{ii}\ne0$). Y
$$p_{ii}(h)=1+g_{ii}h+o(h),\qquad p_{ij}(h)=g_{ij}h+o(h)\quad(i\ne j).$$`,
      sim: r`$P(h)=I+hG+o(h)$`,
      idea: r`En un día ($h=1/365$), la probabilidad de pasar de BBB a BB es casi $g_{BBB,BB}/365$.`
    },
    {
      t: 'reto', id: 'r2-predice', tipo: 'opcion', valor: 5,
      md: r`**Predice.** Para estimar la tasa de impago de los bonos BB, ¿qué conviene contar?`,
      opciones: [
        'Los impagos de bonos BB, divididos por los años-bono vividos en BB',
        'Los impagos de bonos BB, divididos por el número de bonos BB al inicio del año',
        'Solo los bonos que empezaron y terminaron el año en BB'
      ],
      correcta: 0,
      porque: r`Para una cadena, el estimador de máxima verosimilitud de $g_{ij}$ es $\hat g_{ij}=N_{ij}/T_i$: transiciones de $i$ a $j$ divididas por el **tiempo total** pasado en $i$. Usa también los bonos que llegaron o se fueron a mitad de año. En la figura, mira cómo se afina con más datos.`
    },
    {
      t: 'fig', fig: 'estimador', id: 'fig-estimador', corto: 'Estimar G',
      titulo: r`Estimar el generador con historias de bonos: $\hat g_{ij}=N_{ij}/T_i$`,
      uso: r`Elige cuántos años-bono observar y sortea otras historias.`,
      md: r`Se simulan historias de calificación con el generador de la escalera y se cuenta, para cada par, cuántas veces se pasó de $i$ a $j$ ($N_{ij}$) y cuánto tiempo se estuvo en $i$ ($T_i$). Las barras son $\hat g_{ij}$; las rayas, las tasas verdaderas. Con pocos datos las tasas pequeñas (los impagos de las notas altas) salen en cero; con muchos, se pegan. Es el estimador de Lando y Skødeberg (2002) para datos de calificaciones.`
    },
    {
      t: 'res', id: 'extra-estimador', kind: 'extra', rot: 'Extra', nombre: 'Estimar G con datos continuos',
      hip: r`Se observan trayectorias completas de una cadena: $N_{ij}$ saltos de $i$ a $j$ y un tiempo total $T_i$ pasado en $i$.`,
      tes: r`El estimador de máxima verosimilitud es $\hat g_{ij}=N_{ij}/T_i$ ($i\ne j$) y $\hat g_{ii}=-\sum_{j\ne i}\hat g_{ij}$.`,
      sim: r`$\hat g_{ij}=\dfrac{\#\{i\to j\}}{\text{tiempo en }i}$`,
      origen: 'extension',
      demo: [
        { md: r`Cada estancia en $i$ aporta a la verosimilitud $\lambda_ie^{-\lambda_i\tau}\cdot p_{ij}$ si termina saltando a $j$, o $e^{-\lambda_i\tau}$ si la observación se corta. Como $\lambda_ip_{ij}=g_{ij}$ y $\lambda_i=\sum_{j\ne i}g_{ij}$, el logaritmo de la verosimilitud es $\sum_{i\ne j}\big(N_{ij}\log g_{ij}-g_{ij}T_i\big)$.`, por: 'verosimilitud de las estancias' },
        { md: r`Derivando en $g_{ij}$: $N_{ij}/g_{ij}-T_i=0$, es decir, $\hat g_{ij}=N_{ij}/T_i$.`, por: 'maximizar' }
      ],
      rincon: [r`No está en Rincón; es la manera en que se estiman en la práctica las matrices de migración «de tiempo continuo», que aprovechan las fechas exactas de cada cambio de nota en vez de solo mirar el 1 de enero de cada año.`]
    },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'reto', id: 'r2-d1', tipo: 'matriz', nombres: ['IG', 'HY', 'D'],
      md: r`Un bono IG sale a tasa $\lambda_{IG}=0{,}05$ y siempre a HY. Un HY sale a tasa $0{,}15$: a IG con probabilidad $2/3$ y a D con $1/3$. D es absorbente. Escribe $G$ (por año).`,
      respuesta: [[-0.05, 0.05, 0], [0.10, -0.15, 0.05], [0, 0, 0]],
      pista: r`$g_{ij}=\lambda_ip_{ij}$ y $g_{ii}=-\lambda_i$; la fila de D es de ceros.`,
      porque: r`$g_{IG,HY}=0{,}05$; $g_{HY,IG}=0{,}15\cdot\tfrac23=0{,}10$, $g_{HY,D}=0{,}15\cdot\tfrac13=0{,}05$. Cada fila suma cero.`
    },
    {
      t: 'reto', id: 'r2-d2', tipo: 'numero',
      md: r`Con $G$ de una fila $(0{,}02;\ -0{,}10;\ 0{,}06;\ 0{,}02)$ para el estado BB (hacia BBB, BB, B y D), ¿cuánto vale $p_{BB,B}$, la probabilidad de que el próximo salto sea a B?`,
      respuesta: 0.6,
      trampas: [{ valor: 0.06, md: r`Esa es la **tasa** $g_{BB,B}$. Se divide por $\lambda_{BB}=0{,}10$.` }],
      porque: r`$p_{BB,B}=g_{BB,B}/\lambda_{BB}=0{,}06/0{,}10=0{,}6$.`
    },
    {
      t: 'reto', id: 'r2-d3', tipo: 'numero', unidad: 'por año',
      md: r`En una base de datos hay $1\,200$ años-bono en BBB; en ese tiempo se observaron $48$ bajadas a BB y $6$ impagos directos. ¿Cuánto vale $\hat g_{BBB,BB}$?`,
      respuesta: 48 / 1200,
      porque: r`$\hat g=N/T=48/1200=0{,}04$ por año.`
    },
    {
      t: 'reto', id: 'r2-d4', tipo: 'numero', unidad: 'por año',
      md: r`Con los mismos datos, ¿cuánto vale $\hat\lambda_{BBB}$, si además hubo $36$ subidas a A?`,
      respuesta: (48 + 6 + 36) / 1200,
      porque: r`$\hat\lambda_{BBB}=-\hat g_{BBB,BBB}=(48+6+36)/1200=0{,}075$ por año: una estancia media de unos $13{,}3$ años.`
    },
    {
      t: 'reto', id: 'r2-d5', tipo: 'numero',
      md: r`Si $g_{BBB,BB}=0{,}04$ por año, ¿probabilidad aproximada de bajar de BBB a BB **mañana** ($h=1/365$)?`,
      respuesta: 0.04 / 365, tol: 2e-6,
      porque: r`$p_{ij}(h)\approx g_{ij}h=0{,}04/365\approx0{,}00011$ (Prop. 5.5).`
    },
    {
      t: 'reto', id: 'r2-d6', tipo: 'vf',
      md: r`Las columnas de un generador suman cero.`,
      correcta: false,
      porque: r`Son las **filas**: $\sum_jg_{ij}=-\lambda_i+\lambda_i\sum_{j\ne i}p_{ij}=0$.`
    },
    {
      t: 'reto', id: 'r2-d7', tipo: 'opcion',
      md: r`¿Cuál es el generador del Poisson de parámetro $\lambda$ (Rincón, Ej. 5.4)?`,
      opciones: [
        { md: r`$g_{ii}=-\lambda$, $g_{i,i+1}=\lambda$, el resto $0$` },
        { md: r`$g_{ii}=\lambda$, $g_{i,i+1}=-\lambda$`, no: r`Al revés: la diagonal es negativa.` },
        { md: r`$g_{i,i+1}=1$, el resto $0$`, no: r`Esa es la matriz de **saltos** $p_{ij}$, no el generador.` },
        { md: r`$g_{ii}=-\lambda$, $g_{i,i+1}=g_{i,i-1}=\lambda/2$`, no: r`El Poisson nunca baja.` }
      ],
      correcta: 0,
      porque: r`$\lambda_i=\lambda$ y $p_{i,i+1}=1$: $g_{i,i+1}=\lambda$, $g_{ii}=-\lambda$.`
    }
  ]
};
