/* ============================================================
   content/jefes-riesgo.js — los jefes del mundo 2 de la I3: la mesa de riesgo

   Cadenas de Markov a tiempo continuo (Rincón, cap. 5). Uno es de libro,
   con su enunciado tal cual (Rincón, ej. 145, que ata la historia previa
   con este capítulo). Los demás son CASOS REALES de las finanzas,
   convertidos en ejercicios de prueba: la cifra del caso está en
   `contexto` (redondeada, con su fuente) y el modelo, nuestro y
   estilizado, en el enunciado. Cada respuesta se recalcula en
   pruebas/probar_riesgo.mjs (con e^{tG}, sistemas lineales y simulación).
   ============================================================ */

const r = String.raw;

/* La parte transitoria del ángel caído: B = [[-0,05, 0,05], [0,10, -0,15]]. */
const R1 = (-0.2 + Math.sqrt(0.04 - 4 * 0.0025)) / 2, R2 = (-0.2 - Math.sqrt(0.04 - 4 * 0.0025)) / 2;
const pIGHY = t => 0.05 * (Math.exp(R1 * t) - Math.exp(R2 * t)) / (R1 - R2);

export const JEFES_RIESGO = [
  /* -------------------------------------------------- Rincón 145 */
  {
    id: 'j-145',
    mundo: 'riesgo',
    nombre: 'Las órdenes informadas',
    fuente: 'Rincón · ej. 145',
    estrella: true,
    resumen: r`El puente entre la historia previa y la I3: un Poisson cuyos eventos cuentan solo con probabilidad $p$, escrito como cadena, con sus dos ecuaciones de Kolmogorov. Piensa en órdenes que llegan y en las que son «informadas».`,
    enunciado: r`Sea $\{N_t:t\ge0\}$ un proceso de Poisson de parámetro $\lambda$ y sean $Y_1,Y_2,\dots$ v.a.i.i.d. con distribución común $\text{Bernoulli}(p)$. Encuentre las ecuaciones de Kolmogorov retrospectivas y prospectivas del proceso
$$X_t=\sum_{j=1}^{N_t}Y_j.$$
Resuelva cualquiera de estos sistemas de ecuaciones y demuestre que para $j\ge i$,
$$p_{ij}(t)=e^{-\lambda pt}\frac{(\lambda pt)^{j-i}}{(j-i)!}.$$`,
    estrategia: r`Primero el **generador**: ¿qué eventos cambian el estado de $X$? Los que traen $Y=1$. Después, [[teo-retrospectiva|$P'=GP$]] y [[teo-prospectiva|$P'=PG$]] con ese $G$. Para resolver, la prospectiva con $i$ fijo y un factor integrante, como en el [[prop-pp-edo|tick 5 de la historia previa]].`,
    fases: [
      {
        id: 'j-145/f1', tipo: 'opcion',
        md: r`¿Cuál es el generador de $X$?`,
        opciones: [
          { md: r`$g_{i,i+1}=\lambda p$, $g_{ii}=-\lambda p$, el resto $0$` },
          { md: r`$g_{i,i+1}=\lambda$, $g_{ii}=-\lambda$`, no: r`Un evento con $Y=0$ no cambia el estado: no es un salto de $X$.` },
          { md: r`$g_{i,i+1}=\lambda p$, $g_{ii}=-\lambda$`, no: r`La fila no suma cero: los eventos con $Y=0$ no hacen salir del estado.` },
          { md: r`$g_{i,i+1}=\lambda p$, $g_{ii}=-\lambda$, $g_{ii}$ extra $=\lambda(1-p)$`, no: r`En un generador $g_{ii}=-\lambda_i$ y nunca hay «saltos a sí mismo».` }
        ],
        correcta: 0,
        porque: r`Los eventos que suben a $X$ forman el adelgazamiento $\text{PP}(\lambda p)$: $\lambda_i=\lambda p$, $p_{i,i+1}=1$.`
      },
      {
        id: 'j-145/f2', tipo: 'opcion',
        md: r`¿Cuál es la ecuación **retrospectiva**?`,
        opciones: [
          { md: r`$p_{ij}'(t)=-\lambda p\,p_{ij}(t)+\lambda p\,p_{i+1,j}(t)$` },
          { md: r`$p_{ij}'(t)=-\lambda p\,p_{ij}(t)+\lambda p\,p_{i,j-1}(t)$`, no: r`Esa es la **prospectiva**: se mueve el segundo índice.` },
          { md: r`$p_{ij}'(t)=\lambda p\,p_{ij}(t)-\lambda p\,p_{i+1,j}(t)$`, no: r`Signos al revés.` }
        ],
        correcta: 0,
        porque: r`$P'=GP$: $p_{ij}'=\sum_kg_{ik}p_{kj}=g_{ii}p_{ij}+g_{i,i+1}p_{i+1,j}$.`
      },
      {
        id: 'j-145/f3', tipo: 'opcion',
        md: r`¿Y la **prospectiva**?`,
        opciones: [
          { md: r`$p_{ij}'(t)=-\lambda p\,p_{ij}(t)+\lambda p\,p_{i,j-1}(t)$` },
          { md: r`$p_{ij}'(t)=-\lambda p\,p_{ij}(t)+\lambda p\,p_{i+1,j}(t)$`, no: r`Esa es la retrospectiva.` },
          { md: r`$p_{ij}'(t)=-\lambda\,p_{ij}(t)+\lambda p\,p_{i,j-1}(t)$`, no: r`La diagonal es $-\lambda p$.` }
        ],
        correcta: 0,
        porque: r`$P'=PG$: $p_{ij}'=\sum_kp_{ik}g_{kj}=p_{i,j-1}g_{j-1,j}+p_{ij}g_{jj}$.`
      },
      {
        id: 'j-145/f4', tipo: 'numero',
        md: r`Con $\lambda=10$ órdenes por minuto y $p=0{,}2$, ¿cuánto vale $p_{02}(1)$?`,
        respuesta: 2 * Math.exp(-2),
        trampas: [{ valor: Math.exp(-10) * 50, md: r`Usaste $\lambda$ en vez de $\lambda p$.` }],
        porque: r`$e^{-2}\frac{2^2}{2!}=2e^{-2}\approx0{,}2707$.`
      },
      {
        id: 'j-145/f5', tipo: 'numero',
        md: r`Con los mismos datos, ¿cuánto vale $p_{33}(0{,}5)$?`,
        respuesta: Math.exp(-1),
        porque: r`$p_{ii}(t)=e^{-\lambda pt}=e^{-2\cdot0{,}5}=e^{-1}\approx0{,}3679$: ninguna orden informada en medio minuto.`
      },
      {
        id: 'j-145/bonus', tipo: 'numero', bonus: true,
        md: r`**Bonus.** ¿Cuánto vale $E(X_3-X_0)$ con esos datos?`,
        respuesta: 6,
        porque: r`$X_3-X_0\sim\text{Poisson}(\lambda p\cdot3)=\text{Poisson}(6)$: media $6$.`
      }
    ],
    desarrollo: [
      { md: r`$X$ solo cambia cuando llega un evento con $Y=1$, y entonces sube en uno. Por el adelgazamiento (Rincón, ej. 129) esos eventos forman un Poisson de parámetro $\lambda p$: $X$ es una cadena con $\lambda_i=\lambda p$ y $p_{i,i+1}=1$, es decir $g_{ii}=-\lambda p$, $g_{i,i+1}=\lambda p$.`, por: 'generador' },
      { md: r`Retrospectivas ($P'=GP$): $p_{ij}'(t)=-\lambda p\,p_{ij}(t)+\lambda p\,p_{i+1,j}(t)$.`, por: '(5.8)' },
      { md: r`Prospectivas ($P'=PG$): $p_{ii}'=-\lambda p\,p_{ii}$ y $p_{ij}'=-\lambda p\,p_{ij}+\lambda p\,p_{i,j-1}$ para $j>i$.`, por: '(5.10)' },
      { md: r`Con $i$ fijo: $p_{ii}(t)=e^{-\lambda pt}$. Con $q_j(t)=e^{\lambda pt}p_{ij}(t)$: $q_j'=\lambda p\,q_{j-1}$, $q_j(0)=0$ para $j>i$, $q_i=1$. Iterando, $q_j=\frac{(\lambda pt)^{j-i}}{(j-i)!}$.`, por: 'factor integrante e inducción' },
      { md: r`Así $p_{ij}(t)=e^{-\lambda pt}\frac{(\lambda pt)^{j-i}}{(j-i)!}$ para $j\ge i$ (y $0$ si $j<i$).`, por: 'conclusión' }
    ],
    compacto: r`$G$: $g_{ii}=-\lambda p$, $g_{i,i+1}=\lambda p$ (solo los eventos con $Y=1$ son saltos).

Retro: $p_{ij}'=-\lambda p\,p_{ij}+\lambda p\,p_{i+1,j}$. Pro: $p_{ij}'=-\lambda p\,p_{ij}+\lambda p\,p_{i,j-1}$.

Pro con $i$ fijo: $p_{ii}=e^{-\lambda pt}$; $q_j=e^{\lambda pt}p_{ij}$ cumple $q_j'=\lambda pq_{j-1}$ ⇒ $q_j=\frac{(\lambda pt)^{j-i}}{(j-i)!}$ ⇒ $p_{ij}(t)=e^{-\lambda pt}\frac{(\lambda pt)^{j-i}}{(j-i)!}$.`,
    trampas: [
      r`Poner $g_{ii}=-\lambda$: los eventos con $Y=0$ no son saltos.`,
      r`Cruzar las ecuaciones: en la retrospectiva se mueve el primer índice ($p_{i+1,j}$), en la prospectiva el segundo ($p_{i,j-1}$).`,
      r`Olvidar $p_{ij}(t)=0$ para $j<i$.`
    ]
  },

  /* -------------------------------------------------- el ciclo económico */
  {
    id: 'j-recesion',
    mundo: 'riesgo',
    nombre: 'Expansión y recesión',
    fuente: 'Caso real · el ciclo económico (NBER)',
    estrella: true,
    resumen: r`La cadena de dos estados de Rincón con las duraciones reales del ciclo de EE. UU.: generador, probabilidades de transición, equilibrio y falta de memoria.`,
    contexto: r`El comité de fechado de ciclos del **NBER** (National Bureau of Economic Research) marca los picos y valles de la economía de EE. UU. En la posguerra, las expansiones han durado en promedio **unos cinco años** y las recesiones **del orden de diez meses**; la más corta de la historia fue la de la pandemia, de **solo dos meses** (febrero a abril de 2020). Los bancos proyectan sus pérdidas bajo escenarios de recesión, y modelar el ciclo como una cadena de dos estados es el punto de partida más simple.`,
    enunciado: r`La economía alterna entre expansión (E) y recesión (R) como una cadena de Markov a tiempo continuo: sale de E a tasa $\lambda=0{,}2$ por año y de R a tasa $\mu=1{,}2$ por año.

(a) Escriba el generador $G$.

(b) Hoy hay expansión. Calcule la probabilidad de estar en recesión dentro de un año.

(c) A la larga, ¿qué fracción del tiempo hay recesión? (Rincón, ej. 143.)

(d) ¿Cuántas recesiones empiezan, en promedio, por década, a la larga?

(e) Una recesión lleva ya un año. ¿Probabilidad de que dure al menos otro semestre?`,
    estrategia: r`(a) es la [[def-generador-g|Def. 5.2]] con dos estados. (b) sale de [[prop-dos-rincon|$P(t)$ explícita]]. (c) es la [[prop-estacionaria-g|estacionaria]]. Para (d), piensa en el flujo: estar en E y salir. (e) es la falta de memoria.`,
    fases: [
      {
        id: 'j-recesion/f1', tipo: 'matriz', nombres: ['E', 'R'],
        md: r`(a) Escribe $G$.`,
        respuesta: [[-0.2, 0.2], [1.2, -1.2]],
        porque: r`$G=\begin{pmatrix}-0{,}2&0{,}2\\1{,}2&-1{,}2\end{pmatrix}$: filas que suman cero.`
      },
      {
        id: 'j-recesion/f2', tipo: 'numero',
        md: r`(b) $p_{ER}(1)$.`,
        respuesta: (0.2 / 1.4) * (1 - Math.exp(-1.4)),
        trampas: [{ valor: 1 - Math.exp(-0.2), md: r`Eso es que la expansión termine antes de un año; pero la recesión también puede terminar. Usa $P(t)$.` }],
        porque: r`$\frac{\lambda}{\lambda+\mu}(1-e^{-(\lambda+\mu)})=\frac17(1-e^{-1{,}4})\approx0{,}1076$.`
      },
      {
        id: 'j-recesion/f3', tipo: 'numero',
        md: r`(c) Fracción del tiempo en recesión a la larga.`,
        respuesta: 1 / 7,
        porque: r`$\pi_R=\frac\lambda{\lambda+\mu}=\frac{0{,}2}{1{,}4}=\frac17\approx0{,}143$.`
      },
      {
        id: 'j-recesion/f4', tipo: 'numero',
        md: r`(d) Recesiones por década, a la larga.`,
        respuesta: 10 * (6 / 7) * 0.2,
        trampas: [{ valor: 2, md: r`$10\lambda=2$ supone que siempre se está en expansión. Solo se puede **entrar** en recesión desde una expansión: $\pi_E\lambda$.` }],
        porque: r`Tasa de entradas: $\pi_E\lambda=\frac67\cdot0{,}2$; por década, $\approx1{,}71$.`
      },
      {
        id: 'j-recesion/f5', tipo: 'numero',
        md: r`(e) Lleva un año en recesión: ¿probabilidad de que dure al menos otro semestre?`,
        respuesta: Math.exp(-0.6),
        trampas: [{ valor: Math.exp(-1.8), md: r`Eso es $P(T_R>1{,}5)$ sin condición. Sin memoria: $P(T_R>0{,}5)$.` }],
        porque: r`$P(T_R>1{,}5\mid T_R>1)=P(T_R>0{,}5)=e^{-1{,}2\cdot0{,}5}=e^{-0{,}6}\approx0{,}549$. En la realidad, ¿las recesiones largas se vuelven más o menos probables de terminar? El modelo no lo sabe: supone que da igual.`
      },
      {
        id: 'j-recesion/bonus', tipo: 'numero', bonus: true,
        md: r`**Bonus.** Hoy hay expansión: ¿probabilidad de estar en expansión dentro de **dos** años?`,
        respuesta: 1.2 / 1.4 + (0.2 / 1.4) * Math.exp(-2.8),
        porque: r`$p_{EE}(2)=\frac67+\frac17e^{-2{,}8}\approx0{,}8658$.`
      }
    ],
    desarrollo: [
      { md: r`$\lambda_E=0{,}2$, $\lambda_R=1{,}2$, $p_{ER}=p_{RE}=1$: $G=\begin{pmatrix}-0{,}2&0{,}2\\1{,}2&-1{,}2\end{pmatrix}$.`, por: 'Def. 5.2' },
      { md: r`Kolmogorov (Ej. 5.7): $p_{ER}(t)=\frac{\lambda}{\lambda+\mu}\big(1-e^{-(\lambda+\mu)t}\big)$; con $t=1$, $\frac17(1-e^{-1{,}4})\approx0{,}1076$.`, por: 'Ej. 5.3' },
      { md: r`$\pi G=0$: $-0{,}2\pi_E+1{,}2\pi_R=0$, con $\pi_E+\pi_R=1$: $\pi=(\tfrac67,\tfrac17)$. La fracción del tiempo en R tiende a $\pi_R$ (ej. 143).`, por: 'Prop. 5.8' },
      { md: r`A la larga, las entradas en recesión ocurren a tasa $\pi_E\cdot\lambda=\tfrac67\cdot0{,}2\approx0{,}171$ por año: $\approx1{,}71$ por década.`, por: 'flujo estacionario' },
      { md: r`$T_R\sim\exp(1{,}2)$ no tiene memoria: $P(T_R>1{,}5\mid T_R>1)=e^{-0{,}6}\approx0{,}549$.`, por: 'falta de memoria' }
    ],
    compacto: r`$G=\begin{pmatrix}-0{,}2&0{,}2\\1{,}2&-1{,}2\end{pmatrix}$.

(b) $p_{ER}(1)=\frac17(1-e^{-1{,}4})\approx0{,}108$. (c) $\pi_R=\frac17$. (d) $10\cdot\pi_E\lambda=10\cdot\frac67\cdot0{,}2\approx1{,}71$. (e) $e^{-0{,}6}\approx0{,}549$.`,
    trampas: [
      r`Responder (b) con $1-e^{-\lambda}$: olvida que la recesión puede terminar.`,
      r`En (d), multiplicar $\lambda$ por el tiempo total: solo se entra a R desde E.`,
      r`Confundir duración media con tasa: $\mu=1{,}2$ por año es una recesión media de $10$ meses.`
    ]
  },

  /* -------------------------------------------------- el creador de mercado */
  {
    id: 'j-inventario',
    mundo: 'riesgo',
    nombre: 'El inventario del creador de mercado',
    fuente: 'Caso real · creación de mercado (Avellaneda y Stoikov, 2008)',
    resumen: r`Un nacimiento y muerte con topes: el inventario sube cuando le venden y baja cuando le compran. Generador, saltos, equilibrio por balance detallado y un tiempo de primera visita.`,
    contexto: r`Un **creador de mercado** (*market maker*) ofrece comprar y vender a la vez y gana la diferencia (el *spread*). Su riesgo es el **inventario**: si le venden más de lo que le compran, acumula una posición que puede perder valor. Por eso opera con **topes** de inventario y, al acercarse a ellos, inclina sus precios para atraer el flujo contrario: es el modelo de Avellaneda y Stoikov (2008), base de muchos algoritmos de creación de mercado.`,
    enunciado: r`El inventario $q_t$ de un creador de mercado toma valores en $\{-2,-1,0,1,2\}$. Mientras $q<2$, los clientes le **venden** una unidad a tasa $3$ por minuto ($q$ sube en uno); mientras $q>-2$, le **compran** una a tasa $2$ por minuto ($q$ baja en uno). En los topes deja de cotizar ese lado.

(a) Escriba el generador.

(b) Con $q=0$: ¿tasa de salida y probabilidad de que el próximo cambio sea una compra suya (q sube)?

(c) Calcule la distribución estacionaria. ¿Qué fracción del tiempo pasa en el tope $+2$?

(d) ¿Inventario medio a la larga?

(e) Partiendo de $q=0$, ¿tiempo esperado hasta tocar el tope $+2$?`,
    estrategia: r`Es un [[def-nym|nacimiento y muerte]] en cinco estados con $\lambda_q=3$ y $\mu_q=2$. Para (c), [[prop-nym-pi|balance entre vecinos]]: $\pi_{q+1}=\frac32\pi_q$. Para (e), [[prop-primer-paso|el primer salto]], un sistema de cuatro ecuaciones.`,
    fases: [
      {
        id: 'j-inventario/f1', tipo: 'matriz', nombres: ['−2', '−1', '0', '1', '2'],
        md: r`(a) Escribe $G$ (filas y columnas de $-2$ a $2$).`,
        respuesta: [[-3, 3, 0, 0, 0], [2, -5, 3, 0, 0], [0, 2, -5, 3, 0], [0, 0, 2, -5, 3], [0, 0, 0, 2, -2]],
        pista: r`Tridiagonal: $3$ arriba de la diagonal, $2$ abajo, y la diagonal para que cada fila sume cero. En los topes falta un lado.`,
        porque: r`En $-2$ solo puede subir ($-3$, $3$); en $2$ solo bajar ($2$, $-2$); en medio, $2$, $-5$, $3$.`
      },
      {
        id: 'j-inventario/f2', tipo: 'numero',
        md: r`(b) Con $q=0$, ¿probabilidad de que el próximo cambio sea una subida?`,
        respuesta: 0.6,
        porque: r`$\frac{3}{3+2}=0{,}6$; la tasa de salida es $5$ (estancia media de $12$ segundos).`
      },
      {
        id: 'j-inventario/f3', tipo: 'numero',
        md: r`(c) Fracción del tiempo en el tope $+2$.`,
        respuesta: Math.pow(1.5, 4) / [0, 1, 2, 3, 4].reduce((s, k) => s + Math.pow(1.5, k), 0),
        trampas: [{ valor: 0.2, md: r`Eso sería si las tasas fueran iguales. Con $3$ contra $2$, el inventario se carga hacia arriba.` }],
        porque: r`$\pi_q\propto(3/2)^{q+2}$: pesos $1;\ 1{,}5;\ 2{,}25;\ 3{,}375;\ 5{,}0625$, que suman $13{,}1875$. $\pi_{+2}=5{,}0625/13{,}1875\approx0{,}384$.`
      },
      {
        id: 'j-inventario/f4', tipo: 'numero',
        md: r`(d) Inventario medio a la larga.`,
        respuesta: 10 / 13.1875,
        porque: r`$\sum q\pi_q=\frac{-2(1)-1(1{,}5)+0+1(3{,}375)+2(5{,}0625)}{13{,}1875}=\frac{10}{13{,}1875}\approx0{,}758$.`
      },
      {
        id: 'j-inventario/f5', tipo: 'numero', unidad: 'min',
        md: r`(e) Desde $q=0$, ¿tiempo esperado hasta tocar $+2$?`,
        respuesta: 122 / 81,
        pista: r`$m_2=0$; $m_1=\frac15+\frac35m_2+\frac25m_0$; $m_0=\frac15+\frac35m_1+\frac25m_{-1}$; $m_{-1}=\frac15+\frac35m_0+\frac25m_{-2}$; $m_{-2}=\frac13+m_{-1}$.`,
        porque: r`Resolviendo de abajo hacia arriba: $m_{-1}=m_0+\tfrac59$, y $m_0=\tfrac15+\tfrac35m_1+\tfrac25(m_0+\tfrac59)$… queda $m_0=\tfrac{122}{81}\approx1{,}51$ minutos.`
      },
      {
        id: 'j-inventario/bonus', tipo: 'numero', bonus: true,
        md: r`**Bonus.** ¿Qué fracción del tiempo cotiza **los dos lados** (no está en ningún tope)?`,
        respuesta: (1.5 + 2.25 + 3.375) / 13.1875,
        porque: r`$1-\pi_{-2}-\pi_{+2}=\frac{1{,}5+2{,}25+3{,}375}{13{,}1875}\approx0{,}540$: casi la mitad del tiempo tiene un lado apagado. Por eso conviene inclinar los precios.`
      }
    ],
    desarrollo: [
      { md: r`Nacimiento y muerte en $\{-2,\dots,2\}$ con $\lambda_q=3$ ($q<2$) y $\mu_q=2$ ($q>-2$): $G$ tridiagonal con $3$ sobre la diagonal y $2$ bajo ella.`, por: '§5.4' },
      { md: r`En $0$: dos relojes, $3$ y $2$; $\lambda_0=5$ y $p_{0,1}=3/5$.`, por: '(5.11)' },
      { md: r`Balance entre vecinos: $3\pi_q=2\pi_{q+1}$, así que $\pi_q\propto(3/2)^{q+2}$; normalizando, $\pi\approx(0{,}076;\ 0{,}114;\ 0{,}171;\ 0{,}256;\ 0{,}384)$.`, por: 'Prop. 5.8 + balance' },
      { md: r`$E(q)=\sum q\pi_q=10/13{,}1875\approx0{,}758$.`, por: 'definición' },
      { md: r`Primer salto hacia $+2$: $m_{-2}=\tfrac13+m_{-1}$; $m_q=\tfrac15+\tfrac35m_{q+1}+\tfrac25m_{q-1}$ para $q=-1,0,1$; $m_2=0$. La solución es $m=(2{,}395;\ 2{,}062;\ 1{,}506;\ 0{,}802;\ 0)$.`, por: 'análisis del primer salto' }
    ],
    compacto: r`N y M en $\{-2..2\}$, $\lambda=3$, $\mu=2$. (b) $\lambda_0=5$, $p_{0,1}=0{,}6$. (c) $\pi_q\propto1{,}5^{q+2}$, $\pi_{+2}\approx0{,}384$. (d) $E(q)\approx0{,}758$. (e) $m_0=122/81\approx1{,}51$ min.`,
    trampas: [
      r`Poner $-5$ en los topes: ahí solo hay un reloj.`,
      r`Suponer que el inventario se reparte igual: con flujo desbalanceado se carga hacia un lado.`,
      r`En (e), olvidar que en $-2$ la estancia media es $1/3$, no $1/5$.`
    ]
  },

  /* -------------------------------------------------- SVB */
  {
    id: 'j-svb',
    mundo: 'riesgo',
    nombre: 'La corrida de Silicon Valley Bank',
    fuente: 'Caso real · marzo de 2023',
    estrella: true,
    resumen: r`Una corrida bancaria como contagio: cada depositante alarmado alarma a otros. Un proceso de Yule con su media, su varianza, su tiempo de duplicación y cuánto tarda en llegar a mil.`,
    contexto: r`El 9 de marzo de 2023, los depositantes de **Silicon Valley Bank** retiraron unos **USD 42 mil millones en un solo día**, y para la mañana siguiente habían pedido retirar otros **USD 100 mil millones**. El banco fue cerrado el **10 de marzo**. El informe de la Reserva Federal destacó la velocidad: los avisos corrían por redes sociales y chats de inversionistas, y cada cliente que retiraba empujaba a otros. Es un contagio: el modelo más simple es un nacimiento puro con tasa proporcional al número de alarmados.`,
    enunciado: r`(Modelo estilizado.) El número $X_t$ de depositantes alarmados es un proceso de Yule: parte con $X_0=10$ y cada alarmado alarma a otro a tasa $\lambda=0{,}5$ por hora, independientemente.

(a) ¿Número esperado de alarmados a las $10$ horas?

(b) Su desviación estándar (Rincón, ej. 148).

(c) ¿Probabilidad de que en la primera hora no se alarme nadie nuevo?

(d) ¿Cada cuánto se duplica la media?

(e) ¿Tiempo esperado hasta llegar a $1000$ alarmados?`,
    estrategia: r`[[prop-yule|Yule]]: $\lambda_n=\lambda n$. Media y varianza del ej. 148. Para (e), un [[def-nacimiento-puro|nacimiento puro]] pasa por cada estado una vez: el tiempo es una suma de exponenciales de tasas $\lambda n$.`,
    fases: [
      {
        id: 'j-svb/f1', tipo: 'numero', tol: 0.5,
        md: r`(a) $E(X_{10})$.`,
        respuesta: 10 * Math.exp(5),
        trampas: [{ valor: 60, md: r`Eso es crecimiento lineal ($10+10\cdot0{,}5\cdot10$). Cada alarmado alarma: es exponencial.` }],
        porque: r`$ke^{\lambda t}=10e^5\approx1484$.`
      },
      {
        id: 'j-svb/f2', tipo: 'numero', tol: 0.5,
        md: r`(b) $\sqrt{\operatorname{Var}(X_{10})}$.`,
        respuesta: Math.sqrt(10 * Math.exp(10) * (1 - Math.exp(-5))),
        porque: r`$\operatorname{Var}=ke^{2\lambda t}(1-e^{-\lambda t})=10e^{10}(1-e^{-5})\approx218\,780$; desviación $\approx468$.`
      },
      {
        id: 'j-svb/f3', tipo: 'numero', tol: 2e-4,
        md: r`(c) ¿Probabilidad de ningún alarmado nuevo en la primera hora?`,
        respuesta: Math.exp(-5),
        porque: r`$p_{kk}(t)=e^{-\lambda kt}=e^{-5}\approx0{,}0067$.`
      },
      {
        id: 'j-svb/f4', tipo: 'numero', unidad: 'h',
        md: r`(d) Tiempo de duplicación de la media.`,
        respuesta: Math.log(2) / 0.5,
        porque: r`$\ln2/\lambda\approx1{,}39$ horas.`
      },
      {
        id: 'j-svb/f5', tipo: 'numero', unidad: 'h', tol: 0.02,
        md: r`(e) Tiempo esperado hasta llegar a $1000$ alarmados.`,
        respuesta: (() => { let s = 0; for (let n = 10; n < 1000; n++) s += 1 / (0.5 * n); return s; })(),
        pista: r`En $n$ se queda un $\exp(0{,}5n)$: suma $\sum_{n=10}^{999}\frac1{0{,}5n}$.`,
        porque: r`$\sum_{n=10}^{999}\frac2n\approx2\ln(1000/10)\approx9{,}3$ horas. La media llega a $1000$ en $2\ln100\approx9{,}2$ horas: el ritmo lo marca el logaritmo del cociente.`
      },
      {
        id: 'j-svb/bonus', tipo: 'numero', bonus: true,
        md: r`**Bonus.** El coeficiente de variación a las $10$ horas, $\sqrt{\operatorname{Var}}/E$.`,
        respuesta: Math.sqrt(1 - Math.exp(-5)) / Math.sqrt(10),
        porque: r`$\sqrt{(1-e^{-\lambda t})/k}\to1/\sqrt k\approx0{,}316$: no se achica con el tiempo. El azar de las primeras horas queda congelado en el tamaño de la corrida.`
      }
    ],
    desarrollo: [
      { md: r`Yule con $k=10$, $\lambda=0{,}5$: $X_t-10$ es binomial negativa con $r=10$ y $p=e^{-0{,}5t}$ (Prop. 5.7).`, por: 'Prop. 5.7' },
      { md: r`$E(X_{10})=10e^5\approx1484$; $\operatorname{Var}(X_{10})=10e^{10}(1-e^{-5})$, desviación $\approx468$.`, por: 'ej. 148' },
      { md: r`$p_{10,10}(1)=e^{-0{,}5\cdot10}=e^{-5}$.`, por: 'estancia en 10' },
      { md: r`Duplicación: $e^{0{,}5t}=2\Rightarrow t=2\ln2\approx1{,}39$ h.`, por: 'media exponencial' },
      { md: r`El tiempo hasta $1000$ es $\sum_{n=10}^{999}T_n$ con $T_n\sim\exp(0{,}5n)$: media $\sum_n\frac2n\approx9{,}31$ h.`, por: 'nacimiento puro' }
    ],
    compacto: r`Yule, $k=10$, $\lambda=0{,}5$/h.

(a) $10e^5\approx1484$. (b) $\sqrt{10e^{10}(1-e^{-5})}\approx468$. (c) $e^{-5}$. (d) $2\ln2\approx1{,}39$ h. (e) $\sum_{10}^{999}2/n\approx9{,}31$ h.`,
    trampas: [
      r`Tratar el contagio como lineal: con tasas $\lambda n$ la media es exponencial.`,
      r`En (c), usar $e^{-\lambda t}$: son diez relojes, tasa $10\lambda$.`,
      r`En (e), usar $\ln(1000)/\lambda$: se parte de $10$, no de $1$.`
    ]
  },

  /* -------------------------------------------------- la canasta de bonos */
  {
    id: 'j-cartera',
    mundo: 'riesgo',
    nombre: 'La canasta que se apaga',
    fuente: 'Caso real · canastas de impago y Rincón, ej. 149',
    resumen: r`Una canasta de bonos que van cayendo de a uno: muerte pura. Primer impago, último impago y el área bajo la trayectoria del ej. 149, que resulta ser el total de cupones.`,
    contexto: r`En los años 2000 se negociaban derivados de crédito sobre **canastas** de emisores: el *first-to-default* pagaba al primer impago de la canasta, el *nth-to-default* al $n$-ésimo. Su precio dependía de cuán juntos cayeran los emisores. En 2008 llegaron muchos impagos a la vez, y los modelos que suponían (o casi) independencia se quedaron cortos.`,
    enunciado: r`Una canasta de $N=5$ bonos. Cada bono vivo cae en impago a tasa $\mu=0{,}1$ por año, independientemente de los demás; $X_t$ = bonos vivos (muerte pura con $\mu_k=k\mu$).

(a) ¿Tiempo esperado hasta el primer impago?

(b) ¿Probabilidad de que no haya impagos el primer año?

(c) ¿Tiempo esperado hasta que caigan todos?

(d) Cada bono vivo paga un cupón de $1$ por año. ¿Cupones esperados hasta el último impago? (Rincón, ej. 149.)

(e) ¿Tiempo esperado entre el segundo y el tercer impago?`,
    estrategia: r`[[prop-muerte-pura|Muerte pura]]: con $k$ vivos se espera un $\exp(k\mu)$. El área de la trayectoria es la suma de altura por duración.`,
    fases: [
      {
        id: 'j-cartera/f1', tipo: 'numero', unidad: 'años',
        md: r`(a) Primer impago.`,
        respuesta: 2,
        trampas: [{ valor: 10, md: r`$1/\mu$ es la vida de **un** bono. Con cinco relojes, el primero suena a tasa $5\mu$.` }],
        porque: r`$\exp(5\cdot0{,}1)$: media $2$ años.`
      },
      {
        id: 'j-cartera/f2', tipo: 'numero',
        md: r`(b) Ningún impago el primer año.`,
        respuesta: Math.exp(-0.5),
        porque: r`$e^{-5\mu}=e^{-0{,}5}\approx0{,}607$.`
      },
      {
        id: 'j-cartera/f3', tipo: 'numero', unidad: 'años',
        md: r`(c) Hasta que caen todos.`,
        respuesta: 10 * (1 + 1 / 2 + 1 / 3 + 1 / 4 + 1 / 5),
        porque: r`$\sum_{k=1}^5\frac1{k\mu}=10\cdot\frac{137}{60}\approx22{,}83$ años.`
      },
      {
        id: 'j-cartera/f4', tipo: 'numero', unidad: 'cupones',
        md: r`(d) Cupones esperados (el área del ej. 149).`,
        respuesta: 50,
        trampas: [{ valor: 22.8333, tol: 0.01, md: r`Ese es el **tiempo** hasta el final. El área pondera cada tramo por los bonos vivos: $\sum k/\mu_k$.` }],
        porque: r`$\sum_kk/\mu_k=\sum_k1/0{,}1=50$: cinco bonos que viven $10$ años en promedio.`
      },
      {
        id: 'j-cartera/f5', tipo: 'numero', unidad: 'años',
        md: r`(e) Entre el segundo y el tercer impago.`,
        respuesta: 1 / 0.3,
        pista: r`Después del segundo impago quedan $3$ vivos.`,
        porque: r`Con $3$ vivos la tasa es $3\mu=0{,}3$: media $10/3\approx3{,}33$ años.`
      },
      {
        id: 'j-cartera/bonus', tipo: 'numero', bonus: true,
        md: r`**Bonus.** ¿Probabilidad de que el primer impago sea del bono número $1$?`,
        respuesta: 0.2,
        porque: r`Cinco relojes iguales: cada uno gana con $1/5$.`
      }
    ],
    desarrollo: [
      { md: r`Muerte pura con $\mu_k=k\mu$: en $k$ se espera $T_k\sim\exp(k\mu)$ y se baja a $k-1$.`, por: '§5.4' },
      { md: r`(a) $E(T_5)=\frac1{5\mu}=2$. (b) $P(T_5>1)=e^{-0{,}5}$.`, por: 'estancia en 5' },
      { md: r`(c) $E(\tau)=\sum_{k=1}^5\frac1{k\mu}\approx22{,}83$.`, por: 'suma de estancias' },
      { md: r`(d) $E\int_0^\tau X_sds=\sum_kkE(T_k)=\sum_k\frac k{k\mu}=\frac N\mu=50$.`, por: 'ej. 149' },
      { md: r`(e) Entre el 2.º y el 3.º impago la cadena está en $k=3$: $E(T_3)=\frac1{0{,}3}\approx3{,}33$.`, por: 'estancia en 3' }
    ],
    compacto: r`$\mu_k=0{,}1k$. (a) $2$. (b) $e^{-0{,}5}$. (c) $10H_5\approx22{,}83$. (d) $N/\mu=50$. (e) $10/3$.`,
    trampas: [
      r`Usar $1/\mu$ para el primer impago: compiten cinco relojes.`,
      r`Confundir el tiempo total con el área.`,
      r`Contar mal los vivos: entre el 2.º y el 3.º impago quedan tres.`
    ]
  },

  /* -------------------------------------------------- el ángel caído */
  {
    id: 'j-angel',
    mundo: 'riesgo',
    nombre: 'El ángel caído',
    fuente: 'Caso real · Ford y GM, mayo de 2005',
    estrella: true,
    resumen: r`Grado de inversión, alto rendimiento e impago: una cadena con un estado absorbente. Tasas, saltos, impago en un mes, tiempo medio hasta el impago y cuántas veces se cae a «basura».`,
    contexto: r`Un **ángel caído** es un emisor que pierde el grado de inversión y pasa a «alto rendimiento» (bonos basura). El 5 de mayo de 2005, Standard & Poor's bajó a **General Motors y Ford** a esa categoría: fue, de lejos, el mayor ángel caído hasta entonces, y forzó a muchos fondos a vender, porque solo pueden tener grado de inversión. Jarrow, Lando y Turnbull (1997) propusieron modelar la calificación como una **cadena de Markov a tiempo continuo** con el impago absorbente.`,
    enunciado: r`(Modelo estilizado, por año.) Un emisor de grado de inversión (IG) sale a tasa $0{,}05$, siempre a alto rendimiento (HY). Uno HY sale a tasa $0{,}15$: vuelve a IG con probabilidad $2/3$ y cae en impago (D) con $1/3$. D es absorbente.

(a) ¿Cuánto dura, en promedio, una estancia en IG?

(b) ¿Probabilidad de que el próximo salto de un HY sea el impago?

(c) Aproxime la probabilidad de impago **en el próximo mes** para un emisor HY.

(d) ¿Tiempo esperado hasta el impago partiendo de IG?

(e) Partiendo de IG, ¿cuántas veces se espera que el emisor caiga a HY antes del impago?`,
    estrategia: r`(a)–(b): [[prop-g-determina|leer $\lambda_i$ y $p_{ij}$]]. (c): [[prop-g-determina|$p_{ij}(h)\approx g_{ij}h$]]. (d)–(e): [[prop-primer-paso|primer salto]].`,
    fases: [
      {
        id: 'j-angel/f1', tipo: 'numero', unidad: 'años',
        md: r`(a) Estancia media en IG.`,
        respuesta: 20,
        porque: r`$1/0{,}05=20$ años.`
      },
      {
        id: 'j-angel/f2', tipo: 'numero',
        md: r`(b) $p_{HY,D}$.`,
        respuesta: 1 / 3,
        porque: r`$g_{HY,D}/\lambda_{HY}=0{,}05/0{,}15=1/3$.`
      },
      {
        id: 'j-angel/f3', tipo: 'numero', tol: 1e-4,
        md: r`(c) Impago en el próximo mes desde HY, aproximado.`,
        respuesta: 0.05 / 12,
        trampas: [{ valor: 0.15 / 12, md: r`Esa es la probabilidad de **cualquier** salto en un mes. Al impago va solo $g_{HY,D}=0{,}05$.` }],
        porque: r`$p_{HY,D}(h)\approx g_{HY,D}h=0{,}05/12\approx0{,}0042$ (el exacto, de $e^{hG}$, es $0{,}00414$).`
      },
      {
        id: 'j-angel/f4', tipo: 'numero', unidad: 'años',
        md: r`(d) $m_{IG}$, tiempo esperado hasta el impago desde IG.`,
        respuesta: 80,
        pista: r`$m_{IG}=20+m_{HY}$, $m_{HY}=\tfrac1{0{,}15}+\tfrac23m_{IG}$.`,
        porque: r`$m_{IG}=20+6{,}67+\tfrac23m_{IG}\Rightarrow m_{IG}=80$, $m_{HY}=60$.`
      },
      {
        id: 'j-angel/f5', tipo: 'numero',
        md: r`(e) Caídas esperadas a HY antes del impago, desde IG.`,
        respuesta: 3,
        porque: r`Cada visita a HY termina en impago con $1/3$: el número de visitas es geométrico de media $3$.`
      },
      {
        id: 'j-angel/bonus', tipo: 'numero', bonus: true, tol: 5e-4,
        md: r`**Bonus.** ¿Probabilidad exacta de que un IG sea ángel caído **al cabo de un año**, $p_{IG,HY}(1)$?`,
        respuesta: pIGHY(1),
        pista: r`La parte transitoria $B=\begin{pmatrix}-0{,}05&0{,}05\\0{,}10&-0{,}15\end{pmatrix}$ tiene valores propios $r_{1,2}=\frac{-0{,}2\pm\sqrt{0{,}03}}2$, y $p_{IG,HY}(t)=0{,}05\frac{e^{r_1t}-e^{r_2t}}{r_1-r_2}$.`,
        porque: r`$r_1\approx-0{,}0134$, $r_2\approx-0{,}1866$: $p_{IG,HY}(1)\approx0{,}05\cdot\frac{0{,}9867-0{,}8298}{0{,}1732}\approx0{,}0453$, algo menos que $g_{IG,HY}\cdot1=0{,}05$ porque algunos ya volvieron (o cayeron).`
      }
    ],
    desarrollo: [
      { md: r`$G=\begin{pmatrix}-0{,}05&0{,}05&0\\0{,}10&-0{,}15&0{,}05\\0&0&0\end{pmatrix}$: $\lambda_{IG}=0{,}05$, $\lambda_{HY}=0{,}15$, $p_{HY,IG}=\tfrac23$, $p_{HY,D}=\tfrac13$.`, por: 'Def. 5.2 y Prop. 5.4' },
      { md: r`(a) $1/0{,}05=20$ años. (b) $1/3$.`, por: 'leer G' },
      { md: r`(c) $p_{HY,D}(h)=g_{HY,D}h+o(h)\approx0{,}05/12$.`, por: 'Prop. 5.5' },
      { md: r`(d) $m_{IG}=\tfrac1{0{,}05}+m_{HY}$, $m_{HY}=\tfrac1{0{,}15}+\tfrac23m_{IG}+\tfrac13\cdot0$: $m_{IG}=80$, $m_{HY}=60$.`, por: 'primer salto' },
      { md: r`(e) Cada estancia en HY termina en D con prob. $\tfrac13$ y en IG con $\tfrac23$ (y desde IG se vuelve a HY seguro): visitas a HY $\sim$ geométrica, media $3$.`, por: 'cadena de saltos' }
    ],
    compacto: r`$G=\begin{pmatrix}-0{,}05&0{,}05&0\\0{,}1&-0{,}15&0{,}05\\0&0&0\end{pmatrix}$.

(a) $20$. (b) $1/3$. (c) $0{,}05/12\approx0{,}0042$. (d) $m_{IG}=80$, $m_{HY}=60$. (e) $3$.`,
    trampas: [
      r`En (c), usar $\lambda_{HY}$ entero: solo una parte de las salidas va al impago.`,
      r`En (d), sumar $20+6{,}67$ y parar: después de HY se puede volver a IG.`,
      r`Olvidar que D es absorbente: su fila de $G$ es de ceros.`
    ]
  },

  /* -------------------------------------------------- el motor de calce (secreto) */
  {
    id: 'j-motor',
    mundo: 'riesgo',
    secreto: true,
    nombre: 'El motor de calce (jefe secreto)',
    fuente: 'Caso real · colas en la infraestructura de una bolsa',
    resumen: r`Una cola M/M/1: el equilibrio geométrico, la cola media, la cola larga y lo que pasa cuando la carga se acerca a la capacidad. Recurrencia positiva, nula y transitoriedad en un solo jefe.`,
    contexto: r`Cada orden que llega a una bolsa electrónica entra en una **cola** de mensajes antes de que el motor de calce la procese. Las bolsas y los brókers miden la **latencia** en microsegundos y dimensionan sus sistemas pensando en la carga: cuando la tasa de llegada se acerca a la capacidad de procesamiento, la cola y la latencia crecen sin control. Es la cuenta más famosa de la teoría de colas.`,
    enunciado: r`Los mensajes llegan al motor como Poisson de tasa $\lambda=0{,}9$ por microsegundo y se procesan de a uno, cada uno en un tiempo $\exp(\mu)$ con $\mu=1$. $X_t$ = mensajes en el sistema: nacimiento y muerte con $\lambda_n=\lambda$, $\mu_n=\mu$.

(a) ¿Fracción del tiempo con el sistema vacío?

(b) ¿Número medio de mensajes en el sistema?

(c) ¿Probabilidad de que haya más de $10$?

(d) Si la carga sube a $\lambda=0{,}99$, ¿número medio?

(e) ¿Qué pasa si $\lambda\ge\mu$?`,
    estrategia: r`[[prop-nym-pi|Balance entre vecinos]]: $\pi_n=(1-\rho)\rho^n$ con $\rho=\lambda/\mu$. Para (e), [[def-primera-visita|recurrencia y transitoriedad]].`,
    fases: [
      {
        id: 'j-motor/f1', tipo: 'numero',
        md: r`(a) $\pi_0$.`,
        respuesta: 0.1,
        porque: r`$1-\rho=0{,}1$.`
      },
      {
        id: 'j-motor/f2', tipo: 'numero',
        md: r`(b) $E(X)$ en equilibrio.`,
        respuesta: 9,
        porque: r`$\rho/(1-\rho)=0{,}9/0{,}1=9$.`
      },
      {
        id: 'j-motor/f3', tipo: 'numero',
        md: r`(c) $P(X>10)$.`,
        respuesta: Math.pow(0.9, 11),
        trampas: [{ valor: Math.pow(0.9, 10), md: r`Eso es $P(X\ge10)$. «Más de 10» empieza en $11$.` }],
        porque: r`$P(X\ge n)=\rho^n$, así que $P(X>10)=0{,}9^{11}\approx0{,}314$.`
      },
      {
        id: 'j-motor/f4', tipo: 'numero',
        md: r`(d) $E(X)$ con $\lambda=0{,}99$.`,
        respuesta: 99,
        porque: r`$0{,}99/0{,}01=99$: un $10\,\%$ más de carga, once veces más cola.`
      },
      {
        id: 'j-motor/f5', tipo: 'opcion',
        md: r`(e) Si $\lambda\ge\mu$…`,
        opciones: [
          { md: r`no hay distribución estacionaria: con $\rho=1$ los estados son recurrentes nulos y con $\rho>1$, transitorios` },
          { md: r`la estacionaria sigue siendo $(1-\rho)\rho^n$`, no: r`Con $\rho\ge1$ eso no es una distribución: $1-\rho\le0$ y $\sum\rho^n$ diverge.` },
          { md: r`la cola se estabiliza en $\rho/(1-\rho)$`, no: r`Con $\rho>1$ esa fórmula da un número negativo: no hay equilibrio.` },
          { md: r`todos los estados son recurrentes positivos`, no: r`Eso es solo con $\rho<1$.` }
        ],
        correcta: 0,
        porque: r`$\sum_n\rho_n=\sum\rho^n$ diverge. Con $\rho=1$ la cola vuelve a $0$ pero con tiempo medio infinito; con $\rho>1$ se va al infinito.`
      },
      {
        id: 'j-motor/bonus', tipo: 'numero', bonus: true, unidad: 'μs',
        md: r`**Bonus.** Tiempo medio que pasa un mensaje en el sistema con $\lambda=0{,}9$, sabiendo que es $E(X)/\lambda$ (ley de Little).`,
        respuesta: 10,
        porque: r`$9/0{,}9=10$ microsegundos $=1/(\mu-\lambda)$. No está en Rincón; es la ley de Little, la más usada de la teoría de colas.`
      }
    ],
    desarrollo: [
      { md: r`Nacimiento y muerte con $\lambda_n=0{,}9$, $\mu_n=1$: $\rho_n=0{,}9^n$, sumable.`, por: '§5.4' },
      { md: r`$\pi_n=(1-\rho)\rho^n$: (a) $\pi_0=0{,}1$; (b) $E(X)=\rho/(1-\rho)=9$.`, por: 'balance entre vecinos' },
      { md: r`(c) $P(X>10)=\sum_{n\ge11}(1-\rho)\rho^n=\rho^{11}\approx0{,}314$.`, por: 'cola geométrica' },
      { md: r`(d) $0{,}99/0{,}01=99$.`, por: 'reemplazar' },
      { md: r`(e) Con $\rho\ge1$, $\sum\rho^n=\infty$: no hay estacionaria. $\rho=1$: recurrente nulo; $\rho>1$: transitorio.`, por: '§5.5' }
    ],
    compacto: r`$\pi_n=(1-\rho)\rho^n$, $\rho=0{,}9$. (a) $0{,}1$. (b) $9$. (c) $0{,}9^{11}\approx0{,}314$. (d) $99$. (e) Sin estacionaria.`,
    trampas: [
      r`$P(X>10)=\rho^{10}$: off by one.`,
      r`Usar la fórmula de equilibrio con $\rho\ge1$.`
    ]
  }
];
