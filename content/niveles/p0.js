/* ============================================================
   content/niveles/p0.js — Tick 0 · La cinta de operaciones
   (Rincón §4.1, Def. 4.1; Alegría, «El proceso de Poisson» §1–§3)
   ============================================================ */

const r = String.raw;

export default {
  id: 'p0',
  mundo: 'mercado',
  num: 0,
  titulo: 'La cinta de operaciones',
  corto: 'Procesos de conteo',
  bajada: r`Cada operación de una bolsa ocurre en un instante al azar. Contarlas es el primer proceso de Poisson: esperas exponenciales, saltos de a uno.`,
  vineta: 'cinta',
  apunte: 'Poisson §1–§3',
  rincon: '§4.1, pp. 115–116',
  bloques: [
    { t: 'h', txt: 'Contar lo que llega' },
    {
      t: 'p',
      md: r`En la bolsa, la **cinta** (el *tape*) es el registro de cada operación con su hora exacta. En una acción líquida llegan decenas por segundo; en la red de Bitcoin, un bloque cada diez minutos en promedio; en una aseguradora, un siniestro cada tantas horas. Siempre el mismo esqueleto: un evento que se repite en instantes al azar, y alguien que **cuenta**.`
    },
    {
      t: 'p', fuente: 'Alegría · Poisson §1',
      md: r`Suponga que un mismo evento ocurre repetidas veces de manera aleatoria a lo largo del tiempo, como la llegada de un cliente a una ventanilla, la recepción de una llamada, o los instantes en que una máquina requiere reparación. Sean $T_1,T_2,\dots$ los tiempos de interarribo, es decir, los tiempos que transcurren entre una ocurrencia y la siguiente, y sea
$$W_n=T_1+\cdots+T_n$$
el instante en que ocurre el $n$-ésimo evento. El proceso de conteo asociado registra el número de eventos observados hasta el instante $t$.`
    },
    {
      t: 'res', id: 'def-pp', kind: 'def', rot: 'Def. · §2 · Rincón 4.1', nombre: 'Proceso de Poisson (constructiva)', hot: true,
      hip: r`$T_1,T_2,\dots$ independientes, cada una con distribución $\exp(\lambda)$, $\lambda>0$.`,
      tes: r`El **proceso de Poisson** de parámetro $\lambda$ es $\{N_t:t\ge0\}$ con
$$N_t=\max\{n\ge1:\ T_1+\cdots+T_n\le t\},\qquad \max\emptyset=0,$$
de modo que $N_0=0$ y $N_t$ cuenta los eventos ocurridos hasta $t$. Se dice **homogéneo** porque $\lambda$ no cambia con el tiempo.`,
      sim: r`$T_i\overset{\text{iid}}\sim\exp(\lambda),\quad W_n=\textstyle\sum_{i\le n}T_i,\quad N_t=\max\{n:W_n\le t\}$`,
      idea: r`Se construye **desde las esperas**: primero los $T_i$, después se cuenta cuántas sumas parciales caben antes de $t$.`,
      rincon: [r`Rincón escribe $X_t$ donde el apunte escribe $N_t$, y llama a los $T_i$ **tiempos de estancia** o de **interarribo**, y a los $W_n$ **tiempos reales** de ocurrencia. Aquí seguimos al apunte: $N_t$.`]
    },
    {
      t: 'p', fuente: 'Alegría · Poisson §3',
      md: r`Las trayectorias son no decrecientes, constantes por tramos, continuas por la derecha y con saltos de tamaño uno.`
    },
    {
      t: 'reto', id: 'p0-predice', tipo: 'opcion', valor: 5,
      md: r`**Predice.** En una acción llegan en promedio $4$ operaciones por segundo ($\lambda=4$). Mira la cinta: ¿cómo se ven las operaciones?`,
      opciones: [
        'Parejas: una cada 0,25 s, como un metrónomo',
        'Racimos y huecos: muchas esperas cortas y unas pocas largas',
        'Todas juntas al principio de cada segundo'
      ],
      correcta: 1,
      porque: r`La densidad exponencial es máxima en $0$: las esperas cortas son las más probables, y de vez en cuando aparece una larga. Por eso una cinta de Poisson **parece** agrupada aunque no lo esté. Un metrónomo sería lo contrario del azar.`
    },
    {
      t: 'fig', fig: 'cinta', id: 'fig-cinta', corto: 'La cinta',
      titulo: r`La cinta de una sesión: esperas exponenciales, saltos de a uno`,
      uso: r`Mueve el cursor $t$ y la tasa $\lambda$. «Otra sesión» sortea otras esperas.`,
      md: r`Abajo, la cinta: cada marca es una operación y los tramos entre marcas son las esperas $T_i$. Arriba, la trayectoria $N_t$: sube **de a uno** en cada $W_n$ y se queda plana entre medio. El cursor muestra la identidad que más se usa: al tiempo $t$ van **al menos** $n$ operaciones si y solo si la $n$-ésima ya ocurrió, $\{N_t\ge n\}=\{W_n\le t\}$.`
    },
    { t: 'h', txt: 'El instante del n-ésimo evento' },
    {
      t: 'res', id: 'prop-pp-gama', kind: 'prop', rot: 'Rincón p. 116 · Ej. 108', nombre: r`$W_n$ es gama, y contar es esperar`, hot: true,
      hip: r`$N_t$ de Poisson de parámetro $\lambda$; $W_n=T_1+\cdots+T_n$.`,
      tes: r`$W_n\sim\text{gama}(n,\lambda)$, con densidad $f_{W_n}(s)=\dfrac{\lambda^ns^{n-1}}{(n-1)!}e^{-\lambda s}$ para $s>0$, media $n/\lambda$ y varianza $n/\lambda^2$. Además
$$\{N_t\ge n\}=\{W_n\le t\},\qquad P(W_n\le t)=1-\sum_{k=0}^{n-1}e^{-\lambda t}\frac{(\lambda t)^k}{k!}.$$`,
      sim: r`$\{N_t\ge n\}=\{W_n\le t\}$`,
      idea: r`Convierte preguntas de **tiempo** («¿llegó la sexta confirmación antes de una hora?») en preguntas de **conteo** («¿hubo al menos seis bloques en una hora?»), y viceversa.`,
      origen: 'nuestra',
      demo: [
        { md: r`**Gama.** Para $n=1$, $W_1=T_1\sim\exp(\lambda)=\text{gama}(1,\lambda)$. Si $W_n\sim\text{gama}(n,\lambda)$, como $T_{n+1}$ es independiente de $W_n$, la densidad de $W_{n+1}=W_n+T_{n+1}$ es la convolución
$$\int_0^s\frac{\lambda^nu^{n-1}}{(n-1)!}e^{-\lambda u}\,\lambda e^{-\lambda(s-u)}\,du=\frac{\lambda^{n+1}e^{-\lambda s}}{(n-1)!}\int_0^su^{n-1}du=\frac{\lambda^{n+1}s^n}{n!}e^{-\lambda s}.$$`, por: 'inducción y convolución' },
        { md: r`**Los eventos.** Si $N_t\ge n$, la suma de los primeros $n$ tiempos cabe antes de $t$: $W_n\le t$. Y si $W_n\le t$, el máximo $n'$ con $W_{n'}\le t$ es al menos $n$. Son el mismo evento.`, por: 'definición de máximo' },
        { md: r`**La cola.** $P(W_n\le t)=P(N_t\ge n)=1-\sum_{k=0}^{n-1}P(N_t=k)$, y en el tick 1 se ve que $N_t\sim\text{Poisson}(\lambda t)$. (Rincón, ej. 108, lo pide al revés: integrar la gama por partes $n-1$ veces da la misma suma).`, por: 'complemento' }
      ]
    },
    {
      t: 'nota', tono: 'trampa', titulo: 'La gama tiene dos parametrizaciones',
      md: r`En este curso $\text{gama}(n,\lambda)$ lleva la **tasa** $\lambda$: media $n/\lambda$. Muchas calculadoras y la gama de SciPy piden la **escala** $1/\lambda$. Con $\lambda=1/10$ por minuto (Bitcoin), $W_6$ tiene media $60$ minutos, no $0{,}6$.`
    },
    {
      t: 'tabla', titulo: 'Procesos de conteo en finanzas (órdenes de magnitud)',
      cols: ['Fenómeno', 'Qué cuenta $N_t$', 'Tasa típica'],
      filas: [
        ['Bloques de Bitcoin', 'bloques minados', r`$6$ por hora (lo fija el protocolo)`],
        ['Una acción líquida en Nueva York', 'operaciones (*trades*)', 'decenas por segundo en horario de rueda'],
        ['Una aseguradora de autos', 'siniestros reportados', 'cientos por día'],
        ['Una cartera de créditos', 'impagos (*defaults*)', 'unos pocos por año'],
        ['Terremotos de magnitud $\\ge8$ en Chile', 'eventos', r`del orden de $0{,}1$ por año`]
      ]
    },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'reto', id: 'p0-d1', tipo: 'numero', unidad: 's',
      md: r`Las órdenes de compra de una acción llegan como Poisson con $\lambda=4$ por segundo. ¿Cuánto se espera, en promedio, entre una orden y la siguiente?`,
      respuesta: 0.25,
      trampas: [{ valor: 4, md: r`Eso es la **tasa**. La espera media es su recíproco: $E(T)=1/\lambda$.` }],
      porque: r`$T_i\sim\exp(4)$, así que $E(T_i)=1/4=0{,}25$ s.`
    },
    {
      t: 'reto', id: 'p0-d2', tipo: 'numero', unidad: 's',
      md: r`Con la misma tasa $\lambda=4$ por segundo, ¿cuál es $E(W_5)$, el instante esperado de la quinta orden?`,
      respuesta: 1.25,
      trampas: [{ valor: 20, md: r`Multiplicaste por la tasa. $W_5$ es una suma de cinco esperas de media $1/4$.` }],
      porque: r`$E(W_5)=5\cdot\frac14=1{,}25$ s: la media de la $\text{gama}(5,4)$ es $n/\lambda$.`
    },
    {
      t: 'reto', id: 'p0-d3', tipo: 'opcion',
      md: r`¿Qué evento es igual a $\{N_3\ge5\}$?`,
      opciones: [
        { md: r`$\{W_5\le3\}$` },
        { md: r`$\{W_3\le5\}$`, no: r`Están cruzados: el índice de $W$ es el **número** de eventos y el argumento de $N$ es el **tiempo**.` },
        { md: r`$\{T_5\le3\}$`, no: r`$T_5$ es solo la **quinta espera**, no el instante del quinto evento.` },
        { md: r`$\{W_5>3\}$`, no: r`Ese es el complemento: $\{N_3\le4\}$.` }
      ],
      correcta: 0,
      porque: r`Al tiempo $3$ van al menos $5$ eventos si y solo si el quinto ocurrió a más tardar en $3$: $\{N_3\ge5\}=\{W_5\le3\}$.`
    },
    {
      t: 'reto', id: 'p0-d4', tipo: 'numero',
      md: r`Con $\lambda=4$ por segundo, ¿cuál es la probabilidad de que la primera orden tarde más de medio segundo?`,
      respuesta: Math.exp(-2),
      trampas: [{ valor: 1 - Math.exp(-2), md: r`Esa es $P(T_1\le0{,}5)$. Pedían la cola: $e^{-\lambda t}$.` }],
      porque: r`$P(T_1>0{,}5)=e^{-4\cdot0{,}5}=e^{-2}\approx0{,}1353$. Equivale a $P(N_{0{,}5}=0)$.`
    },
    {
      t: 'reto', id: 'p0-d5', tipo: 'numero', unidad: r`s$^2$`,
      md: r`Con $\lambda=4$, ¿cuánto vale $\operatorname{Var}(W_5)$?`,
      respuesta: 5 / 16,
      trampas: [{ valor: 5 / 4, md: r`Esa es la media. La varianza de cada espera es $1/\lambda^2$.` }],
      porque: r`Las cinco esperas son independientes, cada una con varianza $1/16$: $\operatorname{Var}(W_5)=5/16=0{,}3125$.`
    },
    {
      t: 'reto', id: 'p0-d6', tipo: 'numero',
      md: r`Con $\lambda=4$, ¿cuál es $P(W_2\le1)$, la probabilidad de que la segunda orden llegue dentro del primer segundo?`,
      respuesta: 1 - 5 * Math.exp(-4),
      trampas: [{ valor: 5 * Math.exp(-4), md: r`Esa es $P(N_1\le1)=P(W_2>1)$. Usa $\{W_2\le1\}=\{N_1\ge2\}$.` }],
      pista: r`$\{W_2\le1\}=\{N_1\ge2\}$ y $N_1$ cuenta con media $4$.`,
      porque: r`$P(N_1\ge2)=1-e^{-4}(1+4)=1-5e^{-4}\approx0{,}9084$.`
    },
    {
      t: 'reto', id: 'p0-d7', tipo: 'vf',
      md: r`Una trayectoria de un proceso de Poisson puede saltar de $3$ a $5$ en un instante.`,
      correcta: false,
      porque: r`Los saltos son de tamaño uno: dos esperas exponenciales independientes valen $0$ con probabilidad cero, así que dos eventos nunca coinciden. Para saltos más grandes hace falta el **compuesto** (tick 7).`
    }
  ]
};
