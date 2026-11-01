/* ============================================================
   content/niveles/p3.js — Tick 3 · Juntar y separar flujos
   (Rincón Ej. 4.3, Prop. 4.5, ej. 118, 122, 123, 125, 127–129;
    Alegría, «El proceso de Poisson» §9)
   ============================================================ */

const r = String.raw;

export default {
  id: 'p3',
  mundo: 'mercado',
  num: 3,
  titulo: 'Juntar y separar flujos',
  corto: 'Superposición y adelgazamiento',
  bajada: r`Sumar los flujos de varias bolsas da un Poisson; separar compras de ventas, también. Y quién llega primero es una moneda cargada.`,
  vineta: 'rios',
  apunte: 'Poisson §9',
  rincon: 'Ej. 4.3, Prop. 4.5, ej. 118–129',
  bloques: [
    { t: 'h', txt: 'Superponer: la cinta consolidada' },
    {
      t: 'p',
      md: r`Una acción de EE. UU. no se transa en una sola bolsa sino en más de una decena (NYSE, Nasdaq, Cboe y otras), y el **consolidado** junta todas las cintas en una. Si cada bolsa aporta su propio flujo de Poisson, independiente, ¿qué es el consolidado?`
    },
    {
      t: 'res', id: 'prop-pp-suma', kind: 'prop', rot: 'Rincón Ej. 4.3 · §9', nombre: 'Superposición', hot: true,
      hip: r`$\{N_t\}$ y $\{M_t\}$ procesos de Poisson **independientes**, de parámetros $\lambda_1$ y $\lambda_2$.`,
      tes: r`$\{N_t+M_t\}$ es un proceso de Poisson de parámetro $\lambda_1+\lambda_2$.`,
      sim: r`$\text{PP}(\lambda_1)+\text{PP}(\lambda_2)=\text{PP}(\lambda_1+\lambda_2)$`,
      idea: r`Al superponer fuentes independientes de eventos raros se vuelve a obtener un proceso de Poisson.`,
      origen: 'apunte',
      demo: [
        { md: r`El proceso suma parte de cero y tiene incrementos independientes, por la independencia de ambos procesos.`, por: 'Def. por incrementos' },
        { md: r`La suma de dos Poisson independientes es Poisson con la suma de los parámetros, así que
$$N_{t+s}-N_s+M_{t+s}-M_s\sim\text{Poisson}\big((\lambda_1+\lambda_2)t\big).$$`, por: 'suma de Poisson independientes' }
      ],
      rincon: [r`Rincón (Ej. 4.3) lo demuestra con la definición constructiva: los interarribos del proceso suma son independientes y $\exp(\lambda_1+\lambda_2)$, porque el primero es el **mínimo** de dos esperas exponenciales independientes. En el ej. 127 pide la versión con la Def. 4.3, que es la del apunte.`]
    },
    {
      t: 'res', id: 'prop-pp-quien', kind: 'prop', rot: 'Prop. 4.5', nombre: '¿De quién es cada evento?', hot: true,
      hip: r`$N^1,N^2$ Poisson independientes de parámetros $\lambda_1,\lambda_2$; $p=\frac{\lambda_1}{\lambda_1+\lambda_2}$.`,
      tes: r`Cada evento del proceso suma es de $N^1$ con probabilidad $p$, independientemente de los demás y de los tiempos. En particular el **primero** es de $N^1$ con probabilidad $p$, y
$$P(N^1_t=k\mid N^1_t+N^2_t=n)=\binom nk p^k(1-p)^{n-k}.$$`,
      sim: r`$N^1_t\mid(N^1_t+N^2_t=n)\sim\text{bin}\big(n,\tfrac{\lambda_1}{\lambda_1+\lambda_2}\big)$`,
      origen: 'rincon',
      demo: [
        { md: r`$P(N^1_t=k\mid N^1_t+N^2_t=n)=\dfrac{P(N^1_t=k)\,P(N^2_t=n-k)}{P(N^1_t+N^2_t=n)}$.`, por: 'independencia de los procesos' },
        { md: r`$=\dfrac{e^{-\lambda_1t}\frac{(\lambda_1t)^k}{k!}\,e^{-\lambda_2t}\frac{(\lambda_2t)^{n-k}}{(n-k)!}}{e^{-(\lambda_1+\lambda_2)t}\frac{((\lambda_1+\lambda_2)t)^n}{n!}}=\binom nk\Big(\frac{\lambda_1}{\lambda_1+\lambda_2}\Big)^k\Big(\frac{\lambda_2}{\lambda_1+\lambda_2}\Big)^{n-k}$.`, por: 'reemplazar y simplificar' }
      ]
    },
    {
      t: 'reto', id: 'p3-predice', tipo: 'opcion', valor: 5,
      md: r`**Predice.** NYSE aporta $3$ operaciones por segundo y Nasdaq $5$. En la cinta consolidada, ¿qué fracción de las operaciones viene de NYSE?`,
      opciones: [r`$3/8$`, r`$1/2$: son dos bolsas`, r`$3/5$`],
      correcta: 0,
      porque: r`Cada evento es de NYSE con probabilidad $\lambda_1/(\lambda_1+\lambda_2)=3/8$. En la figura, cuenta los colores.`
    },
    {
      t: 'fig', fig: 'superposicion', id: 'fig-superposicion', corto: 'Flujos',
      titulo: r`Juntar dos bolsas, o separar compras de ventas`,
      uso: r`«Juntar»: dos cintas independientes ($\lambda_1$ NYSE, $\lambda_2$ Nasdaq) y su consolidado. «Separar»: un flujo marcado al azar como compra ($\lambda_1$) o venta ($\lambda_2$).`,
      md: r`Al **juntar**, el consolidado tiene tasa $\lambda_1+\lambda_2$ y los colores se alternan como una moneda de probabilidad $\lambda_1/(\lambda_1+\lambda_2)$. Al **separar** (adelgazar), cada orden es compra con probabilidad $p$: las compras forman un Poisson de tasa $\lambda p$, las ventas uno de tasa $\lambda(1-p)$, y los dos son **independientes**. Las lecturas comparan los conteos con sus medias.`
    },
    { t: 'h', txt: 'Separar: compras y ventas' },
    {
      t: 'res', id: 'prop-pp-marcas', kind: 'prop', rot: 'Rincón ej. 128–129', nombre: 'Adelgazamiento (Poisson marcado)', hot: true,
      hip: r`$\{N_t\}$ de Poisson$(\lambda)$; cada evento es de tipo 1 con probabilidad $p$ y de tipo 2 con $1-p$, independientemente entre sí y del proceso.`,
      tes: r`$N^1_t$ (los de tipo 1) y $N^2_t$ (los de tipo 2) son procesos de Poisson de parámetros $\lambda p$ y $\lambda(1-p)$, y son **independientes**.`,
      sim: r`$N^1\sim\text{PP}(\lambda p)\ \perp\ N^2\sim\text{PP}(\lambda(1-p))$`,
      idea: r`Es la superposición al revés. Lo sorprendente es la independencia: saber cuántas compras hubo **no dice nada** de cuántas ventas.`,
      origen: 'nuestra',
      demo: [
        { md: r`Para $k,m\ge0$, dado $N_t=k+m$ el número de tipo 1 es binomial:
$$P(N^1_t=k,\,N^2_t=m)=P(N_t=k+m)\binom{k+m}k p^k(1-p)^m.$$`, por: 'marcas iid' },
        { md: r`$=e^{-\lambda t}\frac{(\lambda t)^{k+m}}{(k+m)!}\cdot\frac{(k+m)!}{k!\,m!}p^k(1-p)^m=e^{-\lambda pt}\frac{(\lambda pt)^k}{k!}\cdot e^{-\lambda(1-p)t}\frac{(\lambda(1-p)t)^m}{m!}$.`, por: r`$e^{-\lambda t}=e^{-\lambda pt}e^{-\lambda(1-p)t}$` },
        { md: r`La conjunta se factoriza: $N^1_t\sim\text{Poisson}(\lambda pt)$ y $N^2_t\sim\text{Poisson}(\lambda(1-p)t)$, independientes. Lo mismo vale para incrementos en intervalos disjuntos, así que cada uno es un proceso de Poisson.`, por: 'factorización' }
      ],
      rincon: [r`Rincón llama a esto **proceso de Poisson marcado** (ej. 128 con marcas $\text{Ber}(p)$, ej. 129 con dos tipos). El ej. 125 lo usa con correo «basura».`]
    },
    {
      t: 'nota', tono: 'idea', titulo: 'Adelgazar en finanzas',
      md: r`Compras y ventas de un flujo de órdenes; órdenes **informadas** y **no informadas** (el modelo PIN, jefe secreto); transacciones con y sin comisión alta en una cadena de bloques; siniestros que superan o no el deducible. Cada vez que un evento se clasifica al azar e independientemente, cada clase es un Poisson.`
    },
    { t: 'h', txt: 'Carreras entre flujos' },
    {
      t: 'res', id: 'prop-pp-carrera', kind: 'prop', rot: 'Rincón ej. 118, 122', nombre: 'Quién llega primero a su meta',
      hip: r`$N^1,N^2$ Poisson independientes, $\lambda_1,\lambda_2$; $p=\frac{\lambda_1}{\lambda_1+\lambda_2}$; metas $n,m\ge1$.`,
      tes: r`$P(N^1\text{ llega a }n\text{ antes que }N^2\text{ llegue a }m)=P\big(\text{bin}(n+m-1,p)\ge n\big)$. Y si $\tau$ es el instante en que $N^1$ llega a $n$, $N^2_\tau$ es **binomial negativa**:
$$P(N^2_\tau=k)=\binom{n+k-1}k p^n(1-p)^k.$$`,
      sim: r`$P(n\text{ antes que }m)=\textstyle\sum_{j=n}^{n+m-1}\binom{n+m-1}jp^j(1-p)^{n+m-1-j}$`,
      idea: r`Mira solo **el orden** de los eventos del proceso suma: es una sucesión de monedas iid con probabilidad $p$ de ser de $N^1$.`,
      origen: 'nuestra',
      demo: [
        { md: r`Por la Prop. 4.5 (y la falta de memoria), los tipos de los eventos sucesivos del proceso suma son iid $\text{Ber}(p)$.`, por: 'superposición' },
        { md: r`$N^1$ llega a $n$ antes que $N^2$ a $m$ si y solo si entre los primeros $n+m-1$ eventos hay al menos $n$ de tipo 1: con $n+m-1$ eventos, alguno de los dos ya llegó a su meta, y no los dos.`, por: 'contar' },
        { md: r`Hasta el $n$-ésimo de tipo 1 aparecen $k$ de tipo 2 con la probabilidad de la binomial negativa: $k$ fracasos antes del $n$-ésimo éxito.`, por: 'monedas' }
      ]
    },
    {
      t: 'nota', tono: 'trampa', titulo: 'No todo lo que se construye con un Poisson es Poisson',
      md: r`$\{N_{3t}\}$ sí es Poisson (de parámetro $3\lambda$, Rincón ej. 123). Pero $\{2N_t\}$ **no**: salta de a dos. $\{N_t-M_t\}$ tampoco: puede bajar. Y $\{N_t+1\}$ no parte de cero.`
    },
    { t: 'jefe', jefe: 'j-libro' },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'reto', id: 'p3-d1', tipo: 'numero', unidad: 'por segundo',
      md: r`NYSE: $\lambda_1=3$ operaciones por segundo; Nasdaq: $\lambda_2=5$, independientes. ¿Cuál es la tasa de la cinta consolidada?`,
      respuesta: 8,
      porque: r`Superposición: $\lambda_1+\lambda_2=8$.`
    },
    {
      t: 'reto', id: 'p3-d2', tipo: 'numero',
      md: r`¿Probabilidad de que la próxima operación de la cinta consolidada sea de NYSE?`,
      respuesta: 3 / 8,
      trampas: [{ valor: 3 / 5, md: r`Se divide por la tasa **total**, $3+5$.` }],
      porque: r`$\lambda_1/(\lambda_1+\lambda_2)=3/8=0{,}375$.`
    },
    {
      t: 'reto', id: 'p3-d3', tipo: 'numero',
      md: r`En un segundo hubo $4$ operaciones en total. ¿Probabilidad de que **todas** fueran en Nasdaq?`,
      respuesta: Math.pow(5 / 8, 4),
      porque: r`Dado el total, las de Nasdaq son $\text{bin}(4,5/8)$: $P(=4)=(5/8)^4\approx0{,}1526$.`
    },
    {
      t: 'reto', id: 'p3-d4', tipo: 'numero',
      md: r`Un flujo de $\lambda=10$ órdenes por segundo; cada una es compra con probabilidad $0{,}6$. ¿Probabilidad de que en medio segundo no haya **ninguna venta**?`,
      respuesta: Math.exp(-2),
      trampas: [{ valor: Math.exp(-5), md: r`Esa es la probabilidad de que no haya ninguna **orden**. Las ventas tienen tasa $10\cdot0{,}4$.` }],
      porque: r`Las ventas son $\text{PP}(10\cdot0{,}4)=\text{PP}(4)$: $P(\text{ninguna en }0{,}5)=e^{-4\cdot0{,}5}=e^{-2}\approx0{,}1353$.`
    },
    {
      t: 'reto', id: 'p3-d5', tipo: 'numero',
      md: r`(Rincón, ej. 118b.) Compras a tasa $3$, ventas a tasa $2$, independientes. ¿Probabilidad de que lleguen $2$ compras antes que $2$ ventas?`,
      respuesta: 0.648,
      trampas: [{ valor: 0.36, md: r`Eso es que las **dos primeras** sean compras. También gana con compra-venta-compra, en cualquier orden.` }],
      pista: r`Al menos $2$ compras entre las primeras $2+2-1=3$ órdenes, con $p=3/5$.`,
      porque: r`$P(\text{bin}(3,0{,}6)\ge2)=3(0{,}6)^2(0{,}4)+(0{,}6)^3=0{,}432+0{,}216=0{,}648$.`
    },
    {
      t: 'reto', id: 'p3-d6', tipo: 'opcion',
      md: r`Si $\{N_t\}$ y $\{M_t\}$ son Poisson independientes, ¿cuál de estos es un proceso de Poisson?`,
      opciones: [
        { md: r`$\{N_{3t}\}$` },
        { md: r`$\{2N_t\}$`, no: r`Salta de a dos: $P(\text{incremento}=1)=0$.` },
        { md: r`$\{N_t-M_t\}$`, no: r`Puede bajar: las trayectorias de un Poisson no decrecen.` },
        { md: r`$\{N_t+1\}$`, no: r`Vale $1$ en $t=0$.` }
      ],
      correcta: 0,
      porque: r`Acelerar el reloj por $3$ da otro Poisson, de parámetro $3\lambda$ (Rincón, ej. 123).`
    },
    {
      t: 'reto', id: 'p3-d7', tipo: 'vf',
      md: r`En un flujo adelgazado en compras ($p$) y ventas ($1-p$), saber que en el último minuto hubo $50$ compras no cambia la distribución del número de ventas en ese minuto.`,
      correcta: true,
      porque: r`Los dos procesos adelgazados son **independientes**: las ventas siguen siendo $\text{Poisson}(\lambda(1-p))$. (Si en cambio supieras el **total** de órdenes, las ventas quedarían determinadas: $\text{total}-50$.)`
    }
  ]
};
