/* ============================================================
   content/niveles/n2.js — Estado 2 · El reloj sin memoria  (Alegría §5–§6)
   ============================================================ */

const r = String.raw;

export default {
  id: 'n2',
  num: 2,
  titulo: 'El reloj sin memoria',
  corto: 'Tiempos de permanencia',
  bajada: r`Cuánto se queda la cadena en un estado: la propiedad de Markov obliga a que sea una exponencial.`,
  vineta: 'reloj',
  apunte: '§5–§6',
  rincon: 'Cap. 5, pp. 146–147',
  control: true,
  bloques: [
    { t: 'h', txt: 'Tiempos de permanencia' },
    {
      t: 'p', fuente: 'Alegría §5',
      md: r`Sea $T_i$ el tiempo que la cadena permanece en el estado $i$ antes de saltar. La propiedad de Markov obliga a que $T_i$ **pierda la memoria**, porque haber permanecido $s$ unidades en $i$ no distingue a la cadena de otra que recién llegó a $i$:
$$P(T_i>s+t\mid T_i>s)=P(T_i>t).$$`
    },
    {
      t: 'res', id: 'prop-expo', kind: 'prop', rot: 'Prop. · §5', nombre: 'Las permanencias son exponenciales', hot: true, control: true,
      hip: r`$T_i$ es el tiempo de permanencia en $i$, con distribución continua, y pierde la memoria: $P(T_i>s+t\mid T_i>s)=P(T_i>t)$ para todo $s,t\ge0$.`,
      tes: r`La única distribución continua con esa propiedad es la exponencial: $T_i\sim\exp(v_i)$ para algún $v_i>0$, llamado **tasa de salida** del estado $i$.`,
      sim: r`$T_i\sim\exp(v_i),\quad P(T_i>t)=e^{-v_it}$`,
      idea: r`La cola $G(t)=P(T_i>t)$ cumple $G(s+t)=G(s)G(t)$: es una exponencial en $t$.`,
      origen: 'nuestra',
      demo: [
        { md: r`Sea $G(t)=P(T_i>t)$. Como $\{T_i>s+t\}\subseteq\{T_i>s\}$, la pérdida de memoria se escribe $\dfrac{G(s+t)}{G(s)}=G(t)$, es decir $G(s+t)=G(s)\,G(t)$.`, por: 'definición de condicional' },
        { md: r`De ahí $G(n)=G(1)^n$ y $G(1)=G(1/m)^m$, así que $G(p/q)=G(1)^{p/q}$ para todo racional $p/q\ge0$.`, por: 'iterar la ecuación' },
        { md: r`$G$ es decreciente y continua (la distribución es continua), y $0<G(1)<1$: si $G(1)=0$ la cadena saltaría al instante; si $G(1)=1$, nunca.`, por: 'cola de una distribución continua' },
        { md: r`Por densidad de los racionales y continuidad, $G(t)=G(1)^t=e^{-v_it}$ para todo $t\ge0$, con $v_i=-\ln G(1)>0$. Eso es $T_i\sim\exp(v_i)$.`, por: 'pasar al límite' }
      ],
      rincon: [r`Rincón lo enuncia como teorema sin demostración (p. 147): un proceso de saltos es de Markov **si y solo si** los tiempos de estancia en los estados no absorbentes son exponenciales. Además supone que cada $T_i$ es finito con probabilidad uno o infinito con probabilidad uno.`]
    },
    {
      t: 'reto', id: 'n2-predice', tipo: 'opcion', valor: 5,
      md: r`**Predice.** Un foco «exponencial» de tasa $1$ por año lleva ya 5 años prendido. ¿Qué es más probable?`,
      opciones: [
        'Que se queme este año: ya está viejo',
        'Que dure otro año: lo mismo que un foco nuevo',
        'Que dure otro año: los que duran mucho son los buenos'
      ],
      correcta: 1,
      porque: r`Ni más gastado ni más confiable: $P(T>6\mid T>5)=P(T>1)=e^{-1}$, igual que un foco recién comprado. **Esa** es la falta de memoria, y es lo que la figura muestra: corta la cola en $s$, reescálala, y es la misma curva.`
    },
    {
      t: 'fig', fig: 'sin-memoria', id: 'fig-memoria', corto: 'Sin memoria',
      titulo: r`Cortar la cola en $s$ y reescalarla: la exponencial vuelve a ser la misma`,
      uso: r`Mueve $s$, lo que ya esperaste. Cambia la distribución para ver qué pasa cuando **sí** hay memoria.`,
      md: r`Arriba, la densidad de $T$; sombreado, lo que queda después de esperar $s$. Abajo, esa cola **trasladada al origen y reescalada** —la distribución de lo que falta, $T-s$ dado $T>s$— contra la original punteada. Con la exponencial coinciden para todo $s$. Con la uniforme, lo que falta se acorta (el foco envejece); con la mezcla de dos exponenciales se alarga (sobrevivir indica que era de los buenos). Solo la exponencial no recuerda.`
    },
    { t: 'h', txt: 'Lectura de la tasa de salida' },
    {
      t: 'res', id: 'form-tasa', kind: 'formula', rot: '§6', nombre: 'La tasa de salida', control: true,
      hip: r`$T_i\sim\exp(v_i)$, con la parametrización habitual: el parámetro es el recíproco de la media.`,
      tes: r`$P(T_i>t)=e^{-v_it}$ y $E(T_i)=\dfrac1{v_i}$: una tasa de salida grande corresponde a permanencias cortas, y una pequeña, a permanencias largas.`,
      sim: r`$E(T_i)=1/v_i\qquad v_i=0\iff i\ \text{absorbente}$`
    },
    {
      t: 'p', fuente: 'Alegría §6',
      md: r`Cuando $v_i\to0^+$ se tiene $P(T_i>t)=e^{-v_it}\to1$ para cada $t\ge0$ y $E(T_i)=1/v_i\to\infty$, es decir, la permanencia se vuelve infinita. Ese caso límite se incorpora por convención escribiendo $v_i=0$, y corresponde a un **estado absorbente** del que la cadena nunca sale.`
    },
    {
      t: 'nota', tono: 'trampa', titulo: 'La trampa de las unidades',
      md: r`Si el enunciado da la **media**, la tasa es su recíproco. «Jesse duerme en promedio 3 horas» significa $v_D=1/3$ por hora, **no** $3$. «La atención dura en media $1/4$ de hora» significa $\mu=4$ por hora. Es el error que más puntos cuesta en el Ej 1 de la ayudantía.`
    },
    {
      t: 'nota', tono: 'idea', titulo: 'Leer una tasa',
      md: r`$v_i$ se lee como «salidas por unidad de tiempo». Con $v_i=3$ por hora, cada visita a $i$ dura en promedio 20 minutos. Y la falta de memoria dice que, **en cualquier momento** de la visita, lo que falta sigue siendo $\exp(3)$: el reloj no avanza hacia ningún lado, solo suena cuando suena.`
    },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'reto', id: 'n2-d1', tipo: 'numero',
      md: r`Jesse duerme en promedio 3 horas. ¿Cuál es su tasa de salida del estado «durmiendo», en horas$^{-1}$?`,
      respuesta: 1 / 3,
      trampas: [{ valor: 3, md: r`Eso es la **media**. La tasa es su recíproco: $v=1/E(T)$.` }],
      porque: r`$E(T_D)=1/v_D=3$, así que $v_D=1/3$ por hora.`
    },
    {
      t: 'reto', id: 'n2-d2', tipo: 'numero',
      md: r`Si $v_i=3$, ¿cuánto vale $P(T_i>0{,}5)$?`,
      respuesta: Math.exp(-1.5),
      trampas: [{ valor: 1 - Math.exp(-1.5), md: r`Esa es $P(T_i\le0{,}5)$. Pedían la cola: $e^{-v_it}$.` }],
      porque: r`$P(T_i>0{,}5)=e^{-3\cdot0{,}5}=e^{-1{,}5}\approx0{,}2231$.`
    },
    {
      t: 'reto', id: 'n2-d3', tipo: 'numero',
      md: r`Con $v=1/2$, ¿cuánto vale $P(T>3\mid T>1)$?`,
      respuesta: Math.exp(-1),
      trampas: [{ valor: Math.exp(-1.5), md: r`Eso es $P(T>3)$: la condición no se ignora. Por la falta de memoria vale $P(T>2)$.` }],
      pista: r`Falta de memoria: $P(T>s+t\mid T>s)=P(T>t)$, con $s=1$ y $t=2$.`,
      porque: r`$P(T>3\mid T>1)=P(T>2)=e^{-2/2}=e^{-1}\approx0{,}3679$.`
    },
    {
      t: 'reto', id: 'n2-d4', tipo: 'opcion',
      md: r`Un estado $i$ es absorbente cuando…`,
      opciones: [
        { md: r`$v_i=0$` },
        { md: r`$v_i=1$`, no: r`Con $v_i=1$ se sale, en promedio, después de una unidad de tiempo.` },
        { md: r`$r_{ii}=1$`, no: r`En la construcción por saltos siempre $r_{ii}=0$: un salto lleva a **otro** estado. Lo absorbente se codifica en la tasa.` },
        { md: r`$E(T_i)=0$`, no: r`Al revés: un absorbente tiene $E(T_i)=\infty$.` }
      ],
      correcta: 0,
      porque: r`Por convención $v_i=0$: $P(T_i>t)=1$ para todo $t$, la cadena nunca sale. En el generador es una **fila de ceros**, como la del estado 3 en el Ej 2 de la ayudantía.`
    },
    {
      t: 'reto', id: 'n2-d5', tipo: 'vf',
      md: r`Si $T\sim\exp(v)$, saber que $T>5$ hace más probable que $T$ termine pronto.`,
      correcta: false,
      porque: r`Eso sería envejecer. La exponencial no recuerda: dado $T>5$, lo que falta, $T-5$, es otra vez $\exp(v)$.`
    }
  ]
};
