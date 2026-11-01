/* ============================================================
   content/niveles/n7.js — Estado 7 · Dos estados y el equilibrio
   (Alegría §18 · Rincón §5.5)
   ============================================================ */

const r = String.raw;

export default {
  id: 'n7',
  num: 7,
  titulo: 'Dos estados y el equilibrio',
  corto: 'Distribución estacionaria',
  bajada: r`La cadena de dos estados resuelta a mano: olvida de dónde partió a velocidad exponencial y converge a $\pi$, con $\pi Q=0$.`,
  vineta: 'equilibrio',
  apunte: '§18',
  rincon: '§5.5, Prop. 5.8',
  control: false,
  bloques: [
    { t: 'h', txt: 'Ejemplo: dos estados' },
    {
      t: 'p', fuente: 'Alegría §18',
      md: r`Una máquina alterna entre funcionar, estado $0$, y estar en reparación, estado $1$. Las permanencias en cada estado son $T_0\sim\exp(a)$ y $T_1\sim\exp(b)$, y desde cada estado hay un único destino posible, de modo que
$$Q=\begin{pmatrix}-a&a\\b&-b\end{pmatrix}.$$`
    },
    {
      t: 'res', id: 'prop-dos', kind: 'prop', rot: 'Ejemplo · §18', nombre: 'La cadena de dos estados', hot: true,
      hip: r`$Q=\begin{pmatrix}-a&a\\b&-b\end{pmatrix}$, $a,b>0$.`,
      tes: r`$$p_{00}(t)=\frac b{a+b}+\frac a{a+b}e^{-(a+b)t},\qquad p_{01}(t)=\frac a{a+b}\big(1-e^{-(a+b)t}\big),$$
$$p_{10}(t)=\frac b{a+b}\big(1-e^{-(a+b)t}\big).$$`,
      sim: r`$p_{00}(t)=\tfrac b{a+b}+\tfrac a{a+b}e^{-(a+b)t}$`,
      origen: 'apunte',
      demo: [
        { md: r`La primera fila de la forward: $p_{00}'(t)=-a\,p_{00}(t)+b\,p_{01}(t)$.`, por: r`$\PP'=\PP Q$` },
        { md: r`Como $p_{00}(t)+p_{01}(t)=1$, al reemplazar $p_{01}=1-p_{00}$ queda $p_{00}'(t)=b-(a+b)\,p_{00}(t)$.`, por: 'filas suman uno' },
        { md: r`Es lineal de primer orden; con $p_{00}(0)=1$ su solución es $p_{00}(t)=\frac b{a+b}+\frac a{a+b}e^{-(a+b)t}$.`, por: 'factor integrante' },
        { md: r`De la misma relación, $p_{01}=1-p_{00}$. Con la segunda fila de la forward, $p_{10}'=b-(a+b)p_{10}$ y $p_{10}(0)=0$, sale $p_{10}(t)$.`, por: 'análogo' }
      ],
      rincon: [r`Rincón (Ej. 5.3 y 5.7) llega a lo mismo por la backward, con $\lambda$ y $\mu$ en vez de $a$ y $b$, y lo deja como ejercicio 142 y 146.`]
    },
    {
      t: 'fig', fig: 'dos-estados', id: 'fig-dos', corto: 'Dos estados',
      titulo: r`Olvidar el estado inicial: $p_{00}(t)$ y $p_{10}(t)$ llegan al mismo $\pi_0$`,
      uso: r`Mueve $a$ y $b$. **Reproducir** corre una trayectoria y, abajo, la fracción del tiempo que lleva en $0$.`,
      md: r`Las dos curvas parten de lugares distintos ($p_{00}(0)=1$, $p_{10}(0)=0$) y se encuentran en $\pi_0=\tfrac b{a+b}$: la cadena olvida dónde empezó. La distancia al equilibrio cae como $e^{-(a+b)t}$; la raya vertical marca $t=1/(a+b)$, donde ya se recorrió el $63\,\%$ del camino. Abajo, Rincón ej. 143: la fracción del tiempo en $0$ de **una sola** trayectoria larga también se acerca a $\pi_0$.`
    },
    {
      t: 'p', fuente: 'Alegría §18',
      md: r`Cuando $t\to\infty$, tanto $p_{00}(t)$ como $p_{10}(t)$ convergen a $b/(a+b)$, de modo que la cadena olvida el estado inicial a velocidad exponencial, y el vector
$$\pi=\Big(\frac b{a+b},\ \frac a{a+b}\Big),$$
al que convergen las filas, cumple $\pi Q=0$.`
    },
    {
      t: 'res', id: 'prop-estacionaria', kind: 'prop', rot: '§18 · Rincón Prop. 5.8', nombre: 'Distribución estacionaria', hot: true,
      hip: r`$\pi$ distribución de probabilidad en $S$ finito; $Q$ el generador.`,
      tes: r`$\pi\PP(t)=\pi$ para todo $t\ge0$ **si y solo si** $\pi Q=0$. Junto con $\sum_i\pi_i=1$, eso es lo que se resuelve.`,
      sim: r`$\pi Q=0,\quad\textstyle\sum_i\pi_i=1$`,
      idea: r`Una distribución que ya no cambia tiene derivada nula.`,
      origen: 'reordenada',
      demo: [
        { md: r`Si la cadena parte de $\pi$, su distribución en el instante $t$ es $\pi\PP(t)$, cuya derivada es $\pi\PP(t)Q$.`, por: 'forward' },
        { md: r`($\Rightarrow$) Si $\pi\PP(t)=\pi$ para todo $t$, la derivada es nula: en $t=0$, $\pi Q=0$.`, por: 'el argumento del apunte' },
        { md: r`($\Leftarrow$) Si $\pi Q=0$, por la backward $\frac d{dt}\pi\PP(t)=\pi Q\PP(t)=0$: es constante e igual a $\pi\PP(0)=\pi$.`, por: 'backward' }
      ],
      rincon: [r`Rincón (Prop. 5.8) la enuncia sin demostración, y en el Ej. 5.13 resuelve $\pi G=0$ para dos estados: $\pi=\big(\tfrac\mu{\lambda+\mu},\tfrac\lambda{\lambda+\mu}\big)$.`]
    },
    {
      t: 'nota', tono: 'idea', titulo: r`Cómo resolver $\pi Q=0$ rápido`,
      md: r`Escribe las ecuaciones **por columna**: la columna $j$ dice «lo que entra a $j$ = lo que sale de $j$»,
$$\sum_{i\ne j}\pi_iq_{ij}=\pi_jv_j.$$
En una cadena «en línea» (como la central o la barbería) basta igualar el flujo entre vecinos: $\pi_iq_{i,i+1}=\pi_{i+1}q_{i+1,i}$. Después se normaliza para que sume uno. Es el bonus de cada jefe.`
    },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'reto', id: 'n7-d1', tipo: 'numero',
      md: r`El canal de la ayudantía tiene $a=3$, $b=1$. ¿Cuánto vale $\pi_0$?`,
      respuesta: 0.25,
      trampas: [{ valor: 0.75, md: r`Ese es $\pi_1=a/(a+b)$. A $0$ se llega con tasa $b$.` }],
      porque: r`$\pi_0=\dfrac b{a+b}=\dfrac14$: el canal está libre un cuarto del tiempo.`
    },
    {
      t: 'reto', id: 'n7-d2', tipo: 'numero',
      md: r`¿Y a qué velocidad olvida ese canal su estado inicial? (El número $c$ de $e^{-ct}$.)`,
      respuesta: 4,
      porque: r`$a+b=4$: el otro valor propio de $Q$ es $-4$.`
    },
    {
      t: 'reto', id: 'n7-d3', tipo: 'numero',
      md: r`Una cadena de dos estados tiene $a=2$ y $b=6$. ¿Qué fracción del tiempo pasa, a la larga, en el estado $1$?`,
      respuesta: 0.25,
      porque: r`$\pi_1=\dfrac a{a+b}=\dfrac28=\dfrac14$. Es el ejercicio 143 de Rincón: la fracción del tiempo a la larga es $\pi$, sin importar dónde partió.`
    },
    {
      t: 'reto', id: 'n7-d4', tipo: 'vf',
      md: r`Si $X_0$ tiene distribución $\pi$ (con $\pi Q=0$), entonces $X_t$ tiene distribución $\pi$ para todo $t$.`,
      correcta: true,
      porque: r`$P(X_t=j)=\sum_i\pi_ip_{ij}(t)=(\pi\PP(t))_j=\pi_j$. Por eso se llama estacionaria.`
    }
  ]
};
