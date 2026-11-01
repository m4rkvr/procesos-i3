/* ============================================================
   content/niveles/r0.js — Salto 0 · Calificaciones que saltan
   (Rincón, cap. 5, pp. 145–150: procesos de saltos, Def. 5.1, Ej. 5.1–5.3)
   ============================================================ */

const r = String.raw;

export default {
  id: 'r0',
  mundo: 'riesgo',
  num: 0,
  titulo: 'Calificaciones que saltan',
  corto: 'Procesos de saltos',
  bajada: r`Un bono se queda en su calificación un tiempo al azar y salta a otra. Si la espera es exponencial y el destino no depende de cuánto esperó, eso es una cadena de Markov a tiempo continuo.`,
  vineta: 'escalera',
  apunte: '—',
  rincon: 'cap. 5, pp. 145–150',
  bloques: [
    { t: 'h', txt: 'De contar a cambiar de estado' },
    {
      t: 'p',
      md: r`En la [[nivel:p0|historia previa]] los eventos llegaban y se contaban. En la mesa de riesgo de un banco, los eventos **cambian el estado** de algo: una calificadora baja un bono de A a BBB; la economía entra en recesión; el inventario de un creador de mercado sube en una unidad; un depositante más retira su plata. Entre un cambio y el siguiente, el estado se queda quieto un tiempo al azar.`
    },
    {
      t: 'p',
      md: r`Rincón lo arma así: el proceso parte en $i_1$, se queda ahí un tiempo $T_{i_1}$, salta a $i_2\ne i_1$, se queda $T_{i_2}$, salta a $i_3$, y así. Los saltos ocurren en $W_n=T_{i_1}+\cdots+T_{i_n}$. Eso es un **proceso de saltos**. Para que sea de Markov hacen falta tres supuestos.`
    },
    {
      t: 'res', id: 'def-cmtc-rincon', kind: 'def', rot: 'Def. 5.1 · Rincón', nombre: 'Cadena de Markov a tiempo continuo', hot: true,
      hip: r`Un proceso de saltos $\{X_t\}$ en $S=\{0,1,\dots\}$ con tiempos de estancia $T_i$ y probabilidades de salto $p_{ij}$.`,
      tes: r`Es una **cadena de Markov a tiempo continuo** si
1. no explota: $\lim_n W_n=\infty$ c.s.;
2. salta siempre a otro estado: $p_{ij}\ge0$, $p_{ii}=0$, $\sum_jp_{ij}=1$;
3. las estancias son independientes entre sí y del destino del salto, y la de un estado no absorbente es $T_i\sim\exp(\lambda_i)$ ($\lambda_i=0$ si $i$ es absorbente);
4. las probabilidades de transición son estacionarias: $p_{ij}(t)=P(X_{t+s}=j\mid X_s=i)$ no depende de $s$.

Queda determinada por **tres** cosas: la distribución inicial, las tasas $\lambda_i$ y las probabilidades de salto $p_{ij}$.`,
      sim: r`$T_i\sim\exp(\lambda_i),\quad P=(p_{ij}),\ p_{ii}=0$`,
      idea: r`Un reloj exponencial decide **cuándo**; una moneda cargada $p_{i\cdot}$ decide **adónde**. Y no se hablan.`,
      rincon: [r`Rincón cita, sin demostrarlo, que un proceso de saltos es de Markov **si y solo si** las estancias en los estados no absorbentes son exponenciales. El apunte lo prueba desde la falta de memoria: [[nivel:n2|estado 2 de la cadena]].`]
    },
    {
      t: 'nota', tono: 'idea', titulo: 'Dos notaciones, la misma cadena',
      md: r`Rincón escribe $\lambda_i$ (tasa de salida), $p_{ij}$ (salto) y $G$ (generador). El apunte de Alegría, que usa el mundo de la cadena, escribe $v_i$, $r_{ij}$ y $Q$. Es lo mismo: $\lambda_i=v_i$, $p_{ij}=r_{ij}$, $G=Q$. Ojo: en Rincón $p_{ij}$ (sin $t$) es una probabilidad de **salto** y $p_{ij}(t)$ una de **transición** en un tiempo $t$; no son lo mismo.`
    },
    {
      t: 'reto', id: 'r0-predice', tipo: 'opcion', valor: 5,
      md: r`**Predice.** Un bono calificado A se queda en A, en promedio, $8$ años. Lleva $6$ años en A. ¿Cuánto le queda en A, en promedio, según el modelo de cadena?`,
      opciones: ['$8$ años', '$2$ años', '$14$ años'],
      correcta: 0,
      porque: r`$T_A\sim\exp(1/8)$ no tiene memoria: le quedan $8$ años en promedio, como a uno recién calificado. En la figura, sigue la trayectoria de un bono: escalones de largo exponencial.`
    },
    {
      t: 'fig', fig: 'calificaciones', id: 'fig-calificaciones', corto: 'Calificaciones',
      titulo: r`La calificación de un bono: estancias exponenciales y saltos a otra nota`,
      uso: r`Elige la calificación inicial y sortea otros bonos. El cursor recorre 30 años.`,
      md: r`Arriba, la trayectoria $X_t$ de un bono en la escalera AAA, AA, A, BBB, BB, B, D (impago). Cada escalón dura un $\exp(\lambda_i)$ y cada salto elige destino con las $p_{ij}$ de su fila; D es **absorbente** ($\lambda_D=0$). Abajo, la **cadena de saltos**: solo la secuencia de notas, sin los tiempos. El generador es estilizado, en la escala de las matrices que publican las calificadoras, no una matriz oficial.`
    },
    { t: 'h', txt: 'Tres ejemplos de Rincón, con nombre financiero' },
    {
      t: 'res', id: 'ej-cmtc-ejemplos', kind: 'extra', rot: 'Ej. 5.1–5.3', nombre: 'Poisson, primera ocurrencia y dos estados', hot: true,
      hip: r`Tres cadenas que vuelven en todo el capítulo.`,
      tes: r`- **Poisson** (Ej. 5.1): parte en $0$, $\lambda_i=\lambda$, $p_{i,i+1}=1$. Es la historia previa.
- **Primera ocurrencia** (Ej. 5.2): $S=\{0,1\}$, se queda en $0$ un $\exp(\lambda)$ y pasa a $1$ para siempre. Es el **impago**: el bono está vivo y, en un instante exponencial, cae. $p_{00}(t)=e^{-\lambda t}$, $p_{01}(t)=1-e^{-\lambda t}$, $p_{11}(t)=1$.
- **Dos estados** (Ej. 5.3): en $0$ un $\exp(\lambda)$, en $1$ un $\exp(\mu)$, y vuelta. Es la **expansión y la recesión**. Con $s=\lambda+\mu$:
$$p_{00}(t)=\frac\mu{s}+\frac\lambda{s}e^{-st},\quad p_{01}(t)=\frac\lambda{s}-\frac\lambda{s}e^{-st}.$$`,
      sim: r`$p_{00}(t)=\frac{\mu}{\lambda+\mu}+\frac{\lambda}{\lambda+\mu}e^{-(\lambda+\mu)t}$`,
      idea: r`La primera ocurrencia es el modelo de **forma reducida** del riesgo de crédito: el impago llega como el primer evento de un Poisson de intensidad $\lambda$.`
    },
    {
      t: 'nota', tono: 'trampa', titulo: 'Lo que el modelo no ve',
      md: r`Las calificaciones reales tienen **inercia**: un bono que acaba de bajar tiene más probabilidad de volver a bajar (el «momentum» de las calificaciones). Una cadena de Markov no lo puede capturar, porque solo mira el estado actual. Es la crítica clásica al modelo de Jarrow, Lando y Turnbull (1997), que igual se usa como punto de partida.`
    },
    {
      t: 'nota', tono: 'trampa', titulo: 'Rincón, p. 148: filas que no suman uno',
      md: r`Con espacio de estados **infinito** puede pasar que $\sum_jp_{ij}(t)<1$: la cadena «explota» (infinitos saltos en tiempo finito) y la probabilidad se escapa. Por eso Rincón pide $\lim W_n=\infty$. Con $S$ finito no pasa: $P(t)$ es siempre estocástica.`
    },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'reto', id: 'r0-d1', tipo: 'numero', unidad: 'años',
      md: r`Un bono en BB sale de BB a tasa $\lambda_{BB}=0{,}25$ por año. ¿Cuánto dura, en promedio, una estancia en BB?`,
      respuesta: 4,
      trampas: [{ valor: 0.25, md: r`Esa es la **tasa**. La estancia media es su recíproco.` }],
      porque: r`$T_{BB}\sim\exp(0{,}25)$: $E(T_{BB})=1/0{,}25=4$ años.`
    },
    {
      t: 'reto', id: 'r0-d2', tipo: 'numero',
      md: r`Con la misma tasa, ¿probabilidad de que el bono siga en BB después de $2$ años **sin ningún salto**?`,
      respuesta: Math.exp(-0.5),
      porque: r`$P(T_{BB}>2)=e^{-0{,}25\cdot2}=e^{-0{,}5}\approx0{,}6065$.`
    },
    {
      t: 'reto', id: 'r0-d3', tipo: 'numero',
      md: r`Desde BB, el próximo salto es a BBB con probabilidad $0{,}3$, a B con $0{,}6$ e impago con $0{,}1$. ¿Probabilidad de que los dos próximos saltos sean BB → B → D, si desde B el impago tiene probabilidad $0{,}25$?`,
      respuesta: 0.6 * 0.25,
      trampas: [{ valor: 0.1, md: r`Esa es la de caer a D **directo** desde BB. Se pedía el camino por B: producto de probabilidades de salto.` }],
      porque: r`Por la cadena de saltos: $p_{BB,B}\,p_{B,D}=0{,}6\cdot0{,}25=0{,}15$.`
    },
    {
      t: 'reto', id: 'r0-d4', tipo: 'numero', unidad: 'años',
      md: r`Si $\lambda_{BB}=0{,}25$ y $\lambda_B=0{,}5$, ¿tiempo esperado hasta el impago **por el camino** BB → B → D (dado ese camino)?`,
      respuesta: 1 / 0.25 + 1 / 0.5,
      pista: r`Las estancias son independientes del destino: se suman las medias.`,
      porque: r`$E(T_{BB})+E(T_B)=4+2=6$ años. Que la estancia no dependa del destino es lo que permite sumar así.`
    },
    {
      t: 'reto', id: 'r0-d5', tipo: 'numero',
      md: r`(Ej. 5.2.) El impago de un emisor llega como primera ocurrencia con $\lambda=0{,}02$ por año. ¿Cuánto vale $p_{01}(5)$, la probabilidad de impago en $5$ años?`,
      respuesta: 1 - Math.exp(-0.1),
      trampas: [{ valor: 0.1, md: r`$\lambda t=0{,}1$ es la aproximación de primer orden; la exacta es $1-e^{-\lambda t}$.` }],
      porque: r`$p_{01}(5)=1-e^{-0{,}02\cdot5}=1-e^{-0{,}1}\approx0{,}0952$.`
    },
    {
      t: 'reto', id: 'r0-d6', tipo: 'opcion',
      md: r`¿Qué **no** hace falta conocer para dejar especificada una cadena de Markov a tiempo continuo (Rincón, p. 149)?`,
      opciones: [
        { md: 'La matriz de transición $P(1)$ en un año' },
        { md: 'La distribución inicial', no: r`Sí hace falta: dice dónde parte la cadena.` },
        { md: r`Las tasas $\lambda_i$`, no: r`Sí hacen falta: dicen cuánto se queda en cada estado.` },
        { md: r`Las probabilidades de salto $p_{ij}$`, no: r`Sí hacen falta: dicen adónde salta.` }
      ],
      correcta: 0,
      porque: r`Con la inicial, las $\lambda_i$ y las $p_{ij}$ queda todo determinado; $P(t)$ **sale** de ahí (por el generador y Kolmogorov). No es un dato.`
    },
    {
      t: 'reto', id: 'r0-d7', tipo: 'vf',
      md: r`En una cadena de Markov a tiempo continuo, $p_{ii}=0$ implica $p_{ii}(t)=0$ para todo $t$.`,
      correcta: false,
      porque: r`$p_{ii}=0$ dice que un **salto** nunca va a $i$ mismo. Pero $p_{ii}(t)$ es estar en $i$ al tiempo $t$: incluye no haber saltado ($e^{-\lambda_it}$) y haber vuelto. Por ejemplo $p_{ii}(0)=1$.`
    }
  ]
};
