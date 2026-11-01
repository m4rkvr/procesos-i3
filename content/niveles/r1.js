/* ============================================================
   content/niveles/r1.js — Salto 1 · La matriz de migración
   (Rincón §5.1: Prop. 5.1 y 5.2, pp. 151–153)
   ============================================================ */

const r = String.raw;

export default {
  id: 'r1',
  mundo: 'riesgo',
  num: 1,
  titulo: 'La matriz de migración',
  corto: 'P(t) y Chapman–Kolmogorov',
  bajada: r`Las calificadoras publican matrices: «de los bonos A, qué fracción terminó en cada nota al cabo de un año». Eso es $P(1)$. Y la de dos años debería ser su cuadrado.`,
  vineta: 'matriz',
  apunte: '—',
  rincon: '§5.1, pp. 151–153',
  bloques: [
    { t: 'h', txt: 'Las probabilidades de transición' },
    {
      t: 'p',
      md: r`$p_{ij}(t)=P(X_t=j\mid X_0=i)$: partiendo de $i$, estar en $j$ al cabo de un tiempo $t$, haya saltado las veces que haya saltado. Las agencias de calificación publican cada año sus **matrices de migración**: la fila de A dice qué fracción de los emisores A terminó en AAA, AA, A, BBB… o en impago, un año después. Es una estimación de la fila A de $P(1)$.`
    },
    {
      t: 'res', id: 'prop-integral', kind: 'prop', rot: 'Prop. 5.1', nombre: 'La ecuación del primer salto',
      hip: r`Cadena de Markov a tiempo continuo; $i,j\in S$; $t\ge0$.`,
      tes: r`$$p_{ij}(t)=\delta_{ij}e^{-\lambda_it}+\lambda_ie^{-\lambda_it}\int_0^te^{\lambda_is}\sum_{k\ne i}p_{ik}\,p_{kj}(s)\,ds.$$`,
      sim: r`$p_{ij}(t)=\underbrace{\delta_{ij}e^{-\lambda_it}}_{\text{no saltó}}+\int_0^t\underbrace{\lambda_ie^{-\lambda_iu}}_{\text{salta en }u}\sum_{k\ne i}p_{ik}\,p_{kj}(t-u)\,du$`,
      idea: r`Condicionar en el **primer salto**: o no hubo salto antes de $t$ (y entonces $j=i$), o el primero fue en $u$, a algún $k$, y desde ahí quedan $t-u$.`,
      origen: 'rincon',
      demo: [
        { md: r`Si $\lambda_i=0$, $i$ es absorbente y la fórmula da $p_{ij}(t)=\delta_{ij}$, que es obvio.`, por: 'absorbente' },
        { md: r`Si no, se separa según $T_i$: $p_{ij}(t)=P(X_t=j,T_i>t\mid X_0=i)+P(X_t=j,T_i\le t\mid X_0=i)$. El primer término es $\delta_{ij}e^{-\lambda_it}$.`, por: 'probabilidad total' },
        { md: r`El segundo es $\int_0^t\sum_{k\ne i}f_{X_t,X_u,T_i\mid X_0}(j,k,u\mid i)\,du$, y por la propiedad de Markov y la independencia de destino y espera, el integrando es $p_{kj}(t-u)\,p_{ik}\,\lambda_ie^{-\lambda_iu}$.`, por: 'Markov + independencia' },
        { md: r`El cambio $s=t-u$ deja la fórmula del enunciado.`, por: 'cambio de variable' }
      ],
      rincon: [r`La consecuencia más importante no es la fórmula sino lo que se ve en ella: el integrando es continuo, así que $t\mapsto p_{ij}(t)$ es **diferenciable**. De ahí sale el generador (Prop. 5.3, salto 2).`]
    },
    {
      t: 'res', id: 'prop-ck-rincon', kind: 'prop', rot: 'Prop. 5.2', nombre: 'Chapman–Kolmogorov: un semigrupo', hot: true,
      hip: r`Cadena de Markov a tiempo continuo; $s,t\ge0$.`,
      tes: r`$$p_{ij}(t+s)=\sum_kp_{ik}(t)\,p_{kj}(s),\qquad P_{t+s}=P_tP_s,\qquad P_0=I.$$
La familia $\{P_t\}$ es un **semigrupo** de matrices. En particular, $P_t=\big(P_{t/n}\big)^n$: basta conocer la cadena en tiempos cortos.`,
      sim: r`$P(t+s)=P(t)P(s)$`,
      origen: 'rincon',
      demo: [
        { md: r`$p_{ij}(t+s)=\sum_kP(X_{t+s}=j,X_t=k\mid X_0=i)=\sum_kP(X_{t+s}=j\mid X_t=k)\,P(X_t=k\mid X_0=i)$.`, por: 'probabilidad total + Markov' },
        { md: r`Por homogeneidad, $P(X_{t+s}=j\mid X_t=k)=p_{kj}(s)$, y queda $\sum_kp_{ik}(t)p_{kj}(s)$.`, por: 'transiciones estacionarias' }
      ]
    },
    {
      t: 'reto', id: 'r1-predice', tipo: 'opcion', valor: 5,
      md: r`**Predice.** Simula una cohorte de bonos A durante varios años. ¿Qué pasa con la fracción en impago?`,
      opciones: ['Crece y se acerca a $1$: el impago es absorbente', 'Se estabiliza en un valor menor que $1$', 'Sube y baja'],
      correcta: 0,
      porque: r`D es absorbente y alcanzable desde todas las notas: a la larga todos los bonos del modelo terminan en impago (muy, muy lento para un A). En la figura lo ves en las curvas exactas $p_{A,j}(t)$ contra la cohorte simulada.`
    },
    {
      t: 'fig', fig: 'cohorte', id: 'fig-cohorte', corto: 'Cohorte',
      titulo: r`Una cohorte de bonos: fracciones simuladas contra la fila de $P(t)=e^{tG}$`,
      uso: r`Elige la nota inicial y el horizonte. Se simulan 600 bonos.`,
      md: r`Cada banda es la fracción de la cohorte en cada nota a lo largo del tiempo; las líneas son la fila exacta de $P(t)$. Las lecturas comprueban Chapman–Kolmogorov con números: la entrada «al impago» de $P(2)$ contra la de $P(1)^2$.`
    },
    {
      t: 'nota', tono: 'idea', titulo: 'La matriz de 5 años no se publica: se multiplica',
      md: r`Si las calificaciones fueran una cadena de Markov homogénea, la matriz a cinco años sería $P(1)^5$. Los bancos lo usan así para proyectar pérdidas esperadas a varios años (en la contabilidad de IFRS 9, por ejemplo). Las matrices **acumuladas** que publican las agencias no calzan exactamente con esa potencia: es una forma de ver que el supuesto de Markov es solo una aproximación.`
    },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'p',
      md: r`Una cadena de dos notas, grado de inversión (IG) y alto rendimiento (HY), con matriz a un año
$$P(1)=\begin{pmatrix}0{,}9&0{,}1\\0{,}2&0{,}8\end{pmatrix}.$$`
    },
    {
      t: 'reto', id: 'r1-d1', tipo: 'numero',
      md: r`¿Cuánto vale $p_{IG,HY}(2)$?`,
      respuesta: 0.9 * 0.1 + 0.1 * 0.8,
      trampas: [{ valor: 0.2, md: r`Duplicaste la probabilidad. Chapman–Kolmogorov suma por el estado intermedio: $p_{IG,IG}p_{IG,HY}+p_{IG,HY}p_{HY,HY}$.` }],
      porque: r`$P(2)=P(1)^2$: $0{,}9\cdot0{,}1+0{,}1\cdot0{,}8=0{,}17$.`
    },
    {
      t: 'reto', id: 'r1-d2', tipo: 'numero',
      md: r`¿Cuánto vale $p_{IG,IG}(2)$?`,
      respuesta: 0.9 * 0.9 + 0.1 * 0.2,
      trampas: [{ valor: 0.81, md: r`Eso es quedarse en IG **ambos** años. También cuenta bajar a HY y volver: $0{,}1\cdot0{,}2$.` }],
      porque: r`$0{,}9^2+0{,}1\cdot0{,}2=0{,}83$. Fíjate que $0{,}83+0{,}17=1$.`
    },
    {
      t: 'reto', id: 'r1-d3', tipo: 'numero',
      md: r`Con tres notas (IG, HY, D) y
$$P(1)=\begin{pmatrix}0{,}95&0{,}04&0{,}01\\0{,}10&0{,}80&0{,}10\\0&0&1\end{pmatrix},$$
¿probabilidad de impago en **dos** años partiendo de IG?`,
      respuesta: 0.95 * 0.01 + 0.04 * 0.10 + 0.01 * 1,
      trampas: [{ valor: 0.02, md: r`Duplicaste el $1\,\%$. Hay tres caminos: IG→IG→D, IG→HY→D e IG→D→D.` }],
      porque: r`$\sum_kp_{IG,k}(1)p_{k,D}(1)=0{,}95(0{,}01)+0{,}04(0{,}10)+0{,}01(1)=0{,}0235$.`
    },
    {
      t: 'reto', id: 'r1-d4', tipo: 'opcion',
      md: r`En la ecuación de la Prop. 5.1, el término $\delta_{ij}e^{-\lambda_it}$ corresponde a…`,
      opciones: [
        { md: 'que no haya ningún salto antes de $t$' },
        { md: 'que el primer salto sea a $j$', no: r`Eso está dentro de la integral, con $k=j$.` },
        { md: 'que la cadena vuelva a $i$', no: r`Volver requiere al menos dos saltos: está en la integral.` },
        { md: r`la probabilidad estacionaria de $j$`, no: r`La estacionaria aparece recién al final del capítulo (salto 7).` }
      ],
      correcta: 0,
      porque: r`$\{T_i>t\}$: la cadena no se movió, así que está en $i$ (por eso el $\delta_{ij}$) con probabilidad $e^{-\lambda_it}$.`
    },
    {
      t: 'reto', id: 'r1-d5', tipo: 'numero',
      md: r`Un estado absorbente (D) tiene $\lambda_D=0$. Según la Prop. 5.1, ¿cuánto vale $p_{D,D}(10)$?`,
      respuesta: 1,
      porque: r`Con $\lambda_i=0$, $p_{ij}(t)=\delta_{ij}$: de un impago no se sale.`
    },
    {
      t: 'reto', id: 'r1-d6', tipo: 'vf',
      md: r`Si $P_{1/2}$ es la matriz a seis meses, entonces $P_1=P_{1/2}\,P_{1/2}$.`,
      correcta: true,
      porque: r`Es el semigrupo: $P_{t+s}=P_tP_s$ con $t=s=1/2$.`
    },
    {
      t: 'reto', id: 'r1-d7', tipo: 'vf',
      md: r`Con un número finito de estados, cada fila de $P(t)$ suma uno.`,
      correcta: true,
      porque: r`Con $S$ finito la cadena no explota y $P(t)$ es estocástica. Rincón advierte que con $S$ infinito puede fallar (p. 148).`
    }
  ]
};
