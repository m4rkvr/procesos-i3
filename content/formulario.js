/* ============================================================
   content/formulario.js — el formulario del control, en cajas

   Las cajas de la serie: rótulo, Hip., Tesis y Símb. (lo que se copia),
   con un enlace al resultado de la materia de donde sale (`ref`). Las ★
   son las que el Control 3 usa seguro. «Tapar» deja el rótulo y las
   hipótesis para recitar la tesis.
   ============================================================ */

const r = String.raw;

export const CAJAS = [
  {
    grupo: 'Qué es una cadena',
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
    grupo: 'Cuándo y adónde salta',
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
    grupo: 'El generador',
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
    grupo: 'Kolmogorov, la solución y el equilibrio',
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
