/* ============================================================
   content/niveles/r3.js — Salto 3 · Expansión y recesión: Kolmogorov
   (Rincón §5.3: ecuaciones retrospectivas y prospectivas, Ej. 5.6–5.9,
    la derivación intuitiva de pp. 162–164; ej. 142, 144, 146)
   ============================================================ */

const r = String.raw;

export default {
  id: 'r3',
  mundo: 'riesgo',
  num: 3,
  titulo: 'Expansión y recesión',
  corto: 'Ecuaciones de Kolmogorov',
  bajada: r`¿Probabilidad de estar en recesión dentro de un año, si hoy hay expansión? Hay que resolver un sistema de ecuaciones diferenciales: las de Kolmogorov, hacia atrás o hacia adelante.`,
  vineta: 'flechas',
  apunte: '—',
  rincon: '§5.3, pp. 156–159; pp. 162–164',
  bloques: [
    { t: 'h', txt: 'Hacia atrás' },
    {
      t: 'res', id: 'teo-retrospectiva', kind: 'teo', rot: '(5.8)–(5.9) · Rincón', nombre: 'Ecuaciones retrospectivas (backward)', hot: true,
      hip: r`Cadena de Markov a tiempo continuo con generador $G$.`,
      tes: r`$$p_{ij}'(t)=\sum_kg_{ik}\,p_{kj}(t),\qquad P'(t)=G\,P(t),\qquad P(0)=I.$$
Se cumplen **siempre** (son la Prop. 5.3 reescrita).`,
      sim: r`$P'=GP$`,
      idea: r`Hacia atrás: se mira lo que pasa en el intervalito $[0,h]$ del **principio**, desde el estado de partida $i$. Por eso $G$ va a la **izquierda** y el índice que se mueve es el primero.`,
      origen: 'rincon',
      demo: [
        { md: r`Por la Prop. 5.3, $p_{ij}'(t)=-\lambda_ip_{ij}(t)+\sum_{k\ne i}\lambda_ip_{ik}p_{kj}(t)$.`, por: 'Prop. 5.3' },
        { md: r`Con $g_{ii}=-\lambda_i$ y $g_{ik}=\lambda_ip_{ik}$ eso es $\sum_kg_{ik}p_{kj}(t)$.`, por: 'Def. 5.2' }
      ]
    },
    {
      t: 'res', id: 'teo-prospectiva', kind: 'teo', rot: '(5.10) · Rincón', nombre: 'Ecuaciones prospectivas (forward)', hot: true,
      hip: r`Cadena con generador $G$; con $S$ finito (o con hipótesis adicionales, como en los procesos de nacimiento y muerte).`,
      tes: r`$$p_{ij}'(t)=\sum_kp_{ik}(t)\,g_{kj},\qquad P'(t)=P(t)\,G.$$`,
      sim: r`$P'=PG$`,
      idea: r`Hacia adelante: el intervalito está al **final**, $[t,t+h]$, cuando la cadena llega a $j$. Por eso $G$ va a la **derecha** y el índice que se mueve es el segundo.`,
      rincon: [r`Rincón insiste: la retrospectiva siempre vale; la prospectiva puede fallar con infinitos estados. Con $S$ finito ambas valen y su única solución es $P(t)=e^{tG}$ ([[nivel:n6|estado 6 de la cadena]]).`]
    },
    {
      t: 'nota', tono: 'idea', titulo: 'Cómo no confundirlas (Rincón, pp. 162–164)',
      md: r`Escribe $p_{ij}(t+h)$ partiendo $[0,t+h]$ en dos. **Retrospectiva:** $[0,h]\cup[h,t+h]$; en el primer pedazo, desde $i$, pasa una cosa (a $k$, con prob. $g_{ik}h$) o nada; después hay que ir de $k$ a $j$ en tiempo $t$: aparece $p_{kj}(t)$. **Prospectiva:** $[0,t]\cup[t,t+h]$; primero hay que llegar de $i$ a un $k$ en tiempo $t$, $p_{ik}(t)$, y en el último pedazo saltar de $k$ a $j$: aparece $g_{kj}$.`
    },
    { t: 'h', txt: 'La cadena de dos estados, resuelta' },
    {
      t: 'p',
      md: r`La economía alterna entre **expansión** (0) y **recesión** (1). En la posguerra, en EE. UU., las expansiones han durado en promedio unos cinco años y las recesiones del orden de diez meses (fechas del NBER). Un modelo de cadena con $\lambda=1/5$ (salir de la expansión) y $\mu=1{,}2$ (salir de la recesión), por año, las reproduce en promedio.`
    },
    {
      t: 'res', id: 'prop-dos-rincon', kind: 'prop', rot: 'Ej. 5.3, 5.7, 5.9 · ej. 142, 146', nombre: 'Las cuatro probabilidades de la cadena de dos estados', hot: true,
      hip: r`$G=\begin{pmatrix}-\lambda&\lambda\\\mu&-\mu\end{pmatrix}$, $\lambda,\mu>0$.`,
      tes: r`$$P(t)=\frac1{\lambda+\mu}\begin{pmatrix}\mu&\lambda\\\mu&\lambda\end{pmatrix}+\frac{e^{-(\lambda+\mu)t}}{\lambda+\mu}\begin{pmatrix}\lambda&-\lambda\\-\mu&\mu\end{pmatrix}.$$`,
      sim: r`$p_{00}(t)=\frac{\mu}{\lambda+\mu}+\frac{\lambda}{\lambda+\mu}e^{-(\lambda+\mu)t}$`,
      idea: r`Un término constante (el equilibrio) más uno que se apaga a velocidad $\lambda+\mu$.`,
      origen: 'rincon',
      demo: [
        { md: r`Retrospectivas (Ej. 5.7): $p_{00}'=-\lambda p_{00}+\lambda p_{10}$ y $p_{10}'=-\mu p_{10}+\mu p_{00}$.`, por: r`$P'=GP$, columna $0$` },
        { md: r`Con $q_{00}=e^{\lambda t}p_{00}$ y $q_{10}=e^{\mu t}p_{10}$: $q_{00}'=\lambda e^{(\lambda-\mu)t}q_{10}$ y $q_{10}'=\mu e^{(\mu-\lambda)t}q_{00}$. Derivando la primera y usando la segunda: $q_{00}''+(\mu-\lambda)q_{00}'-\lambda\mu q_{00}=0$.`, por: 'factor integrante' },
        { md: r`Raíces de $r^2+(\mu-\lambda)r-\lambda\mu=0$: $r_1=\lambda$, $r_2=-\mu$. Con $q_{00}(0)=1$ y $q_{00}'(0)=0$: $q_{00}=\frac{\mu}{\lambda+\mu}e^{\lambda t}+\frac{\lambda}{\lambda+\mu}e^{-\mu t}$.`, por: 'ecuación de segundo orden' },
        { md: r`Volviendo, $p_{00}(t)=e^{-\lambda t}q_{00}(t)=\frac\mu{\lambda+\mu}+\frac\lambda{\lambda+\mu}e^{-(\lambda+\mu)t}$; las demás, por complemento y simetría.`, por: 'deshacer el cambio' }
      ],
      rincon: [r`Una vía más corta (la del apunte, §18): con $u=p_{00}-p_{10}$ las retrospectivas dan $u'=-(\lambda+\mu)u$, $u(0)=1$.`]
    },
    {
      t: 'reto', id: 'r3-predice', tipo: 'opcion', valor: 5,
      md: r`**Predice.** Hoy hay recesión. ¿Qué pasa con $p_{10}(t)$, la probabilidad de estar en expansión al cabo de $t$ años, cuando $t$ crece?`,
      opciones: [
        r`Sube y se acerca a $\mu/(\lambda+\mu)=6/7$`,
        'Sube hasta $1$: las recesiones siempre terminan',
        'Oscila: después de una expansión viene otra recesión'
      ],
      correcta: 0,
      porque: r`$p_{10}(t)=\frac\mu{\lambda+\mu}(1-e^{-(\lambda+\mu)t})\to\frac{1{,}2}{1{,}4}=\frac67$. La cadena olvida dónde partió; nunca llega a $1$ porque siempre puede volver a caer. En la figura: las dos curvas se juntan.`
    },
    {
      t: 'fig', fig: 'regimen', id: 'fig-regimen', corto: 'Ciclo',
      titulo: r`El ciclo económico como cadena de dos estados`,
      uso: r`Mueve la duración media de las expansiones y de las recesiones; sortea otro siglo.`,
      md: r`Arriba, $p_{00}(t)$ y $p_{10}(t)$ exactas (Kolmogorov) con su límite $\pi_0=\mu/(\lambda+\mu)$ y la tasa de olvido $\lambda+\mu$. Abajo, cien años simulados: las franjas son recesiones. Las lecturas comparan la fracción del tiempo en recesión con $\lambda/(\lambda+\mu)$.`
    },
    {
      t: 'nota', tono: 'trampa', titulo: 'Lo que el modelo no ve',
      md: r`En una cadena, la probabilidad de que una expansión termine «el próximo mes» no depende de cuánto lleva. Si las expansiones reales envejecen o no es una discusión empírica larga en macroeconomía; para la prueba basta con saber que la cadena **supone** que no.`
    },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'p',
      md: r`Usa $\lambda=0{,}2$ (expansión → recesión) y $\mu=1{,}2$ (recesión → expansión), por año.`
    },
    {
      t: 'reto', id: 'r3-d1', tipo: 'numero',
      md: r`Hoy hay expansión. ¿Probabilidad de estar en recesión dentro de un año, $p_{01}(1)$?`,
      respuesta: (0.2 / 1.4) * (1 - Math.exp(-1.4)),
      trampas: [{ valor: 1 - Math.exp(-0.2), md: r`Esa es la probabilidad de que la expansión **termine** antes de un año. Pero la recesión puede terminar también: hay que usar $P(t)$.` }],
      porque: r`$p_{01}(1)=\frac{0{,}2}{1{,}4}(1-e^{-1{,}4})\approx0{,}1076$.`
    },
    {
      t: 'reto', id: 'r3-d2', tipo: 'numero',
      md: r`¿Cuánto vale $\lim_{t\to\infty}p_{11}(t)$?`,
      respuesta: 0.2 / 1.4,
      porque: r`$\frac\lambda{\lambda+\mu}=\frac{0{,}2}{1{,}4}=\frac17\approx0{,}143$: a la larga, uno de cada siete años es de recesión.`
    },
    {
      t: 'reto', id: 'r3-d3', tipo: 'opcion',
      md: r`¿Cuál es la ecuación **retrospectiva** para $p_{10}(t)$?`,
      opciones: [
        { md: r`$p_{10}'=-\mu p_{10}+\mu p_{00}$` },
        { md: r`$p_{10}'=-\lambda p_{10}+\mu p_{11}$`, no: r`Esa es la **prospectiva** ($P'=PG$, fila 1, columna 0).` },
        { md: r`$p_{10}'=\mu p_{10}-\mu p_{00}$`, no: r`Signos al revés: la diagonal de $G$ es $-\mu$.` },
        { md: r`$p_{10}'=-(\lambda+\mu)p_{10}$`, no: r`Esa es la ecuación de $u=p_{00}-p_{10}$, no la de $p_{10}$.` }
      ],
      correcta: 0,
      porque: r`$P'=GP$, fila $1$ de $G$: $(\mu,-\mu)$. Entonces $p_{10}'=\mu p_{00}-\mu p_{10}$.`
    },
    {
      t: 'reto', id: 'r3-d4', tipo: 'numero',
      md: r`Hoy hay recesión. ¿Probabilidad de estar en expansión dentro de seis meses, $p_{10}(1/2)$?`,
      respuesta: (1.2 / 1.4) * (1 - Math.exp(-0.7)),
      porque: r`$\frac{1{,}2}{1{,}4}(1-e^{-0{,}7})\approx0{,}4315$.`
    },
    {
      t: 'reto', id: 'r3-d5', tipo: 'numero',
      md: r`(Rincón, ej. 144.) Para el Poisson, la retrospectiva es $p_{ij}'=-\lambda p_{ij}+\lambda p_{i+1,j}$. Con $\lambda=2$, ¿cuánto vale $p_{00}'(t)$ en $t=0$?`,
      respuesta: -2,
      porque: r`$p_{00}'(0)=-\lambda p_{00}(0)+\lambda p_{10}(0)=-2\cdot1+2\cdot0=-2=g_{00}$.`
    },
    {
      t: 'reto', id: 'r3-d6', tipo: 'vf',
      md: r`Las ecuaciones prospectivas de Kolmogorov se cumplen siempre, aunque el espacio de estados sea infinito.`,
      correcta: false,
      porque: r`Las que valen siempre son las **retrospectivas**. Las prospectivas requieren condiciones adicionales (con $S$ finito valen).`
    },
    {
      t: 'reto', id: 'r3-d7', tipo: 'numero', unidad: 'años',
      md: r`¿Con qué velocidad olvida la economía si hoy hay expansión o recesión? Da el tiempo característico $1/(\lambda+\mu)$.`,
      respuesta: 1 / 1.4,
      porque: r`El término transitorio es $e^{-1{,}4t}$: en unos $0{,}71$ años la diferencia entre partir en expansión o en recesión cae a un $37\,\%$.`
    }
  ]
};
