/* ============================================================
   content/niveles/r5.js — Salto 5 · Contagio y extinción
   (Rincón §5.4: nacimiento puro, Prop. 5.6, muerte pura, proceso de Yule,
    Prop. 5.7; ej. 148–149)
   ============================================================ */

const r = String.raw;

export default {
  id: 'r5',
  mundo: 'riesgo',
  num: 5,
  titulo: 'Contagio y extinción',
  corto: 'Nacimiento puro, Yule, muerte pura',
  bajada: r`Una corrida bancaria se contagia: cada depositante alarmado alarma a otros. Una cartera de bonos se apaga: cada bono vivo puede caer. Solo subir, o solo bajar.`,
  vineta: 'serie',
  apunte: '—',
  rincon: '§5.4, pp. 164–167; ej. 148–149',
  bloques: [
    { t: 'h', txt: 'Solo nacer' },
    {
      t: 'res', id: 'def-nacimiento-puro', kind: 'def', rot: '§5.4 · Fig. 5.5', nombre: 'Proceso de nacimiento puro',
      hip: r`Nacimiento y muerte con $\mu_i=0$ para todo $i$.`,
      tes: r`Se queda en $i$ un $\exp(\lambda_i)$ y siempre sube a $i+1$: $p_{i,i+1}=1$. Sus incrementos son independientes pero, en general, **no** estacionarios. Partiendo de $0$:
$$p_{00}(t)=e^{-\lambda_0t},\qquad p_{0n}(t)=\lambda_{n-1}e^{-\lambda_nt}\int_0^te^{\lambda_ns}p_{0,n-1}(s)\,ds\quad(n\ge1).$$`,
      sim: r`$p_{0n}(t)=\lambda_{n-1}e^{-\lambda_nt}\int_0^te^{\lambda_ns}p_{0,n-1}(s)\,ds$`,
      idea: r`El tiempo hasta llegar a $n$ es una suma de exponenciales **de tasas distintas**: $E=\sum_{k<n}1/\lambda_k$.`,
      origen: 'rincon',
      demo: [
        { md: r`Prospectivas: $p_{00}'=-\lambda_0p_{00}$ y $p_{0n}'=\lambda_{n-1}p_{0,n-1}-\lambda_np_{0n}$, con $p_{00}(0)=1$ y $p_{0n}(0)=0$.`, por: 'Kolmogorov hacia adelante' },
        { md: r`La primera da $e^{-\lambda_0t}$; la segunda, con el factor integrante $e^{\lambda_nt}$, da la fórmula recursiva (Prop. 5.6).`, por: 'factor integrante' }
      ]
    },
    {
      t: 'res', id: 'prop-yule', kind: 'prop', rot: 'Prop. 5.7 · ej. 148', nombre: 'El proceso de Yule: contagio lineal', hot: true,
      hip: r`$X_0=k\ge1$; cada uno de los $n$ presentes produce uno nuevo a tasa $\lambda$, independientemente: $\lambda_n=\lambda n$.`,
      tes: r`$$p_{kn}(t)=\binom{n-1}{n-k}e^{-\lambda kt}\big(1-e^{-\lambda t}\big)^{n-k},\qquad n\ge k:$$
$X_t-k$ es binomial negativa de parámetros $r=k$ y $p=e^{-\lambda t}$. Además
$$E(X_t)=ke^{\lambda t},\qquad\operatorname{Var}(X_t)=ke^{2\lambda t}\big(1-e^{-\lambda t}\big).$$`,
      sim: r`$E(X_t)=k\,e^{\lambda t}$`,
      idea: r`Crece **exponencialmente** en promedio, y la incertidumbre crece tan rápido como la media: el desvío relativo no se achica.`,
      origen: 'rincon',
      demo: [
        { md: r`Para $n=k$: $p_{kk}'=-\lambda kp_{kk}$, así que $p_{kk}=e^{-\lambda kt}$, que es la fórmula con $n=k$.`, por: 'base de la inducción' },
        { md: r`Si vale para $n-1$, la recursiva da $p_{kn}(t)=\lambda(n-1)e^{-\lambda nt}\int_0^te^{\lambda ns}\binom{n-2}{n-1-k}e^{-\lambda ks}(1-e^{-\lambda s})^{n-1-k}ds$.`, por: 'Prop. 5.6' },
        { md: r`El integrando es $e^{\lambda s}(e^{\lambda s}-1)^{n-1-k}=\frac1{\lambda(n-k)}\frac d{ds}(e^{\lambda s}-1)^{n-k}$; integrando y simplificando sale $\binom{n-1}{n-k}e^{-\lambda kt}(1-e^{-\lambda t})^{n-k}$.`, por: 'una primitiva a la vista' },
        { md: r`La binomial negativa de parámetros $k$ y $p$ tiene media $k(1-p)/p$ y varianza $k(1-p)/p^2$; con $p=e^{-\lambda t}$: $E(X_t)=k+k(e^{\lambda t}-1)=ke^{\lambda t}$ y $\operatorname{Var}=ke^{2\lambda t}(1-e^{-\lambda t})$ (ej. 148).`, por: 'momentos de la binomial negativa' }
      ]
    },
    {
      t: 'reto', id: 'r5-predice', tipo: 'opcion', valor: 5,
      md: r`**Predice.** Una corrida empieza con $10$ depositantes alarmados y cada uno alarma a otro a tasa $0{,}5$ por hora. ¿Cómo se ven diez trayectorias del número de alarmados?`,
      opciones: ['Explotan todas, pero a ritmos muy distintos: el abanico se abre', 'Iguales: con tasas conocidas no hay azar', 'La mitad crece y la mitad se extingue'],
      correcta: 0,
      porque: r`La media es $10e^{0{,}5t}$ y la desviación estándar crece igual de rápido: los primeros saltos, que son lentos y aleatorios, deciden cuánto se adelanta cada trayectoria. Nadie se extingue: es nacimiento **puro**. Míralo en la figura.`
    },
    {
      t: 'fig', fig: 'yule', id: 'fig-yule', corto: 'Yule',
      titulo: r`Contagio de Yule y extinción de una cartera`,
      uso: r`Elige el modo: el contagio (Yule) o la cartera que se apaga (muerte pura con $\mu_k=k\mu$). Ajusta la tasa y el tamaño inicial.`,
      md: r`En **contagio**, diez trayectorias de Yule desde $k$ con la media $ke^{\lambda t}$ y la banda $\pm2$ desviaciones (ej. 148). En **extinción**, una cartera de $N$ bonos donde cada vivo cae a tasa $\mu$: escalones hacia abajo hasta el último impago; el área sombreada es la que pide el ej. 149.`
    },
    { t: 'h', txt: 'Solo morir' },
    {
      t: 'res', id: 'prop-muerte-pura', kind: 'prop', rot: '§5.4 · ej. 149', nombre: 'Muerte pura: la cartera que se apaga', hot: true,
      hip: r`$X_0=N$, tasas de muerte $\mu_1,\dots,\mu_N$ y ninguna de nacimiento; $0$ es absorbente.`,
      tes: r`El tiempo hasta la extinción es $\tau=\sum_{k=1}^NT_k$ con $T_k\sim\exp(\mu_k)$ independientes, y el área bajo la trayectoria hasta entonces tiene media
$$E\Big(\int_0^\tau X_s\,ds\Big)=\sum_{k=1}^N\frac k{\mu_k}.$$
Con $\mu_k=k\mu$ (cada bono vivo cae a tasa $\mu$, independientemente): $E(\tau)=\frac1\mu\sum_{k=1}^N\frac1k$ y el área media es $N/\mu$.`,
      sim: r`$E\big(\int_0^\tau X_s\,ds\big)=\sum_k k/\mu_k$`,
      idea: r`El área cuenta **bono-años**: si cada bono vivo paga un cupón de $1$ por año, el área es el total de cupones cobrados antes del último impago.`,
      origen: 'nuestra',
      demo: [
        { md: r`La trayectoria baja de $N$ a $0$ pasando por cada $k$ una sola vez; en $k$ se queda $T_k\sim\exp(\mu_k)$, independientes.`, por: 'muerte pura' },
        { md: r`Mientras está en $k$, la altura es $k$: el área es $\sum_kkT_k$, de media $\sum_kk/\mu_k$.`, por: 'linealidad' },
        { md: r`Con $\mu_k=k\mu$: el área media es $\sum_k1/\mu=N/\mu$ (cada bono vive en promedio $1/\mu$), y $E(\tau)=\sum_k\frac1{k\mu}$.`, por: 'reemplazar' }
      ]
    },
    {
      t: 'nota', tono: 'trampa', titulo: 'El supuesto que falló en 2008',
      md: r`Con $\mu_k=k\mu$ los bonos caen **independientemente**. Los productos que pagaban según el primer, el segundo o el $n$-ésimo impago de una canasta (los *first-to-default* y *nth-to-default* de los años 2000) eran muy sensibles a que eso fuera cierto. En 2008 los impagos llegaron juntos: la correlación que los modelos subestimaban. Para eso sirve el Poisson mixto de la [[nivel:p8|historia previa]].`
    },
    { t: 'jefe', jefe: 'j-svb' },
    { t: 'jefe', jefe: 'j-cartera' },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'reto', id: 'r5-d1', tipo: 'numero',
      md: r`Yule con $k=10$ y $\lambda=0{,}5$ por hora. ¿Cuántos alarmados se esperan a las $4$ horas?`,
      respuesta: 10 * Math.exp(2),
      trampas: [{ valor: 10 + 10 * 0.5 * 4, md: r`Eso sería un crecimiento lineal. En Yule cada alarmado alarma: la media crece como $e^{\lambda t}$.` }],
      porque: r`$E(X_4)=10e^{0{,}5\cdot4}=10e^2\approx73{,}9$.`
    },
    {
      t: 'reto', id: 'r5-d2', tipo: 'numero', unidad: 'h',
      md: r`Con $\lambda=0{,}5$ por hora, ¿cada cuántas horas se duplica la media?`,
      respuesta: Math.log(2) / 0.5,
      porque: r`$e^{\lambda t}=2\Rightarrow t=\ln2/\lambda\approx1{,}386$ horas.`
    },
    {
      t: 'reto', id: 'r5-d3', tipo: 'numero',
      md: r`(Prop. 5.7.) Yule con $k=2$, $\lambda=1$. ¿Cuánto vale $P(X_1=4)$?`,
      respuesta: 3 * Math.exp(-2) * Math.pow(1 - Math.exp(-1), 2),
      pista: r`$\binom{n-1}{n-k}=\binom32=3$.`,
      porque: r`$\binom32e^{-2}(1-e^{-1})^2\approx3\cdot0{,}1353\cdot0{,}3996\approx0{,}1622$.`
    },
    {
      t: 'reto', id: 'r5-d4', tipo: 'numero',
      md: r`Yule con $k=10$, $\lambda=0{,}5$: ¿probabilidad de que en la primera hora no se alarme **nadie** nuevo?`,
      respuesta: Math.exp(-5),
      tol: 2e-4,
      porque: r`$p_{kk}(t)=e^{-\lambda kt}=e^{-0{,}5\cdot10\cdot1}=e^{-5}\approx0{,}0067$: con diez relojes corriendo, la calma dura poco.`
    },
    {
      t: 'reto', id: 'r5-d5', tipo: 'numero', unidad: 'años',
      md: r`Una canasta de $N=5$ bonos; cada bono vivo cae a tasa $\mu=0{,}1$ por año. ¿Tiempo esperado hasta el **primer** impago?`,
      respuesta: 2,
      porque: r`Con $5$ vivos la tasa de muerte es $5\mu=0{,}5$: el primero llega en un $\exp(0{,}5)$, de media $2$ años.`
    },
    {
      t: 'reto', id: 'r5-d6', tipo: 'numero', unidad: 'años',
      md: r`Misma canasta. ¿Tiempo esperado hasta que caen **todos**?`,
      respuesta: 10 * (1 + 1 / 2 + 1 / 3 + 1 / 4 + 1 / 5),
      trampas: [{ valor: 50, md: r`Esa es el **área** (los bono-años). El tiempo es $\sum_k1/(k\mu)$.` }],
      porque: r`$\sum_{k=1}^5\frac1{0{,}1k}=10\big(1+\tfrac12+\tfrac13+\tfrac14+\tfrac15\big)\approx22{,}83$ años.`
    },
    {
      t: 'reto', id: 'r5-d7', tipo: 'numero', unidad: 'cupones',
      md: r`(Rincón, ej. 149.) Misma canasta; cada bono vivo paga un cupón de $1$ por año. ¿Cupones esperados hasta el último impago?`,
      respuesta: 50,
      porque: r`El área media es $\sum_kk/\mu_k=\sum_k1/\mu=5/0{,}1=50$: cada bono vive en promedio $10$ años.`
    }
  ]
};
