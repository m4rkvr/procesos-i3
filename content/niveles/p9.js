/* ============================================================
   content/niveles/p9.js — Tick 9 (extra) · Poisson en el plano
   (Alegría, «El proceso de Poisson» §12–§16 y su ejercicio final.
    No está en el capítulo 4 de Rincón.)
   ============================================================ */

const r = String.raw;

export default {
  id: 'p9',
  mundo: 'mercado',
  num: 9,
  extra: true,
  titulo: 'Cajeros en el plano',
  corto: 'Poisson espacial (extra)',
  bajada: r`Los puntos ya no caen en instantes sino en lugares: cajeros automáticos en una ciudad. Del apunte, no de Rincón; por si la I3 lo pide.`,
  vineta: 'plano',
  apunte: 'Poisson §12–§16',
  rincon: '—',
  bloques: [
    {
      t: 'nota', tono: 'trampa', titulo: 'Extra: del apunte, no de Rincón',
      md: r`El capítulo 4 de Rincón no trae el caso espacial; el apunte de Alegría sí (§12–§16 y un ejercicio). Como la I3 la pone el profesor, va aquí, completo pero breve.`
    },
    { t: 'h', txt: 'Puntos en una región' },
    {
      t: 'p', fuente: 'Alegría · Poisson §12',
      md: r`Los eventos ya no ocurren en instantes de tiempo sino en ubicaciones de una región $A\subset\R^2$, como árboles en un bosque, casos de una enfermedad en una ciudad, epicentros de sismos o galaxias en el cielo. Para $B\subset A$ sea $N(B)$ el número de puntos que caen en $B$, y $|B|$ su área.`
    },
    {
      t: 'res', id: 'def-pp-espacial', kind: 'def', rot: 'Def. · §12', nombre: 'Proceso de Poisson espacial homogéneo', hot: true,
      hip: r`$A\subset\R^2$; $\lambda>0$.`,
      tes: r`Los puntos forman un proceso de Poisson espacial homogéneo de intensidad $\lambda$ si
- $N(B)\sim\text{Poisson}(\lambda|B|)$ para cada $B\subset A$;
- $N(B_1),\dots,N(B_k)$ son independientes si los conjuntos $B_1,\dots,B_k$ son disjuntos.`,
      sim: r`$N(B)\sim\text{Poisson}(\lambda|B|)$`,
      idea: r`Es la definición por incrementos (Def. 4.3) con los intervalos de tiempo reemplazados por subconjuntos del plano. Ahora $\lambda$ es el número medio de puntos por unidad de **área**.`
    },
    {
      t: 'res', id: 'prop-pp-csr', kind: 'prop', rot: '§13', nombre: 'Aleatoriedad espacial completa',
      hip: r`Proceso espacial homogéneo en $A$; se condiciona en $\{N(A)=n\}$.`,
      tes: r`Los $n$ puntos son variables independientes con distribución uniforme en $A$. Si la intensidad varía con la ubicación, $N(B)\sim\text{Poisson}\big(\int_B\lambda(x)\,dx\big)$, con independencia sobre conjuntos disjuntos: el no homogéneo.`,
      sim: r`$N(A)=n\ \Rightarrow\ $ puntos iid $\text{unif}(A)$`,
      idea: r`Es la Prop. 4.6 en el plano: los puntos no se atraen ni se repelen. Por eso el homogéneo describe la **completa aleatoriedad espacial**.`
    },
    {
      t: 'p', fuente: 'Alegría · Poisson §14',
      md: r`Como $E\,N(A)=\lambda|A|$, la intensidad se estima por $\hat\lambda=N(A)/|A|$. Con $65$ pinos japoneses en una parcela cuadrada de $5{,}7$ metros de lado, $\hat\lambda=65/5{,}7^2\approx2$: cerca de dos pinos por metro cuadrado.`
    },
    {
      t: 'res', id: 'prop-pp-vecino', kind: 'prop', rot: '§16 · ejercicio', nombre: 'La distancia al punto más cercano', hot: true,
      hip: r`Proceso de Poisson homogéneo de intensidad $\lambda$ en el plano; $R$ = distancia del origen al punto más cercano.`,
      tes: r`$P(R>r)=e^{-\lambda\pi r^2}$, es decir, $R^2\sim\exp(\lambda\pi)$; en particular $E(R^2)=\frac1{\lambda\pi}$ y $E(R)=\frac1{2\sqrt\lambda}$.`,
      sim: r`$R^2\sim\exp(\lambda\pi)$`,
      origen: 'nuestra',
      demo: [
        { md: r`$\{R>r\}$ = no hay puntos en el disco $B(0,r)$ de área $\pi r^2$: $P(R>r)=P(N(B(0,r))=0)=e^{-\lambda\pi r^2}$.`, por: 'Def. espacial' },
        { md: r`Entonces $P(R^2>u)=P(R>\sqrt u)=e^{-\lambda\pi u}$ para $u\ge0$: $R^2\sim\exp(\lambda\pi)$.`, por: 'cambio de variable' },
        { md: r`$E(R)=\int_0^\infty e^{-\lambda\pi r^2}dr=\frac12\sqrt{\frac\pi{\lambda\pi}}=\frac1{2\sqrt\lambda}$.`, por: r`$\int_0^\infty e^{-ar^2}dr=\frac12\sqrt{\pi/a}$` }
      ],
      rincon: [r`Es el ejercicio «para resolver en clase» del apunte (p. 3): «demuestre que la distancia al cuadrado desde el origen hasta el punto más cercano de $X$ sigue una distribución exponencial».`]
    },
    {
      t: 'reto', id: 'p9-predice', tipo: 'opcion', valor: 5,
      md: r`**Predice.** Si se duplica la densidad de cajeros, ¿qué le pasa a la distancia media al más cercano?`,
      opciones: [r`Se divide por $\sqrt2$`, 'Se divide por $2$', 'No cambia'],
      correcta: 0,
      porque: r`$E(R)=\frac1{2\sqrt\lambda}$: duplicar $\lambda$ divide la distancia por $\sqrt2\approx1{,}41$, no por $2$. El área crece como el cuadrado de la distancia.`
    },
    {
      t: 'fig', fig: 'plano', id: 'fig-plano', corto: 'Cajeros',
      titulo: r`Cajeros al azar en la ciudad: la distancia al más cercano`,
      uso: r`Mueve la densidad $\lambda$ (cajeros por km²) y sortea otra ciudad.`,
      md: r`Un cuadrado de $3\times3$ km con cajeros puestos como Poisson espacial: primero $N\sim\text{Poisson}(9\lambda)$ y después $N$ puntos uniformes (§13). El círculo es el vacío alrededor del centro hasta el cajero más cercano. Abajo, el histograma de $R^2$ en 300 ciudades contra la densidad $\exp(\lambda\pi)$.`
    },
    {
      t: 'nota', tono: 'idea', titulo: 'Discusión (§16)',
      md: r`El apunte muestra tres patrones reescalados al cuadrado unitario: (a) pinos japoneses, (b) plántulas de secuoya y (c) centros de células en un tejido (datos del paquete spatstat de R), y pregunta en cuál es razonable el Poisson homogéneo. Los pinos parecen completamente aleatorios; las secuoyas forman **racimos** (brotan alrededor de un árbol madre); las células son **regulares** (no pueden superponerse). Los cajeros reales se parecen más a las secuoyas: se agrupan en el centro, y piden un $\lambda(x)$ variable.`
    },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'reto', id: 'p9-d1', tipo: 'numero',
      md: r`Hay $\lambda=3$ cajeros por km². ¿Probabilidad de que no haya ninguno a menos de $500$ m de ti?`,
      respuesta: Math.exp(-3 * Math.PI * 0.25),
      trampas: [{ valor: Math.exp(-1.5), md: r`Usaste el radio como si fuera el área. El disco de radio $0{,}5$ km tiene área $\pi\cdot0{,}25$.` }],
      porque: r`$P(R>0{,}5)=e^{-3\pi(0{,}5)^2}=e^{-0{,}75\pi}\approx0{,}0948$.`
    },
    {
      t: 'reto', id: 'p9-d2', tipo: 'numero', unidad: 'km²',
      md: r`Con $\lambda=3$, ¿cuánto vale $E(R^2)$?`,
      respuesta: 1 / (3 * Math.PI),
      porque: r`$R^2\sim\exp(\lambda\pi)$: $E(R^2)=\frac1{3\pi}\approx0{,}1061$ km².`
    },
    {
      t: 'reto', id: 'p9-d3', tipo: 'numero',
      md: r`En una zona de $2$ km² hay exactamente $5$ cajeros. ¿Probabilidad de que una subzona de $0{,}5$ km² no tenga ninguno?`,
      respuesta: Math.pow(0.75, 5),
      porque: r`Dado el total, los $5$ son uniformes e independientes; cada uno evita la subzona con probabilidad $1-\frac{0{,}5}2=0{,}75$: $0{,}75^5\approx0{,}2373$.`
    },
    {
      t: 'reto', id: 'p9-d4', tipo: 'numero', unidad: 'por m²',
      md: r`(§14.) Con $65$ pinos en un cuadrado de $5{,}7$ m de lado, ¿cuánto vale $\hat\lambda$?`,
      respuesta: 65 / (5.7 * 5.7), tol: 0.01,
      porque: r`$\hat\lambda=N(A)/|A|=65/32{,}49\approx2{,}0$ pinos por m².`
    },
    {
      t: 'reto', id: 'p9-d5', tipo: 'opcion',
      md: r`(§16.) ¿Cuál de los patrones del apunte es razonable modelar con un Poisson espacial homogéneo?`,
      opciones: [
        { md: '(a) Pinos japoneses' },
        { md: '(b) Plántulas de secuoya', no: r`Forman racimos alrededor de los árboles madre: los puntos se **atraen**.` },
        { md: '(c) Centros de células', no: r`Son regulares: las células no se superponen, así que los puntos se **repelen**.` }
      ],
      correcta: 0,
      porque: r`Los pinos no muestran ni racimos ni regularidad: es el ejemplo clásico de aleatoriedad espacial completa.`
    }
  ]
};
