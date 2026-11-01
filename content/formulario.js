/* ============================================================
   content/formulario.js — el formulario del control, en cajas

   Las cajas de la serie: rótulo, Hip., Tesis y Símb. (lo que se copia),
   con un enlace al resultado de la materia de donde sale (`ref`). Las ★
   son las que el Control 3 (o la I3) usa seguro. «Tapar» deja el rótulo
   y las hipótesis para recitar la tesis.

   Cada grupo dice su `mundo`: los cuatro primeros son de la cadena
   (Control 3); los del mercado (el proceso de Poisson, rumbo a la I3)
   van al final, con su propio «Si piden → usa» (SI_PIDEN_MERCADO).
   ============================================================ */

const r = String.raw;

export const CAJAS = [
  {
    grupo: 'Qué es una cadena', mundo: 'cadena',
    cajas: [
      { id: 'c-def', rot: 'Def. · §2', nombre: 'CMTC homogénea', ref: 'def-cmtc', hot: true,
        hip: r`$\{X_t\}_{t\ge0}$ con valores en $S$ numerable.`,
        tes: r`$P(X_{s+t}=j\mid X_s=i,\ \text{pasado})$ $=P(X_{s+t}=j\mid X_s=i)$ $=p_{ij}(t)$, sin depender de $s$.`,
        sim: r`$p_{ij}(t)=P(X_{s+t}=j\mid X_s=i)$` },
      { id: 'c-pt', rot: '§3–§4', nombre: r`$\PP(t)$ y Chapman–Kolmogorov`, ref: 'prop-ck',
        hip: r`Cadena homogénea.`,
        tes: r`$\PP(t)$ estocástica, $\PP(0)=I$ y $\PP(t+s)=\PP(t)\PP(s)$: $p_{ij}(t+s)=\sum_kp_{ik}(t)p_{kj}(s)$.`,
        sim: r`$\PP(t+s)=\PP(t)\PP(s)$` }
    ]
  },
  {
    grupo: 'Cuándo y adónde salta', mundo: 'cadena',
    cajas: [
      { id: 'c-expo', rot: '§5–§6', nombre: 'Permanencia exponencial', ref: 'prop-expo', hot: true,
        hip: r`$T_i$ = tiempo en $i$ antes de saltar.`,
        tes: r`$T_i\sim\exp(v_i)$: $P(T_i>t)=e^{-v_it}$, $E(T_i)=1/v_i$, sin memoria. $v_i=0$ ⇔ $i$ absorbente.`,
        sim: r`$P(T_i>s+t\mid T_i>s)=P(T_i>t)=e^{-v_it}$` },
      { id: 'c-saltos', rot: '§7', nombre: r`El par $(v_i,r_{ij})$`, ref: 'def-saltos', hot: true,
        hip: r`Construcción por saltos.`,
        tes: r`Espera $\exp(v_i)$ y salta a $j\ne i$ con prob. $r_{ij}$ ($r_{ii}=0$, $\sum_jr_{ij}=1$). **Destino ⟂ espera.** Camino: $\prod r$; su tiempo esperado: $\sum1/v$.`,
        sim: r`$P(i_0\to i_1\to i_2)=r_{i_0i_1}r_{i_1i_2},\quad E=\tfrac1{v_{i_0}}+\tfrac1{v_{i_1}}$` },
      { id: 'c-relojes', rot: 'Extra', nombre: 'Relojes que compiten', ref: 'extra-relojes', hot: true,
        hip: r`$E_j\sim\exp(q_j)$ independientes, $v=\sum q_j$.`,
        tes: r`$\min E_j\sim\exp(v)$; gana $j$ con prob. $q_j/v$, independiente del instante. $k$ relojes iguales de tasa $\mu$: $k\mu$.`,
        sim: r`$v_i=\sum(\text{tasas que cambian el estado}),\quad r_{ij}=q_{ij}/v_i$` }
    ]
  },
  {
    grupo: 'El generador', mundo: 'cadena',
    cajas: [
      { id: 'c-q', rot: 'Def. + Teo · §9, §12', nombre: 'Generador infinitesimal', ref: 'teo-generador', hot: true,
        hip: r`Tasas acotadas ($S$ finito).`,
        tes: r`$Q=\PP'(0)$, con $q_{ij}=v_ir_{ij}$ ($j\ne i$) y $q_{ii}=-v_i$.`,
        sim: r`$q_{ij}=\lim_{h\to0}\frac{p_{ij}(h)}h,\quad q_{ii}=\lim_{h\to0}\frac{p_{ii}(h)-1}h$` },
      { id: 'c-filas', rot: '§13', nombre: r`Leer $Q$`, ref: 'prop-filas', hot: true,
        hip: r`$Q$ generador.`,
        tes: r`$q_{ij}\ge0$ ($i\ne j$), $q_{ii}\le0$, **filas suman 0**. $v_i=-q_{ii}$, $r_{ij}=q_{ij}/v_i$.`,
        sim: r`$Q\mathbf1=0$` },
      { id: 'c-h', rot: 'Rincón 5.5', nombre: r`Tiempos cortos`, ref: 'prop-infinitesimal', hot: true,
        hip: r`$h\to0$.`,
        tes: r`$p_{ij}(h)=q_{ij}h+o(h)$ ($i\ne j$), $p_{ii}(h)=1-v_ih+o(h)$. Cotas: $e^{-v_ih}\le p_{ii}(h)\le e^{-v_ih}+\eps_i(h)$, $\eps_i(h)\le v_i\bar vh^2$.`,
        sim: r`$\PP(h)=I+hQ+o(h)$` },
      { id: 'c-poisson', rot: '§8, §14', nombre: 'Poisson', ref: 'def-saltos',
        hip: r`Proceso de Poisson $(\lambda)$.`,
        tes: r`$v_i=\lambda$, $r_{i,i+1}=1$; $q_{i,i+1}=\lambda$, $q_{ii}=-\lambda$, el resto $0$.`,
        sim: r`$Q=\lambda(-I+\text{desplazamiento})$` }
    ]
  },
  {
    grupo: 'Kolmogorov, la solución y el equilibrio', mundo: 'cadena',
    cajas: [
      { id: 'c-kolm', rot: '§15–§16', nombre: 'Backward y forward', ref: 'teo-backward',
        hip: r`$S$ finito.`,
        tes: r`Backward $\PP'=Q\PP$ (tramo corto al inicio: $p_{ij}'=\sum_kq_{ik}p_{kj}$); forward $\PP'=\PP Q$ (al final: $p_{ij}'=\sum_kp_{ik}q_{kj}$). $\PP(0)=I$.`,
        sim: r`$\PP'=Q\PP=\PP Q$` },
      { id: 'c-expm', rot: '§17', nombre: r`$e^{Qt}$`, ref: 'teo-expm',
        hip: r`$S$ finito; si se puede, $Q=VDV^{-1}$.`,
        tes: r`$\PP(t)=e^{Qt}=\sum_n\frac{t^n}{n!}Q^n=Ve^{Dt}V^{-1}$. $0$ siempre es valor propio. $I+tQ$ solo sirve con $t\ll1/\max v_i$.`,
        sim: r`$\PP(t)=e^{Qt}$` },
      { id: 'c-dos', rot: '§18', nombre: 'Dos estados', ref: 'prop-dos',
        hip: r`$Q=\begin{pmatrix}-a&a\\b&-b\end{pmatrix}$.`,
        tes: r`$p_{00}=\frac b{a+b}+\frac a{a+b}e^{-(a+b)t}$, $p_{10}=\frac b{a+b}(1-e^{-(a+b)t})$; $\pi=(\frac b{a+b},\frac a{a+b})$.`,
        sim: r`$\PP(t)\to\begin{pmatrix}\pi\\\pi\end{pmatrix}$` },
      { id: 'c-pi', rot: '§18 · Rincón 5.8', nombre: 'Estacionaria', ref: 'prop-estacionaria',
        hip: r`$S$ finito.`,
        tes: r`$\pi\PP(t)=\pi\ \forall t$ ⇔ $\pi Q=0$, con $\sum\pi_i=1$. Por columna: entra = sale, $\sum_{i\ne j}\pi_iq_{ij}=\pi_jv_j$.`,
        sim: r`$\pi Q=0$` }
    ]
  }
];

/* ------------------------------------------------------------ el mercado: el proceso de Poisson */

CAJAS.push(
  {
    grupo: 'Contar', mundo: 'mercado',
    cajas: [
      { id: 'c-pp-def', rot: 'Def. 4.1 · §2', nombre: 'Proceso de Poisson', ref: 'def-pp', hot: true,
        hip: r`$T_1,T_2,\dots$ iid $\exp(\lambda)$; $W_n=T_1+\cdots+T_n$.`,
        tes: r`$N_t=\max\{n:W_n\le t\}$: no decreciente, saltos de a uno, $N_0=0$. $W_n\sim\text{gama}(n,\lambda)$, media $n/\lambda$, varianza $n/\lambda^2$. **Contar es esperar:** $\{N_t\ge n\}=\{W_n\le t\}$.`,
        sim: r`$P(W_n\le t)=P(N_t\ge n)=1-\sum_{k<n}e^{-\lambda t}\frac{(\lambda t)^k}{k!}$` },
      { id: 'c-pp-poisson', rot: 'Prop. 4.1 · §6', nombre: r`$N_t\sim\text{Poisson}(\lambda t)$`, ref: 'prop-pp-poisson', hot: true,
        hip: r`Poisson$(\lambda)$, $t\ge0$.`,
        tes: r`$P(N_t=n)=e^{-\lambda t}\frac{(\lambda t)^n}{n!}$; $E(N_t)=\operatorname{Var}(N_t)=\lambda t$. $P(T_1>t)=P(N_t=0)=e^{-\lambda t}$.`,
        sim: r`$E=\operatorname{Var}=\lambda t$` },
      { id: 'c-pp-incr', rot: 'Prop. 4.2–4.3 · ej. 112', nombre: 'Incrementos', ref: 'prop-pp-incrementos', hot: true,
        hip: r`$0\le s<t$.`,
        tes: r`$N_t-N_s\sim\text{Poisson}(\lambda(t-s))$, independiente de $\{N_u\}_{u\le s}$. Markov con $p_{ij}(t)=e^{-\lambda t}\frac{(\lambda t)^{j-i}}{(j-i)!}$. $\operatorname{Cov}(N_s,N_t)=\lambda\min(s,t)$. Receta: **partir en intervalos disjuntos y multiplicar**.`,
        sim: r`$P(N_1=a,N_2=a+b)=P(N_1=a)P(N_1=b)$` }
    ]
  },
  {
    grupo: 'Sin memoria', mundo: 'mercado',
    cajas: [
      { id: 'c-pp-reinicio', rot: 'Ej. 4.1–4.2 · §5', nombre: 'El reloj se reinicia', ref: 'prop-pp-reinicio', hot: true,
        hip: r`$s$ fijo, o $S$ al azar **independiente** del proceso.`,
        tes: r`$\{N_{s+t}-N_s\}$ es otro Poisson$(\lambda)$, independiente del pasado: lo que falta para el próximo evento es $\exp(\lambda)$ aunque ya se haya esperado. El intervalo que **contiene** a $t$ mide en promedio $\to2/\lambda$ (inspección).`,
        sim: r`$P(T>s+t\mid T>s)=P(T>t)$` },
      { id: 'c-pp-ntau', rot: 'ej. 104, 116', nombre: r`$N$ en un tiempo aleatorio`, ref: 'prop-pp-ntau',
        hip: r`$\tau$ independiente del proceso.`,
        tes: r`$E(N_\tau)=\lambda E(\tau)$; $\operatorname{Var}(N_\tau)=\lambda E(\tau)+\lambda^2\operatorname{Var}(\tau)$. Si $\tau\sim\exp(\theta)$: $N_\tau$ geométrica, $P(N_\tau=k)=\frac\theta{\lambda+\theta}(\frac\lambda{\lambda+\theta})^k$.`,
        sim: r`Condicionar en $\tau$` }
    ]
  },
  {
    grupo: 'Juntar, separar, competir', mundo: 'mercado',
    cajas: [
      { id: 'c-pp-suma', rot: 'Ej. 4.3 · Prop. 4.5 · §9', nombre: 'Superposición', ref: 'prop-pp-suma', hot: true,
        hip: r`$N^1\sim\text{PP}(\lambda_1)$ y $N^2\sim\text{PP}(\lambda_2)$ independientes.`,
        tes: r`$N^1+N^2\sim\text{PP}(\lambda_1+\lambda_2)$. Cada evento es de $N^1$ con prob. $p=\frac{\lambda_1}{\lambda_1+\lambda_2}$, iid y ⟂ tiempos. Dado el total $n$: $N^1_t\sim\text{bin}(n,p)$.`,
        sim: r`$P(\text{primero de }1)=\frac{\lambda_1}{\lambda_1+\lambda_2}$` },
      { id: 'c-pp-marcas', rot: 'ej. 128–129', nombre: 'Adelgazamiento', ref: 'prop-pp-marcas', hot: true,
        hip: r`Cada evento es tipo 1 con prob. $p$, independientemente.`,
        tes: r`Tipo 1: $\text{PP}(\lambda p)$; tipo 2: $\text{PP}(\lambda(1-p))$; **independientes** entre sí.`,
        sim: r`$P(N^1_t=k,N^2_t=m)=\text{Poi}(\lambda pt)(k)\,\text{Poi}(\lambda(1-p)t)(m)$` },
      { id: 'c-pp-carrera', rot: 'ej. 118, 122', nombre: 'Carreras', ref: 'prop-pp-carrera',
        hip: r`Dos flujos independientes; metas $n$ y $m$.`,
        tes: r`$P(n\text{ de }1\text{ antes que }m\text{ de }2)=P(\text{bin}(n+m-1,p)\ge n)$. Lo del flujo 2 hasta la $n$-ésima del 1: binomial negativa.`,
        sim: r`Monedas iid de prob. $p=\frac{\lambda_1}{\lambda_1+\lambda_2}$` }
    ]
  },
  {
    grupo: 'Sabiendo el total', mundo: 'mercado',
    cajas: [
      { id: 'c-pp-binomial', rot: 'Prop. 4.4', nombre: 'Binomial hacia atrás', ref: 'prop-pp-binomial', hot: true,
        hip: r`$0\le s\le t$; se sabe $N_t=n$.`,
        tes: r`$N_s\mid(N_t=n)\sim\text{bin}(n,s/t)$; en un subintervalo de largo $\ell$, $\text{bin}(n,\ell/t)$. **Sin $\lambda$.**`,
        sim: r`$P(N_s=k\mid N_t=n)=\binom nk(\frac st)^k(1-\frac st)^{n-k}$` },
      { id: 'c-pp-uniformes', rot: 'Prop. 4.6 · §8 · ej. 132', nombre: 'Uniformes ordenadas', ref: 'prop-pp-uniformes', hot: true,
        hip: r`Se sabe $N_t=n$.`,
        tes: r`$(W_1,\dots,W_n)$ = orden de $n$ uniformes iid en $(0,t)$: densidad $n!/t^n$. $W_k/t\sim\text{beta}(k,n-k+1)$, $E(W_k\mid N_t=n)=\frac{kt}{n+1}$. Un solo salto: uniforme.`,
        sim: r`$E(W_k\mid N_t=n)=\frac{kt}{n+1}$` }
    ]
  },
  {
    grupo: 'Tres definiciones', mundo: 'mercado',
    cajas: [
      { id: 'c-pp-inf', rot: 'Def. 4.2 · Ej. 4.4', nombre: 'Infinitesimal', ref: 'def-pp-infinitesimal',
        hip: r`$N_0=0$, incrementos independientes y estacionarios.`,
        tes: r`$P(\text{uno en }h)=\lambda h+o(h)$, $P(\ge2\text{ en }h)=o(h)$. Da $p_0'=-\lambda p_0$, $p_n'=-\lambda p_n+\lambda p_{n-1}$ ⇒ Poisson$(\lambda t)$. Es la cadena con $q_{i,i+1}=\lambda$.`,
        sim: r`$p_n'=-\lambda p_n+\lambda p_{n-1}$` },
      { id: 'c-pp-equiv', rot: 'Def. 4.3 · Prop. 4.7', nombre: 'Por incrementos, y la equivalencia', ref: 'teo-pp-equivalencia', hot: true,
        hip: r`Trayectorias no decrecientes, $N_0=0$, incrementos independientes.`,
        tes: r`$N_{t+s}-N_s\sim\text{Poisson}(\lambda t)$ define el mismo proceso que las esperas $\exp(\lambda)$ y que la Def. 4.2. Para **demostrar** que algo es Poisson, se elige la más cómoda (casi siempre la 4.3).`,
        sim: r`$4.1\iff4.3\iff4.2$` }
    ]
  },
  {
    grupo: 'Generalizaciones', mundo: 'mercado',
    cajas: [
      { id: 'c-pp-nohomo', rot: 'Def. 4.4 · Prop. 4.8–4.10 · §10', nombre: 'No homogéneo', ref: 'def-pp-nohomo', hot: true,
        hip: r`Intensidad $\lambda(t)$; $\Lambda(t)=\int_0^t\lambda$.`,
        tes: r`$N_{t+s}-N_s\sim\text{Poisson}(\Lambda(t+s)-\Lambda(s))$, incrementos independientes **no** estacionarios. $f_{T_1}(t)=\lambda(t)e^{-\Lambda(t)}$; los $T_i$ no son iid. $N_{\Lambda^{-1}(\tau)}\sim\text{PP}(1)$.`,
        sim: r`$E(N_t)=\Lambda(t)$` },
      { id: 'c-pp-compuesto', rot: 'Def. 4.5 · Prop. 4.11 · §11', nombre: 'Compuesto', ref: 'prop-pp-compuesto', hot: true,
        hip: r`$X_t=\sum_{n\le N_t}Y_n$, $Y$ iid ⟂ $N$.`,
        tes: r`$E(X_t)=\lambda tE(Y)$; $\operatorname{Var}(X_t)=\lambda tE(Y^2)$; $\operatorname{Cov}(X_s,X_t)=\lambda E(Y^2)\min(s,t)$; $M_{X_t}(u)=e^{\lambda t(M_Y(u)-1)}$. $P(X_t=0)\ge e^{-\lambda t}$.`,
        sim: r`$\operatorname{Var}=\lambda t\,E(Y^2)$, no $\operatorname{Var}(Y)$` },
      { id: 'c-pp-mixto', rot: 'Def. 4.6 · Prop. 4.12', nombre: 'Mixto', ref: 'prop-pp-mixto', hot: true,
        hip: r`$X\mid\Lambda\sim\text{PP}(\Lambda)$, una sola $\Lambda$ al azar.`,
        tes: r`$E(X_t)=tE\Lambda$; $\operatorname{Var}(X_t)=tE\Lambda+t^2\operatorname{Var}\Lambda$; $\operatorname{Cov}(X_t,X_{t+s}-X_t)=st\operatorname{Var}\Lambda$; estacionario, **no** independiente. $\Lambda\sim\text{gama}$ ⇒ binomial negativa.`,
        sim: r`$P(X_t=n)=E\big[e^{-\Lambda t}\frac{(\Lambda t)^n}{n!}\big]$` },
      { id: 'c-pp-espacial', rot: '§12–§16 · extra', nombre: 'En el plano', ref: 'prop-pp-vecino',
        hip: r`$N(B)\sim\text{Poisson}(\lambda|B|)$, independientes en disjuntos.`,
        tes: r`Dado $N(A)=n$, puntos iid uniformes en $A$. $\hat\lambda=N(A)/|A|$. Distancia al más cercano: $R^2\sim\exp(\lambda\pi)$.`,
        sim: r`$P(R>r)=e^{-\lambda\pi r^2}$` }
    ]
  }
);

/** «Si piden → usa» del mercado. */
export const SI_PIDEN_MERCADO = [
  [r`$P(k$ eventos en un intervalo$)$`, r`[[caja:c-pp-poisson|Poisson]]: Poisson$(\lambda\cdot\text{largo})$.`],
  [r`Una probabilidad con **varios** tiempos ($P(N_1=a,N_3=b)$, $P(N_5=c\mid N_2=d)$)`, r`[[caja:c-pp-incr|Incrementos]]: reescribir con intervalos disjuntos y multiplicar.`],
  [r`«El $n$-ésimo evento ocurre antes de $t$», $E(W_n)$`, r`[[caja:c-pp-def|Contar es esperar]]: $\{W_n\le t\}=\{N_t\ge n\}$, gama$(n,\lambda)$.`],
  [r`«Ya esperó $s$ sin eventos…»`, r`[[caja:c-pp-reinicio|Reinicio]]: lo que falta es $\exp(\lambda)$.`],
  [r`El proceso evaluado en un tiempo aleatorio`, r`[[caja:c-pp-ntau|N en un tiempo aleatorio]]: condicionar en $\tau$.`],
  [r`Dos flujos independientes; «cuál llega primero»`, r`[[caja:c-pp-suma|Superposición]]: tasa suma; $\lambda_1/(\lambda_1+\lambda_2)$.`],
  [r`Eventos clasificados al azar (compras/ventas, tipos)`, r`[[caja:c-pp-marcas|Adelgazamiento]]: Poisson independientes.`],
  [r`«$n$ de un tipo antes que $m$ del otro»`, r`[[caja:c-pp-carrera|Carreras]]: binomial de $n+m-1$ monedas.`],
  [r`«Dado que hubo $n$ eventos hasta $t$…»`, r`[[caja:c-pp-binomial|Binomial]] o [[caja:c-pp-uniformes|uniformes ordenadas]]: $\lambda$ desaparece.`],
  [r`«Demuestre que … es un proceso de Poisson»`, r`[[caja:c-pp-equiv|Def. 4.3]] (o la [[caja:c-pp-inf|infinitesimal]]).`],
  [r`Una tasa que depende de la hora`, r`[[caja:c-pp-nohomo|No homogéneo]]: integrar $\lambda(t)$.`],
  [r`Monto total, «suma de un número aleatorio de montos»`, r`[[caja:c-pp-compuesto|Compuesto]]: $\lambda tE(Y)$, $\lambda tE(Y^2)$.`],
  [r`Varianza mayor que la media; un parámetro al azar`, r`[[caja:c-pp-mixto|Mixto]]: condicionar en $\Lambda$.`],
  [r`Distancia al punto más cercano en el plano`, r`[[caja:c-pp-espacial|En el plano]]: $R^2\sim\exp(\lambda\pi)$.`]
];

/* ------------------------------------------------------------ la mesa de riesgo: cadenas a tiempo continuo (cap. 5) */

CAJAS.push(
  {
    grupo: 'La cadena según Rincón', mundo: 'riesgo',
    cajas: [
      { id: 'c-r-def', rot: 'Def. 5.1', nombre: 'Cadena de Markov a tiempo continuo', ref: 'def-cmtc-rincon', hot: true,
        hip: r`Proceso de saltos en $S=\{0,1,\dots\}$, sin explosión.`,
        tes: r`Estancias $T_i\sim\exp(\lambda_i)$ independientes del destino; saltos $p_{ij}$ con $p_{ii}=0$. Determinada por la inicial, las $\lambda_i$ y las $p_{ij}$. ($\lambda_i=v_i$, $p_{ij}=r_{ij}$ del apunte.)`,
        sim: r`$T_i\sim\exp(\lambda_i),\ P=(p_{ij})$` },
      { id: 'c-r-ejemplos', rot: 'Ej. 5.1–5.3', nombre: 'Poisson, primera ocurrencia, dos estados', ref: 'ej-cmtc-ejemplos', hot: true,
        hip: r`Las tres cadenas del capítulo.`,
        tes: r`Primera ocurrencia (impago): $p_{00}(t)=e^{-\lambda t}$. Dos estados: $p_{00}(t)=\frac\mu{\lambda+\mu}+\frac\lambda{\lambda+\mu}e^{-(\lambda+\mu)t}$, $p_{10}(t)=\frac\mu{\lambda+\mu}(1-e^{-(\lambda+\mu)t})$.`,
        sim: r`$\pi=\big(\frac\mu{\lambda+\mu},\frac\lambda{\lambda+\mu}\big)$` },
      { id: 'c-r-ck', rot: 'Prop. 5.1–5.2', nombre: 'Primer salto y semigrupo', ref: 'prop-ck-rincon', hot: true,
        hip: r`$s,t\ge0$.`,
        tes: r`$p_{ij}(t)=\delta_{ij}e^{-\lambda_it}+\int_0^t\lambda_ie^{-\lambda_iu}\sum_{k\ne i}p_{ik}p_{kj}(t-u)du$. $P_{t+s}=P_tP_s$, $P_0=I$: la matriz a $n$ años es la potencia $n$ de la anual.`,
        sim: r`$P(t+s)=P(t)P(s)$` }
    ]
  },
  {
    grupo: 'El generador y Kolmogorov', mundo: 'riesgo',
    cajas: [
      { id: 'c-r-g', rot: 'Def. 5.2 · Prop. 5.3–5.5', nombre: 'Generador G', ref: 'def-generador-g', hot: true,
        hip: r`$g_{ij}=p_{ij}'(0)$.`,
        tes: r`$g_{ii}=-\lambda_i$, $g_{ij}=\lambda_ip_{ij}$; filas suman $0$; fila nula = absorbente. De vuelta: $\lambda_i=-g_{ii}$, $p_{ij}=-g_{ij}/g_{ii}$. Tiempos cortos: $p_{ij}(h)=g_{ij}h+o(h)$, $p_{ii}(h)=1+g_{ii}h+o(h)$.`,
        sim: r`$P(h)=I+hG+o(h)$` },
      { id: 'c-r-estimador', rot: 'Extra', nombre: 'Estimar G con datos', ref: 'extra-estimador',
        hip: r`Historias completas: $N_{ij}$ saltos $i\to j$, tiempo total $T_i$ en $i$.`,
        tes: r`$\hat g_{ij}=N_{ij}/T_i$ (máxima verosimilitud). Cuenta años-bono, no bonos al inicio del año.`,
        sim: r`$\hat g_{ij}=N_{ij}/T_i$` },
      { id: 'c-r-kolm', rot: '(5.8)–(5.10)', nombre: 'Retrospectiva y prospectiva', ref: 'teo-retrospectiva', hot: true,
        hip: r`Generador $G$.`,
        tes: r`Retrospectiva $P'=GP$ (vale siempre; se mueve el **primer** índice: $p_{ij}'=\sum_kg_{ik}p_{kj}$). Prospectiva $P'=PG$ (con $S$ finito o hipótesis extra; se mueve el **segundo**: $p_{ij}'=\sum_kp_{ik}g_{kj}$).`,
        sim: r`$P'=GP,\quad P'=PG$` }
    ]
  },
  {
    grupo: 'Nacimiento y muerte', mundo: 'riesgo',
    cajas: [
      { id: 'c-r-nym', rot: '§5.4 · (5.11)', nombre: 'Nacimiento y muerte', ref: 'def-nym', hot: true,
        hip: r`Tasas $\lambda_i$ (sube) y $\mu_i$ (baja), $\mu_0=0$.`,
        tes: r`Estancia $\exp(\lambda_i+\mu_i)$; sube con $\frac{\lambda_i}{\lambda_i+\mu_i}$, baja con $\frac{\mu_i}{\lambda_i+\mu_i}$. Retro: $p_{ij}'=\lambda_ip_{i+1,j}+\mu_ip_{i-1,j}-(\lambda_i+\mu_i)p_{ij}$. Pro: $p_{ij}'=\lambda_{j-1}p_{i,j-1}+\mu_{j+1}p_{i,j+1}-(\lambda_j+\mu_j)p_{ij}$.`,
        sim: r`$G$ tridiagonal` },
      { id: 'c-r-balance', rot: 'Extra', nombre: 'Equilibrio por vecinos', ref: 'prop-nym-pi', hot: true,
        hip: r`N y M con $\sum_n\rho_n<\infty$.`,
        tes: r`$\pi_n\lambda_n=\pi_{n+1}\mu_{n+1}$; $\pi_n\propto\rho_n=\frac{\lambda_0\cdots\lambda_{n-1}}{\mu_1\cdots\mu_n}$. M/M/1: $\pi_n=(1-\rho)\rho^n$, media $\rho/(1-\rho)$, $P(X\ge n)=\rho^n$; sin equilibrio si $\rho\ge1$.`,
        sim: r`$\pi_n=(1-\rho)\rho^n$` },
      { id: 'c-r-yule', rot: 'Prop. 5.6–5.7 · ej. 148', nombre: 'Nacimiento puro y Yule', ref: 'prop-yule', hot: true,
        hip: r`$\mu_i=0$; Yule: $\lambda_n=\lambda n$, $X_0=k$.`,
        tes: r`$p_{0n}(t)=\lambda_{n-1}e^{-\lambda_nt}\int_0^te^{\lambda_ns}p_{0,n-1}(s)ds$. Yule: $p_{kn}(t)=\binom{n-1}{n-k}e^{-\lambda kt}(1-e^{-\lambda t})^{n-k}$; $E=ke^{\lambda t}$, $\operatorname{Var}=ke^{2\lambda t}(1-e^{-\lambda t})$. Tiempo hasta $N$: $\sum_{n<N}1/\lambda_n$.`,
        sim: r`$E(X_t)=ke^{\lambda t}$` },
      { id: 'c-r-muerte', rot: 'ej. 149', nombre: 'Muerte pura', ref: 'prop-muerte-pura',
        hip: r`$X_0=N$, tasas $\mu_k$.`,
        tes: r`Extinción $\tau=\sum T_k$, $T_k\sim\exp(\mu_k)$; área media $\sum_kk/\mu_k$. Con $\mu_k=k\mu$: primer impago $\exp(N\mu)$, $E(\tau)=\frac1\mu\sum\frac1k$, área $N/\mu$.`,
        sim: r`$E\int_0^\tau X=\sum k/\mu_k$` }
    ]
  },
  {
    grupo: 'Clases, absorción y equilibrio', mundo: 'riesgo',
    cajas: [
      { id: 'c-r-clases', rot: '§5.5', nombre: 'Clases y recurrencia', ref: 'def-primera-visita',
        hip: r`$\tau_{ij}=\inf\{t>0:X_t=j\}$.`,
        tes: r`$i\leftrightarrow j$: clases; irreducible si hay una. Transitorio: tiempos en $i$ acotados; recurrente positivo si $E\tau_i<\infty$, nulo si $=\infty$. Sin periodicidad.`,
        sim: r`$\mu_{ij}=E(\tau_{ij})$` },
      { id: 'c-r-primer-paso', rot: 'Extra', nombre: 'Primer salto', ref: 'prop-primer-paso', hot: true,
        hip: r`Llegar a $A$ (o antes a $A$ que a $B$).`,
        tes: r`$m_i=\frac1{\lambda_i}+\sum_kp_{ik}m_k$ ($m_A=0$); $h_i=\sum_kp_{ik}h_k$ ($h_A=1$, $h_B=0$). Equivale a $\sum_kg_{ik}m_k=-1$.`,
        sim: r`$m_i=\frac1{\lambda_i}+\sum_kp_{ik}m_k$` },
      { id: 'c-r-pi', rot: 'Prop. 5.8 · ej. 143', nombre: 'Estacionaria', ref: 'prop-estacionaria-g', hot: true,
        hip: r`$S$ finito, irreducible.`,
        tes: r`$\pi P(t)=\pi\ \forall t\iff\pi G=0$, $\sum\pi=1$. Fracción del tiempo en $j\to\pi_j$. Tasa de entradas a $j$ a la larga: $\sum_{i\ne j}\pi_ig_{ij}=\pi_j\lambda_j$.`,
        sim: r`$\pi G=0$` },
      { id: 'c-r-saltos', rot: '§5.5 · Extra', nombre: 'Cadena de saltos contra tiempo', ref: 'prop-saltos-tiempo',
        hip: r`$\psi=\psi P$ (cadena de saltos).`,
        tes: r`$\pi_j\propto\psi_j/\lambda_j$: los saltos se reparten según $\psi$, el tiempo según $\psi$ por la estancia media. Iguales solo si todas las $\lambda_j$ son iguales.`,
        sim: r`$\pi_j\propto\psi_j/\lambda_j$` }
    ]
  }
);

/** «Si piden → usa» de la mesa de riesgo (la I3). */
export const SI_PIDEN_RIESGO = [
  [r`«Defina la cadena», «describa con $(\lambda_i,p_{ij})$»`, r`[[caja:c-r-def|Def. 5.1]]: cada cosa que puede pasar, su tasa; $\lambda_i$ = suma; $p_{ij}$ = tasa a $j$ / $\lambda_i$.`],
  [r`Escribir $G$ o leer $\lambda_i$, $p_{ij}$ desde $G$`, r`[[caja:c-r-g|Generador]]: $g_{ij}=\lambda_ip_{ij}$, $g_{ii}=-\lambda_i$, filas $0$.`],
  [r`$P(\text{cambiar de estado en un día, un mes})$`, r`[[caja:c-r-g|Tiempos cortos]]: $g_{ij}h$.`],
  [r`Matriz a varios años desde la anual`, r`[[caja:c-r-ck|Semigrupo]]: $P(n)=P(1)^n$.`],
  [r`«Escriba las ecuaciones de Kolmogorov»`, r`[[caja:c-r-kolm|Retro/pro]]: $P'=GP$ (primer índice) y $P'=PG$ (segundo).`],
  [r`$P(t)$ de dos estados, o «dentro de $t$ años»`, r`[[caja:c-r-ejemplos|Dos estados]]: equilibrio + $e^{-(\lambda+\mu)t}$.`],
  [r`Inventarios, colas, poblaciones que suben y bajan de a uno`, r`[[caja:c-r-nym|Nacimiento y muerte]] y [[caja:c-r-balance|equilibrio por vecinos]].`],
  [r`Contagio, crecimiento proporcional al tamaño`, r`[[caja:c-r-yule|Yule]]: $ke^{\lambda t}$, binomial negativa.`],
  [r`Cartera que se extingue, área bajo la trayectoria`, r`[[caja:c-r-muerte|Muerte pura]]: $\sum k/\mu_k$.`],
  [r`«Tiempo esperado hasta…», «probabilidad de llegar a… antes que…»`, r`[[caja:c-r-primer-paso|Primer salto]]: un sistema lineal.`],
  [r`«A la larga», «fracción del tiempo»`, r`[[caja:c-r-pi|Estacionaria]]: $\pi G=0$.`],
  [r`Fracción de los **saltos** contra fracción del **tiempo**`, r`[[caja:c-r-saltos|Cadena de saltos]]: $\pi_j\propto\psi_j/\lambda_j$.`],
  [r`Estimar tasas de migración con datos`, r`[[caja:c-r-estimador|Estimador]]: $N_{ij}/T_i$.`]
];

/** «Si piden → usa»: la señal del enunciado y la caja que la resuelve. */
export const SI_PIDEN = [
  [r`Modelar un escenario («defina $X_t$, $S$, $v_i$, $r_{ij}$, $Q$»)`, r`[[caja:c-relojes|Relojes]]: cada cosa que puede pasar, su tasa; $v_i$ = suma; $r_{ij}$ = tasa a $j$ / $v_i$.`],
  [r`«Verifique que $Q$ es un generador»`, r`[[caja:c-filas|Leer Q]]: fuera de la diagonal $\ge0$ y cada fila suma $0$.`],
  [r`Obtener $v_i$ y $r_{ij}$ desde $Q$`, r`[[caja:c-filas|Leer Q]]: $v_i=-q_{ii}$, $r_{ij}=q_{ij}/v_i$.`],
  [r`«Identifique el estado absorbente»`, r`[[caja:c-expo|Permanencia]]: la fila de ceros, $v_i=0$.`],
  [r`$P(T_i>t)$`, r`[[caja:c-expo|Permanencia]]: $e^{-v_it}$.`],
  [r`Probabilidad de que los primeros saltos sean un camino`, r`[[caja:c-saltos|Par (v, r)]]: producto de las $r$.`],
  [r`Tiempo esperado de un camino dado`, r`[[caja:c-saltos|Par (v, r)]]: destino ⟂ espera ⇒ $\sum1/v_i$.`],
  [r`$P(X_h=j\mid X_0=i)$ con $h$ pequeño`, r`[[caja:c-h|Tiempos cortos]]: $q_{ij}h$ si $j\ne i$; $1-v_ih$ si $j=i$.`],
  [r`Una ecuación diferencial para $p_{ij}(t)$`, r`[[caja:c-kolm|Kolmogorov]]: backward (Q a la izquierda) o forward.`],
  [r`$\PP(t)$ explícita`, r`[[caja:c-expm|Exponencial]] o [[caja:c-dos|dos estados]].`],
  [r`$\lim_{t\to\infty}\PP(t)$ o «fracción del tiempo a la larga»`, r`[[caja:c-pi|Estacionaria]]: $\pi Q=0$, $\sum\pi=1$.`]
];

export function caja(id) {
  for (const g of CAJAS) for (const c of g.cajas) if (c.id === id) return c;
  return null;
}

/** Cada mundo con su tabla. */
export const SI_PIDEN_DE = { cadena: SI_PIDEN, mercado: SI_PIDEN_MERCADO, riesgo: SI_PIDEN_RIESGO };
