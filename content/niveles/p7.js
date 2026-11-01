/* ============================================================
   content/niveles/p7.js — Tick 7 · Saltos de tamaño aleatorio
   (Rincón §4.4: Def. 4.5, Prop. 4.11, ej. 135–138;
    Alegría, «El proceso de Poisson» §11)
   ============================================================ */

const r = String.raw;

export default {
  id: 'p7',
  mundo: 'mercado',
  num: 7,
  titulo: 'Saltos de tamaño aleatorio',
  corto: 'Poisson compuesto',
  bajada: r`Cuántos siniestros hubo, y cuánto costó cada uno. El monto total es una suma con un número aleatorio de sumandos: el Poisson compuesto, la pieza de base de seguros, riesgo operacional y saltos de precios.`,
  vineta: 'saltos-grandes',
  apunte: 'Poisson §11',
  rincon: '§4.4, pp. 132–133',
  bloques: [
    { t: 'h', txt: 'Sumar montos' },
    {
      t: 'p', fuente: 'Alegría · Poisson §11',
      md: r`La generalización consiste en que ahora los saltos ya no son necesariamente unitarios.`
    },
    {
      t: 'res', id: 'def-pp-compuesto', kind: 'def', rot: 'Def. 4.5 · §11', nombre: 'Proceso de Poisson compuesto', hot: true,
      hip: r`$\{N_t\}$ de Poisson$(\lambda)$; $Y_1,Y_2,\dots$ iid e independientes del proceso.`,
      tes: r`$$X_t=\sum_{n=1}^{N_t}Y_n\qquad(X_t=0\text{ si }N_t=0).$$
$X_t$ es una suma con un número aleatorio de sumandos. Si las $Y_n$ valen siempre $1$, se recupera el Poisson.`,
      sim: r`$X_t=\sum_{n=1}^{N_t}Y_n$`,
      idea: r`**Frecuencia** (cuántos: $N_t$) por **severidad** (cuánto cada uno: $Y_n$).`,
      rincon: [r`Rincón usa $Y_0=0$ y escribe la suma desde $n=0$; es lo mismo. Si las $Y_n$ toman valores en $\{1,2,\dots\}$, lo llama **proceso de Poisson generalizado**.`]
    },
    {
      t: 'res', id: 'prop-pp-compuesto', kind: 'prop', rot: 'Prop. 4.11 · §11', nombre: 'Media, varianza, covarianza y generadora', hot: true,
      hip: r`$X_t$ compuesto; $E(Y_1^2)<\infty$; $M_Y(u)=E(e^{uY_1})$ donde exista.`,
      tes: r`1. Incrementos independientes y estacionarios.
2. $E(X_t)=\lambda t\,E(Y)$.
3. $\operatorname{Var}(X_t)=\lambda t\,E(Y^2)$.
4. $\operatorname{Cov}(X_s,X_t)=\lambda E(Y^2)\min(s,t)$.
5. $M_{X_t}(u)=E(e^{uX_t})=\exp\big(\lambda t\,(M_Y(u)-1)\big)$.`,
      sim: r`$E=\lambda t\,E(Y),\quad\operatorname{Var}=\lambda t\,E(Y^2)$`,
      idea: r`Condicionar en $N_t$: dado $N_t=n$, $X_t$ es una suma de $n$ iid.`,
      origen: 'nuestra',
      demo: [
        { md: r`Dado $N_t=n$, $X_t=Y_1+\cdots+Y_n$ con las $Y$ independientes de $N_t$: $E(X_t\mid N_t)=N_tE(Y)$ y $\operatorname{Var}(X_t\mid N_t)=N_t\operatorname{Var}(Y)$.`, por: 'condicionar en el número' },
        { md: r`$E(X_t)=E(N_t)E(Y)=\lambda tE(Y)$.`, por: 'esperanza total (identidad de Wald)' },
        { md: r`$\operatorname{Var}(X_t)=E(N_t)\operatorname{Var}(Y)+\operatorname{Var}(N_t)E(Y)^2=\lambda t\big(\operatorname{Var}(Y)+E(Y)^2\big)=\lambda tE(Y^2)$.`, por: r`varianza total, con $E(N)=\operatorname{Var}(N)$` },
        { md: r`$E(e^{uX_t}\mid N_t=n)=M_Y(u)^n$, así que $M_{X_t}(u)=\sum_ne^{-\lambda t}\frac{(\lambda t)^n}{n!}M_Y(u)^n=e^{-\lambda t}e^{\lambda tM_Y(u)}$.`, por: 'serie de la exponencial' },
        { md: r`Los incrementos: $X_t-X_s$ es la suma de las $Y$ de los eventos en $(s,t]$, que dependen solo de ese tramo del proceso y de marcas propias. Con $s\le t$, $\operatorname{Cov}(X_s,X_t)=\operatorname{Var}(X_s)=\lambda sE(Y^2)$.`, por: 'incrementos independientes' }
      ],
      rincon: [r`Rincón da la proposición sin demostración y la deja como ej. 135: «estos resultados se obtienen condicionando sobre el valor de $N_t$».`]
    },
    {
      t: 'nota', tono: 'trampa', titulo: 'La varianza lleva el segundo momento',
      md: r`$\operatorname{Var}(X_t)=\lambda t\,E(Y^2)$, **no** $\lambda t\operatorname{Var}(Y)$ ni $\lambda t\,E(Y)^2$. Hay dos fuentes de incertidumbre —cuántos y cuánto— y $E(Y^2)=\operatorname{Var}(Y)+E(Y)^2$ las junta.`
    },
    {
      t: 'reto', id: 'p7-predice', tipo: 'opcion', valor: 5,
      md: r`**Predice.** Dos aseguradoras esperan pagar lo mismo al año, $\lambda E(Y)=100$. La primera tiene muchos siniestros chicos ($\lambda=100$, $Y\equiv1$); la segunda, pocos y grandes ($\lambda=1$, $Y\equiv100$). ¿Cuál tiene el monto anual más **incierto**?`,
      opciones: ['La de pocos y grandes', 'La de muchos y chicos', 'Igual: misma media'],
      correcta: 0,
      porque: r`$\operatorname{Var}=\lambda E(Y^2)$: $100\cdot1=100$ contra $1\cdot10\,000=10\,000$. Diez veces más desviación estándar con la misma media. Por eso a las catástrofes se las **reasegura**.`
    },
    {
      t: 'fig', fig: 'compuesto', id: 'fig-compuesto', corto: 'Compuesto',
      titulo: r`El monto acumulado: un Poisson con saltos de tamaño al azar`,
      uso: r`Elige la severidad (constante, exponencial o con cola pesada) y la frecuencia $\lambda$; simula 400 años.`,
      md: r`Arriba, unas trayectorias de $X_t$: escalones de altura $Y_n$ en los instantes del Poisson. La banda es $E(X_t)\pm2\sqrt{\operatorname{Var}(X_t)}$ con las fórmulas de la Prop. 4.11. Las lecturas comparan la media y la varianza de los 400 años simulados con $\lambda tE(Y)$ y $\lambda tE(Y^2)$. Con cola pesada la media converge lento: unos pocos saltos enormes dominan.`
    },
    {
      t: 'res', id: 'prop-pp-compuesto-casos', kind: 'prop', rot: 'Rincón ej. 136–138', nombre: 'Tres casos que se pueden escribir',
      hip: r`$X_t$ compuesto de parámetro $\lambda$.`,
      tes: r`- $Y\sim\text{Ber}(p)$: $X_t$ es un proceso de Poisson de parámetro $\lambda p$ (es el adelgazamiento del tick 3).
- $Y\equiv k$: $X_t=kN_t$, con $P(X_t=kn)=e^{-\lambda t}(\lambda t)^n/n!$.
- $Y\sim\exp(\mu)$: $P(X_t=0)=e^{-\lambda t}$ (un **átomo** en cero) y, para $x>0$,
$$f_{X_t}(x)=\sum_{n\ge1}e^{-\lambda t}\frac{(\lambda t)^n}{n!}\,\frac{\mu^nx^{n-1}}{(n-1)!}e^{-\mu x}.$$`,
      sim: r`$P(X_t=0)=P(N_t=0)=e^{-\lambda t}$`,
      origen: 'nuestra',
      demo: [
        { md: r`Bernoulli: $M_{X_t}(u)=\exp(\lambda t(1-p+pe^u-1))=\exp(\lambda pt(e^u-1))$, la generadora de un $\text{Poisson}(\lambda pt)$; los incrementos independientes vienen de la Prop. 4.11.`, por: 'generadora' },
        { md: r`Exponencial: dado $N_t=n\ge1$, la suma de $n$ exponenciales $(\mu)$ es $\text{gama}(n,\mu)$; se pondera por $P(N_t=n)$. Si $N_t=0$, $X_t=0$.`, por: 'probabilidad total' }
      ]
    },
    {
      t: 'tabla', titulo: 'El Poisson compuesto en finanzas',
      cols: ['Modelo', 'Frecuencia $N_t$', 'Severidad $Y_n$'],
      filas: [
        ['Riesgo de una aseguradora (Cramér–Lundberg, 1903–1930)', 'siniestros', 'monto de cada reclamación'],
        ['Riesgo operacional (Basilea, enfoque de distribución de pérdidas)', 'eventos de pérdida: fraudes, fallas, errores', 'pérdida de cada evento, de cola pesada'],
        ['Saltos en precios (Merton, 1976)', 'noticias o crisis', r`salto del log-precio, $Y\sim N(m,s^2)$`],
        ['Un error de un algoritmo (el jefe de Knight Capital)', 'ejecuciones erróneas', 'pérdida de cada ejecución']
      ]
    },
    {
      t: 'nota', tono: 'idea', titulo: 'Merton y el lunes negro',
      md: r`El 19 de octubre de 1987 el Dow Jones cayó un $22{,}6\,\%$ en un solo día. Con una volatilidad diaria del orden de $1\,\%$, un modelo normal le asigna a eso una probabilidad absurdamente pequeña: más de $20$ desviaciones estándar. Merton (1976) agregó al movimiento browniano un Poisson compuesto de saltos: con $\lambda$ de un salto grande cada varios años, una caída así deja de ser imposible. La generadora de la Prop. 4.11 es la que permite ajustar la deriva para que el modelo no tenga «almuerzo gratis».`
    },
    { t: 'jefe', jefe: 'j-knight' },
    { t: 'jefe', jefe: 'j-catbond' },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'p',
      md: r`Una aseguradora recibe siniestros a tasa $\lambda=50$ por año; cada monto tiene media $2$ y desviación estándar $3$ (en millones), independientes.`
    },
    {
      t: 'reto', id: 'p7-d1', tipo: 'numero', unidad: 'millones',
      md: r`¿Cuánto espera pagar en un año?`,
      respuesta: 100,
      porque: r`$E(X_1)=\lambda E(Y)=50\cdot2=100$.`
    },
    {
      t: 'reto', id: 'p7-d2', tipo: 'numero', unidad: r`millones$^2$`,
      md: r`¿Cuánto vale $\operatorname{Var}(X_1)$?`,
      respuesta: 650,
      trampas: [
        { valor: 450, md: r`Usaste $\operatorname{Var}(Y)=9$. Va el **segundo momento**: $E(Y^2)=9+4$.` },
        { valor: 200, md: r`Usaste $E(Y)^2=4$. Va $E(Y^2)=\operatorname{Var}(Y)+E(Y)^2=13$.` }
      ],
      porque: r`$\lambda E(Y^2)=50(3^2+2^2)=50\cdot13=650$.`
    },
    {
      t: 'reto', id: 'p7-d3', tipo: 'numero', unidad: r`millones$^2$`,
      md: r`¿Cuánto vale $\operatorname{Cov}(X_1,X_3)$?`,
      respuesta: 650,
      porque: r`$\lambda E(Y^2)\min(1,3)=650$: lo común es el primer año.`
    },
    {
      t: 'reto', id: 'p7-d4', tipo: 'numero',
      md: r`(Rincón, ej. 136.) Con $\lambda=10$ y $Y\sim\text{Ber}(0{,}2)$, ¿cuánto vale $P(X_1=0)$?`,
      respuesta: Math.exp(-2),
      trampas: [{ valor: Math.exp(-10), md: r`Esa es $P(N_1=0)$. Pero $X_1=0$ también si todos los eventos tienen $Y=0$: $X$ es Poisson de parámetro $\lambda p$.` }],
      porque: r`$X$ es Poisson de parámetro $\lambda p=2$: $P(X_1=0)=e^{-2}\approx0{,}1353$.`
    },
    {
      t: 'reto', id: 'p7-d5', tipo: 'numero',
      md: r`(Rincón, ej. 138.) Con $\lambda=2$ y $Y\equiv3$, ¿cuánto vale $P(X_1=6)$?`,
      respuesta: 2 * Math.exp(-2),
      porque: r`$X_1=6\iff N_1=2$: $e^{-2}2^2/2!=2e^{-2}\approx0{,}2707$.`
    },
    {
      t: 'reto', id: 'p7-d6', tipo: 'numero',
      md: r`(Rincón, ej. 137.) Con $\lambda=3$ y $Y\sim\exp(\mu)$, ¿cuánto vale $P(X_1=0)$?`,
      respuesta: Math.exp(-3), tol: 5e-4,
      porque: r`Las exponenciales son positivas: $X_1=0$ solo si no hubo eventos, $e^{-3}\approx0{,}0498$. Es un átomo: $X_1$ no es continua.`
    },
    {
      t: 'reto', id: 'p7-d7', tipo: 'numero',
      md: r`Merton: saltos del log-precio a tasa $\lambda=0{,}5$ por año, cada uno $N(-0{,}1;\ 0{,}15^2)$. ¿Cuánto vale la varianza de la parte de saltos en un año?`,
      respuesta: 0.5 * (0.0225 + 0.01), tol: 2e-4,
      trampas: [{ valor: 0.5 * 0.0225, md: r`Faltó el cuadrado de la media del salto: $E(Y^2)=0{,}15^2+0{,}1^2$.` }],
      porque: r`$\lambda E(Y^2)=0{,}5(0{,}0225+0{,}01)=0{,}01625$, una desviación estándar de $\approx12{,}7\,\%$ al año solo por saltos.`
    }
  ]
};
