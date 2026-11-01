/* ============================================================
   content/niveles/p8.js — Tick 8 · λ al azar: Poisson mixto
   (Rincón §4.5: Def. 4.6, Prop. 4.12, ej. 109, 140–141)
   No está en el apunte de Alegría.
   ============================================================ */

const r = String.raw;

export default {
  id: 'p8',
  mundo: 'mercado',
  num: 8,
  titulo: 'Una tasa que nadie conoce',
  corto: 'Poisson mixto',
  bajada: r`Un año de crisis tiene más impagos que uno tranquilo, y no sabes de antemano cuál te tocó. Si $\lambda$ es al azar, los conteos se dispersan y los incrementos dejan de ser independientes.`,
  vineta: 'dados',
  apunte: '—',
  rincon: '§4.5, p. 134',
  bloques: [
    { t: 'h', txt: 'Sortear la tasa' },
    {
      t: 'p',
      md: r`En los datos reales de impagos, o de operaciones por día, la varianza de los conteos suele ser **mucho mayor** que la media, cuando un Poisson exige que sean iguales. Una explicación simple: la tasa no es una constante, sino que depende de un «estado del mundo» que no se observa —la economía, la volatilidad del día—. Se sortea $\Lambda$ y, dado $\Lambda=\lambda$, se corre un Poisson$(\lambda)$.`
    },
    {
      t: 'res', id: 'def-pp-mixto', kind: 'def', rot: 'Def. 4.6', nombre: 'Proceso de Poisson mixto', hot: true,
      hip: r`$\Lambda>0$ variable aleatoria (la **mezclante**), con distribución $F$.`,
      tes: r`$\{X_t\}$ es un proceso de Poisson mixto con mezclante $\Lambda$ si para intervalos disjuntos $(a_1,b_1],\dots,(a_n,b_n]$ y enteros $k_1,\dots,k_n\ge0$,
$$P(X_{b_1}-X_{a_1}=k_1,\dots,X_{b_n}-X_{a_n}=k_n)=\int_0^\infty\prod_{i=1}^n\frac{(\lambda(b_i-a_i))^{k_i}}{k_i!}e^{-\lambda(b_i-a_i)}\,dF(\lambda).$$
En particular $P(X_t=n)=\int_0^\infty e^{-\lambda t}\frac{(\lambda t)^n}{n!}\,dF(\lambda)$.`,
      sim: r`$X\mid(\Lambda=\lambda)\sim\text{PP}(\lambda)$`,
      idea: r`**Una sola** $\Lambda$ para todo el tiempo: se sortea al principio y después corre un Poisson común y corriente.`,
      rincon: [r`Si $\Lambda$ es constante, se recupera el Poisson. No confundir con el no homogéneo (tick 6): allí la tasa cambia con el **tiempo** de manera conocida; aquí es **desconocida** pero fija.`]
    },
    {
      t: 'res', id: 'prop-pp-mixto', kind: 'prop', rot: 'Prop. 4.12', nombre: 'Lo que cambia al mezclar', hot: true,
      hip: r`$X$ Poisson mixto con mezclante $\Lambda$, con $E(\Lambda^2)<\infty$.`,
      tes: r`1. Tiene incrementos **estacionarios**.
2. En general sus incrementos **no** son independientes.
3. $E(X_t)=t\,E(\Lambda)$.
4. $\operatorname{Var}(X_t)=t\,E(\Lambda)+t^2\operatorname{Var}(\Lambda)$.
5. $\operatorname{Cov}(X_t,\,X_{t+s}-X_t)=st\operatorname{Var}(\Lambda)$.`,
      sim: r`$\operatorname{Var}(X_t)=tE(\Lambda)+t^2\operatorname{Var}(\Lambda)\ \ge\ E(X_t)$`,
      idea: r`La varianza tiene el término del Poisson ($tE\Lambda$) más uno que crece como $t^2$: la **sobredispersión**. Y la covarianza positiva dice que un año malo anuncia otro año malo.`,
      origen: 'nuestra',
      demo: [
        { md: r`Dado $\Lambda=\lambda$, todo es Poisson: $E(X_t\mid\Lambda)=\Lambda t$, $\operatorname{Var}(X_t\mid\Lambda)=\Lambda t$. La ley de un incremento depende solo de su largo: estacionarios.`, por: 'condicionar en Λ' },
        { md: r`$E(X_t)=tE(\Lambda)$ y $\operatorname{Var}(X_t)=E(\Lambda t)+\operatorname{Var}(\Lambda t)=tE(\Lambda)+t^2\operatorname{Var}(\Lambda)$.`, por: 'esperanza y varianza totales' },
        { md: r`Dado $\Lambda$, $X_t$ y $X_{t+s}-X_t$ son independientes, de medias $\Lambda t$ y $\Lambda s$. Por la covarianza total, $\operatorname{Cov}=E(0)+\operatorname{Cov}(\Lambda t,\Lambda s)=st\operatorname{Var}(\Lambda)$.`, por: 'covarianza total' },
        { md: r`Si $\operatorname{Var}(\Lambda)>0$, esa covarianza no es cero: los incrementos **no** son independientes.`, por: 'conclusión' }
      ],
      notas: [{ titulo: 'Errata de Rincón (ej. 141)', md: r`El libro imprime $\operatorname{Cov}(X_s,X_t)=st\,E(\Lambda)+t\operatorname{Var}(\Lambda)$ para $s<t$. Lo correcto es $\operatorname{Cov}(X_s,X_t)=s\,E(\Lambda)+st\operatorname{Var}(\Lambda)$: sale de $\operatorname{Var}(X_s)+\operatorname{Cov}(X_s,X_t-X_s)=sE\Lambda+s^2\operatorname{Var}\Lambda+s(t-s)\operatorname{Var}\Lambda$. Con $\Lambda$ constante debe quedar $\lambda s$, y la fórmula impresa no lo da.` }]
    },
    {
      t: 'reto', id: 'p8-predice', tipo: 'opcion', valor: 5,
      md: r`**Predice.** Un día es tranquilo ($\lambda=2$ impagos) con probabilidad $0{,}8$ o de estrés ($\lambda=10$) con $0{,}2$. Comparado con un Poisson de la misma media, ¿cómo es el histograma de impagos por día?`,
      opciones: ['Más ancho: más días con cero y más días con muchos', 'Igual: misma media, misma distribución', 'Más angosto'],
      correcta: 0,
      porque: r`La mezcla junta un Poisson de media $2$ y uno de media $10$: más ceros y una cola larga. La varianza es $3{,}6+10{,}24=13{,}84$ contra $3{,}6$ del Poisson. Míralo en la figura.`
    },
    {
      t: 'fig', fig: 'mixto', id: 'fig-mixto', corto: 'Mixto',
      titulo: r`Mezclar tasas: sobredispersión y años que se parecen`,
      uso: r`Elige la mezcla (dos regímenes o una gama) y simula 600 años.`,
      md: r`Izquierda: el histograma de impagos en un año contra el Poisson con la misma media (puntos). La mezcla tiene más ceros y una cola más larga. Derecha: cada punto es un par (impagos del año 1, impagos del año 2) **con la misma** $\Lambda$: se alinean en diagonal, con covarianza $\operatorname{Var}(\Lambda)$. En un Poisson puro la nube sería redonda.`
    },
    { t: 'h', txt: 'La mezcla gama: binomial negativa' },
    {
      t: 'res', id: 'prop-pp-gama-mezcla', kind: 'prop', rot: 'Rincón ej. 109 · Extra', nombre: 'Mezcla gama ⇒ binomial negativa',
      hip: r`$\Lambda\sim\text{gama}(k,\beta)$ con **tasa** $\beta$ (media $k/\beta$, varianza $k/\beta^2$).`,
      tes: r`$X_t$ es binomial negativa:
$$P(X_t=n)=\binom{n+k-1}n\Big(\frac\beta{\beta+t}\Big)^k\Big(\frac t{\beta+t}\Big)^n,\qquad n=0,1,\dots$$
Con $k=1$ ($\Lambda$ exponencial) es geométrica: es el ej. 109 de Rincón, $P(Y_t=n)=\frac1{1+t}\big(\frac t{1+t}\big)^n$ con $\beta=1$.`,
      sim: r`$P(X_t=0)=E(e^{-\Lambda t})=\big(\tfrac\beta{\beta+t}\big)^k$`,
      origen: 'extension',
      demo: [
        { md: r`$P(X_t=n)=\int_0^\infty e^{-\lambda t}\frac{(\lambda t)^n}{n!}\cdot\frac{\beta^k\lambda^{k-1}e^{-\beta\lambda}}{(k-1)!}d\lambda=\frac{t^n\beta^k}{n!\,(k-1)!}\int_0^\infty\lambda^{n+k-1}e^{-(\beta+t)\lambda}d\lambda$.`, por: 'definición del mixto' },
        { md: r`La integral vale $\frac{(n+k-1)!}{(\beta+t)^{n+k}}$, y queda $\binom{n+k-1}n\frac{\beta^kt^n}{(\beta+t)^{n+k}}$.`, por: 'integral gama' },
        { md: r`Además, dado $X_t=n$, la tasa se actualiza: $\Lambda\mid(X_t=n)\sim\text{gama}(k+n,\beta+t)$, de media $\frac{k+n}{\beta+t}$. Ver $n$ eventos sube la estimación de la tasa.`, por: r`Bayes: proporcional a $\lambda^{n+k-1}e^{-(\beta+t)\lambda}$` }
      ]
    },
    {
      t: 'nota', tono: 'idea', titulo: 'CreditRisk+: un modelo de la industria',
      md: r`En 1997 Credit Suisse First Boston publicó **CreditRisk+**, un modelo de riesgo de crédito que se sigue enseñando y usando: los impagos de una cartera son Poisson, pero su intensidad depende de factores de la economía con distribución gama. Resultado: el número de impagos es binomial negativa, con una cola mucho más pesada que la del Poisson. Es este tick, con nombre comercial. Su jefe está en el mapa.`
    },
    { t: 'jefe', jefe: 'j-creditrisk' },
    { t: 'jefe', jefe: 'j-pin' },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'p',
      md: r`Impagos por año: con probabilidad $0{,}8$ el año es tranquilo ($\Lambda=2$) y con $0{,}2$ es de estrés ($\Lambda=10$).`
    },
    {
      t: 'reto', id: 'p8-d1', tipo: 'numero',
      md: r`¿Cuántos impagos se esperan en un año?`,
      respuesta: 3.6,
      porque: r`$E(X_1)=E(\Lambda)=0{,}8\cdot2+0{,}2\cdot10=3{,}6$.`
    },
    {
      t: 'reto', id: 'p8-d2', tipo: 'numero',
      md: r`¿Cuánto vale $\operatorname{Var}(X_1)$?`,
      respuesta: 13.84,
      trampas: [{ valor: 3.6, md: r`Esa es la varianza de un Poisson de la misma media. Falta $\operatorname{Var}(\Lambda)$.` }],
      pista: r`$\operatorname{Var}(\Lambda)=E(\Lambda^2)-E(\Lambda)^2=0{,}8\cdot4+0{,}2\cdot100-3{,}6^2$.`,
      porque: r`$E(\Lambda)+\operatorname{Var}(\Lambda)=3{,}6+(23{,}2-12{,}96)=3{,}6+10{,}24=13{,}84$.`
    },
    {
      t: 'reto', id: 'p8-d3', tipo: 'numero',
      md: r`¿Probabilidad de un año sin impagos?`,
      respuesta: 0.8 * Math.exp(-2) + 0.2 * Math.exp(-10),
      trampas: [{ valor: Math.exp(-3.6), md: r`Eso sería un Poisson con la tasa promedio. Hay que promediar las probabilidades, no las tasas: $E(e^{-\Lambda})$.` }],
      porque: r`$0{,}8e^{-2}+0{,}2e^{-10}\approx0{,}1083$, contra $e^{-3{,}6}\approx0{,}0273$ del Poisson de la misma media: casi cuatro veces más.`
    },
    {
      t: 'reto', id: 'p8-d4', tipo: 'numero',
      md: r`Este año hubo $8$ impagos. ¿Probabilidad de que sea un año de estrés?`,
      respuesta: (0.2 * Math.exp(-10) * Math.pow(10, 8)) / (0.2 * Math.exp(-10) * Math.pow(10, 8) + 0.8 * Math.exp(-2) * Math.pow(2, 8)),
      pista: r`Bayes: $\frac{0{,}2\,P(8\mid10)}{0{,}2\,P(8\mid10)+0{,}8\,P(8\mid2)}$; los $8!$ se cancelan.`,
      porque: r`$\frac{0{,}2e^{-10}10^8}{0{,}2e^{-10}10^8+0{,}8e^{-2}2^8}\approx0{,}970$. Ocho impagos casi delatan la crisis.`
    },
    {
      t: 'reto', id: 'p8-d5', tipo: 'numero',
      md: r`¿Cuánto vale $\operatorname{Cov}(X_1,\,X_2-X_1)$, entre los impagos del primer y del segundo año (misma $\Lambda$)?`,
      respuesta: 10.24,
      trampas: [{ valor: 0, md: r`Eso sería con incrementos independientes. Comparten $\Lambda$: $st\operatorname{Var}(\Lambda)$.` }],
      porque: r`$st\operatorname{Var}(\Lambda)=1\cdot1\cdot10{,}24$.`
    },
    {
      t: 'reto', id: 'p8-d6', tipo: 'vf',
      md: r`El proceso de Poisson mixto tiene incrementos independientes.`,
      correcta: false,
      porque: r`Tiene incrementos **estacionarios** pero, si $\Lambda$ no es constante, no independientes: $\operatorname{Cov}(X_t,X_{t+s}-X_t)=st\operatorname{Var}(\Lambda)>0$.`
    },
    {
      t: 'reto', id: 'p8-d7', tipo: 'numero',
      md: r`(Rincón, ej. 109.) Con $\Lambda\sim\exp(1)$, ¿cuánto vale $P(X_1=0)$?`,
      respuesta: 0.5,
      porque: r`$E(e^{-\Lambda})=\int_0^\infty e^{-\lambda}e^{-\lambda}d\lambda=\frac12$; es la geométrica $\frac1{1+t}$ en $t=1$.`
    }
  ]
};
