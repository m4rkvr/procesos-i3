/* ============================================================
   content/jefes-mercado.js — los jefes del mundo 2: el mercado

   Dos son ejercicios de libro, con su enunciado tal cual: el del apunte
   de Poisson de Alegría (la central, aquí «la mesa») y el ej. 103 de
   Rincón. Los otros ocho son CASOS REALES de las finanzas, convertidos
   en ejercicios de prueba: la cifra del caso está en `contexto` (con su
   fuente, redondeada) y el modelo, que es nuestro y estilizado, en el
   enunciado. Cada respuesta se recalcula en pruebas/probar_modelos.mjs
   (y las delicadas, también por simulación).
   ============================================================ */

const r = String.raw;

const fact = n => { let f = 1; for (let k = 2; k <= n; k++) f *= k; return f; };
const pois = (k, m) => Math.exp(-m) * Math.pow(m, k) / fact(k);
const acum = (k, m) => { let s = 0; for (let j = 0; j <= k; j++) s += pois(j, m); return s; };

export const JEFES_MERCADO = [
  /* -------------------------------------------------- el ejercicio del apunte */
  {
    id: 'j-mesa',
    mundo: 'mercado',
    nombre: 'La mesa de llamadas',
    fuente: 'Alegría · Poisson, ejercicio «para resolver en clase»',
    estrella: true,
    resumen: r`El ejercicio del apunte de Poisson: llamadas a $\lambda=3$ por minuto. En una mesa de dinero, cada llamada es un cliente que quiere operar.`,
    enunciado: r`Las llamadas a una central telefónica llegan de acuerdo con un proceso de Poisson de parámetro $\lambda=3$ llamadas por minuto.

- Calcule la probabilidad de que en un minuto no se reciba ninguna llamada, y la probabilidad de que se reciban exactamente dos.
- Calcule la probabilidad de que el tiempo de espera hasta la primera llamada supere los dos minutos.
- Suponga que en los primeros cinco minutos se recibieron $10$ llamadas. ¿Cuál es la probabilidad de que en los siguientes tres minutos se reciban exactamente $8$?`,
    estrategia: r`Tres herramientas, una por punto: [[prop-pp-poisson|$N_t\sim\text{Poisson}(\lambda t)$]], [[prop-pp-gama|$\{T_1>t\}=\{N_t=0\}$]] y [[prop-pp-incrementos|incrementos independientes]]. En el último, pregúntate si las $10$ llamadas importan.`,
    fases: [
      {
        id: 'j-mesa/f1', tipo: 'numero',
        md: r`¿Probabilidad de que en un minuto no se reciba ninguna llamada?`,
        respuesta: Math.exp(-3), tol: 2e-4,
        trampas: [{ valor: 1 - Math.exp(-3), md: r`Esa es la de recibir **al menos una**.` }],
        porque: r`$N_1\sim\text{Poisson}(3)$: $P(N_1=0)=e^{-3}\approx0{,}0498$.`
      },
      {
        id: 'j-mesa/f2', tipo: 'numero',
        md: r`¿Probabilidad de exactamente dos llamadas en un minuto?`,
        respuesta: 4.5 * Math.exp(-3),
        trampas: [{ valor: 9 * Math.exp(-3), md: r`Falta dividir por $2!$.` }],
        porque: r`$P(N_1=2)=e^{-3}\frac{3^2}{2!}=\frac92e^{-3}\approx0{,}2240$.`
      },
      {
        id: 'j-mesa/f3', tipo: 'numero',
        md: r`¿Probabilidad de que la espera hasta la primera llamada supere los dos minutos?`,
        respuesta: Math.exp(-6), tol: 1e-4,
        trampas: [{ valor: Math.exp(-2 / 3), md: r`Usaste la **media** $1/3$ como si fuera la tasa. $T_1\sim\exp(3)$: $e^{-3\cdot2}$.` }],
        porque: r`$P(T_1>2)=P(N_2=0)=e^{-6}\approx0{,}00248$.`
      },
      {
        id: 'j-mesa/f4', tipo: 'opcion',
        md: r`En los primeros cinco minutos hubo $10$ llamadas. ¿Qué papel juegan esas $10$ en el último punto?`,
        opciones: [
          { md: r`Ninguno: $N_8-N_5$ es independiente de $N_5$` },
          { md: r`Hay que condicionar: $P(N_8=18\mid N_5=10)=P(N_8=18)/P(N_5=10)$`, no: r`Eso no es una probabilidad condicional (y el cociente puede pasar de $1$). Por incrementos independientes la condición se cae.` },
          { md: r`Indican que la tasa real es $2$ por minuto`, no: r`La tasa es dato: $\lambda=3$. Las $10$ llamadas son un resultado posible, no una nueva estimación.` },
          { md: r`Hay que usar la binomial de las uniformes ordenadas`, no: r`Eso es para condicionar **hacia atrás** (en el total al final). Aquí se pregunta por el futuro.` }
        ],
        correcta: 0,
        porque: r`$\{N_5=10\}$ depende de $[0,5]$ y $N_8-N_5$ de $(5,8]$: independientes. La condición no cambia nada.`
      },
      {
        id: 'j-mesa/f5', tipo: 'numero',
        md: r`¿Probabilidad de exactamente $8$ llamadas en los tres minutos siguientes?`,
        respuesta: pois(8, 9),
        trampas: [{ valor: pois(8, 24), md: r`Usaste $N_8\sim\text{Poisson}(24)$. Son tres minutos: $\lambda\cdot3=9$.` }],
        porque: r`$P(N_8-N_5=8)=e^{-9}\frac{9^8}{8!}\approx0{,}1318$.`
      },
      {
        id: 'j-mesa/bonus', tipo: 'numero', bonus: true,
        md: r`**Bonus.** ¿Cuánto vale $E(W_{10})$, el instante esperado de la décima llamada, en minutos?`,
        respuesta: 10 / 3,
        porque: r`$W_{10}\sim\text{gama}(10,3)$: $E(W_{10})=10/3\approx3{,}33$ minutos.`
      }
    ],
    desarrollo: [
      { md: r`$N_1\sim\text{Poisson}(3)$: $P(N_1=0)=e^{-3}\approx0{,}0498$ y $P(N_1=2)=e^{-3}\frac{3^2}{2!}=\frac92e^{-3}\approx0{,}2240$.`, por: 'Prop. 4.1' },
      { md: r`$\{T_1>2\}=\{N_2=0\}$ y $N_2\sim\text{Poisson}(6)$: $P(T_1>2)=e^{-6}\approx0{,}0025$. (O directo: $T_1\sim\exp(3)$.)`, por: 'esperas ⇔ conteos' },
      { md: r`$P(N_8-N_5=8\mid N_5=10)=P(N_8-N_5=8)$, por independencia de los incrementos sobre $[0,5]$ y $(5,8]$.`, por: 'incrementos independientes' },
      { md: r`$N_8-N_5\sim\text{Poisson}(3\cdot3)$: $P=e^{-9}\frac{9^8}{8!}\approx0{,}1318$.`, por: 'incrementos estacionarios' }
    ],
    compacto: r`$N_t\sim\text{Poisson}(3t)$.

- $P(N_1=0)=e^{-3}\approx0{,}0498$; $P(N_1=2)=\frac{9}{2}e^{-3}\approx0{,}2240$.
- $P(T_1>2)=P(N_2=0)=e^{-6}\approx0{,}0025$.
- Incrementos independientes y estacionarios: $P(N_8-N_5=8\mid N_5=10)=P(N_3=8)=e^{-9}\frac{9^8}{8!}\approx0{,}1318$.`,
    trampas: [
      r`Usar $1/3$ (la media) como tasa en $P(T_1>2)$.`,
      r`Arrastrar las $10$ llamadas a la cuenta: no decir **por qué** se cae la condición (incrementos independientes) cuesta el punto.`,
      r`Usar $N_8\sim\text{Poisson}(24)$ en vez del incremento de largo $3$.`
    ]
  },

  /* -------------------------------------------------- Rincón 103 */
  {
    id: 'j-ventanilla',
    mundo: 'mercado',
    nombre: 'La ventanilla',
    fuente: 'Rincón · ej. 103',
    resumen: r`Seis probabilidades de un Poisson$(4)$: hacia adelante, hacia atrás, conjuntas y condicionales. Cambia «clientes de una tienda» por «órdenes que llegan a la ventanilla de un exchange».`,
    enunciado: r`Los clientes de una tienda entran al establecimiento de acuerdo a un proceso de Poisson $\{X_t:t\ge0\}$ de parámetro $\lambda=4$. Calcule:

a) $P(X_2=1)$. \
b) $P(X_1=3,\ X_2=6)$. \
c) $P(X_1=0\mid X_3=4)$. \
d) $P(X_2=4\mid X_1=2)$. \
e) $P(X_2\le3)$. \
f) $P(X_1\ge4\mid X_1\ge2)$.`,
    estrategia: r`Clasifica cada una: ¿un solo tiempo (Poisson directo)?, ¿varios tiempos hacia adelante ([[prop-pp-incrementos|incrementos]])?, ¿condicionar en el total al final ([[prop-pp-binomial|binomial]])?, ¿un condicional sobre el **mismo** $X_1$ (definición de condicional)?`,
    fases: [
      {
        id: 'j-ventanilla/fa', tipo: 'numero', etq: r`a) $P(X_2=1)$`,
        md: r`a) $P(X_2=1)$.`,
        respuesta: pois(1, 8), tol: 2e-5,
        trampas: [{ valor: pois(1, 4), md: r`Esa es $P(X_1=1)$. En $t=2$ la media es $\lambda t=8$.` }],
        porque: r`$X_2\sim\text{Poisson}(8)$: $8e^{-8}\approx0{,}00268$.`
      },
      {
        id: 'j-ventanilla/fb', tipo: 'numero', etq: r`b) $P(X_1=3,X_2=6)$`,
        md: r`b) $P(X_1=3,\ X_2=6)$.`,
        respuesta: pois(3, 4) * pois(3, 4), tol: 1e-4,
        trampas: [{ valor: pois(3, 4) * pois(6, 8), md: r`$X_1$ y $X_2$ no son independientes. Usa el incremento: $X_2-X_1=3$.` }],
        porque: r`$P(X_1=3)P(X_2-X_1=3)=\big(e^{-4}\frac{4^3}{3!}\big)^2\approx0{,}1954^2\approx0{,}0382$.`
      },
      {
        id: 'j-ventanilla/fc', tipo: 'numero', etq: r`c) $P(X_1=0\mid X_3=4)$`,
        md: r`c) $P(X_1=0\mid X_3=4)$.`,
        respuesta: Math.pow(2 / 3, 4),
        trampas: [{ valor: Math.exp(-4), md: r`Esa es $P(X_1=0)$ sin condición. Sabiendo el total en $t=3$, cada cliente cae en $[0,1]$ con probabilidad $1/3$.` }],
        porque: r`$X_1\mid(X_3=4)\sim\text{bin}(4,1/3)$: $P(=0)=(2/3)^4=16/81\approx0{,}1975$. No depende de $\lambda$.`
      },
      {
        id: 'j-ventanilla/fd', tipo: 'numero', etq: r`d) $P(X_2=4\mid X_1=2)$`,
        md: r`d) $P(X_2=4\mid X_1=2)$.`,
        respuesta: pois(2, 4),
        trampas: [{ valor: pois(4, 8), md: r`Esa es $P(X_2=4)$ sin condición.` }],
        porque: r`$P(X_2-X_1=2)=P(X_1=2)=8e^{-4}\approx0{,}1465$.`
      },
      {
        id: 'j-ventanilla/fe', tipo: 'numero', etq: r`e) $P(X_2\le3)$`,
        md: r`e) $P(X_2\le3)$.`,
        respuesta: acum(3, 8), tol: 2e-4,
        porque: r`$e^{-8}\big(1+8+\frac{64}2+\frac{512}6\big)=e^{-8}\cdot\frac{379}3\approx0{,}0424$.`
      },
      {
        id: 'j-ventanilla/ff', tipo: 'numero', etq: r`f) $P(X_1\ge4\mid X_1\ge2)$`,
        md: r`f) $P(X_1\ge4\mid X_1\ge2)$.`,
        respuesta: (1 - acum(3, 4)) / (1 - acum(1, 4)),
        trampas: [{ valor: 1 - acum(1, 4), md: r`¿Usaste «falta de memoria» para conteos? Eso vale para la exponencial, no para la Poisson: $P(X\ge4\mid X\ge2)\ne P(X\ge2)$.` }],
        pista: r`$\{X_1\ge4\}\subseteq\{X_1\ge2\}$: el cociente es $\frac{P(X_1\ge4)}{P(X_1\ge2)}$.`,
        porque: r`$\frac{1-e^{-4}(1+4+8+\frac{32}3)}{1-5e^{-4}}\approx\frac{0{,}5665}{0{,}9084}\approx0{,}6236$.`
      }
    ],
    desarrollo: [
      { md: r`a) $X_2\sim\text{Poisson}(8)$: $P(X_2=1)=8e^{-8}\approx0{,}00268$.`, por: 'Prop. 4.1' },
      { md: r`b) $\{X_1=3,X_2=6\}=\{X_1=3,\ X_2-X_1=3\}$, independientes y con la misma ley: $P=\big(e^{-4}4^3/3!\big)^2\approx0{,}0382$.`, por: 'incrementos' },
      { md: r`c) $P(X_1=0\mid X_3=4)=\frac{P(X_1=0)P(X_3-X_1=4)}{P(X_3=4)}=\frac{e^{-4}e^{-8}8^4/4!}{e^{-12}12^4/4!}=(8/12)^4=(2/3)^4\approx0{,}1975$.`, por: 'Prop. 4.4' },
      { md: r`d) $P(X_2=4\mid X_1=2)=P(X_2-X_1=2)=e^{-4}4^2/2!\approx0{,}1465$.`, por: 'incrementos independientes' },
      { md: r`e) $P(X_2\le3)=e^{-8}(1+8+32+\frac{256}3)\approx0{,}0424$.`, por: 'suma' },
      { md: r`f) $\frac{P(X_1\ge4)}{P(X_1\ge2)}=\frac{1-e^{-4}(1+4+8+32/3)}{1-e^{-4}(1+4)}\approx0{,}6236$.`, por: 'definición de condicional' }
    ],
    compacto: r`$X_t\sim\text{Poisson}(4t)$, incrementos independientes y estacionarios.

a) $8e^{-8}\approx0{,}0027$. b) $P(X_1=3)P(X_1=3)=(\frac{32}3e^{-4})^2\approx0{,}0382$. c) $\text{bin}(4,\frac13)$: $(\frac23)^4\approx0{,}1975$. d) $P(X_1=2)=8e^{-4}\approx0{,}1465$. e) $\frac{379}3e^{-8}\approx0{,}0424$. f) $\frac{1-\frac{71}3e^{-4}}{1-5e^{-4}}\approx0{,}6236$.`,
    trampas: [
      r`Multiplicar $P(X_1=3)P(X_2=6)$ en (b): $X_1$ y $X_2$ no son independientes.`,
      r`Contestar $e^{-4}$ en (c): condicionar en el futuro cambia la distribución.`,
      r`«Sin memoria» en (f): la Poisson no la tiene.`
    ]
  },

  /* -------------------------------------------------- Bitcoin */
  {
    id: 'j-bloques',
    mundo: 'mercado',
    nombre: 'Seis confirmaciones',
    fuente: 'Caso real · la cadena de bloques de Bitcoin',
    estrella: true,
    resumen: r`Un depósito en un exchange se acredita tras $6$ bloques. ¿Cuánto tarda? ¿Y si llevas veinte minutos con un solo bloque? Gama, Poisson, falta de memoria e inspección en un solo problema.`,
    contexto: r`En Bitcoin, un bloque nuevo agrupa transacciones y se mina en promedio cada **10 minutos**: el protocolo reajusta la dificultad cada 2016 bloques para mantener ese ritmo. Como cada intento de minar es un sorteo independiente de probabilidad diminuta, los instantes de los bloques son, en muy buena aproximación, un proceso de Poisson. Durante años la regla práctica fue esperar **6 confirmaciones** (unos 60 minutos) para dar un pago por irreversible, y muchos exchanges la adoptaron.`,
    enunciado: r`Los bloques se minan según un proceso de Poisson de tasa $\lambda=1/10$ por minuto. Envías una transacción a un exchange: entra en el siguiente bloque y el exchange la acredita cuando hay $6$ bloques contando ese ($6$ confirmaciones). El tiempo se mide en minutos desde que envías.

(a) ¿Qué distribución tiene el tiempo $W$ hasta la acreditación? ¿Cuál es su media?

(b) Calcule la probabilidad de que la acreditación tarde **a lo más una hora**.

(c) Pasaron $20$ minutos y solo se ha minado $1$ bloque. ¿Probabilidad de que la acreditación llegue en los $40$ minutos siguientes?

(d) ¿Probabilidad de que pase una hora entera sin bloques? En un año se minan unos $52\,560$ bloques: ¿cuántos intervalos entre bloques de más de una hora predice el modelo?

(e) Llegas en un instante cualquiera. ¿Cuánto mide en promedio el intervalo entre bloques que contiene ese instante?`,
    estrategia: r`(a) Desde que envías, el proceso se [[prop-pp-reinicio|reinicia]]: $W$ es el instante del sexto evento. (b) Traduce a conteo con [[prop-pp-gama|$\{W_n\le t\}=\{N_t\ge n\}$]]. (c) ¿Cuántos bloques faltan, y cuánto tiempo queda? (e) Es la [[extra-inspeccion|paradoja de la inspección]].`,
    fases: [
      {
        id: 'j-bloques/f1', tipo: 'opcion',
        md: r`(a) ¿Qué distribución tiene $W$?`,
        opciones: [
          { md: r`$\text{gama}(6,\ 1/10)$` },
          { md: r`$\exp(6/10)$`, no: r`Una exponencial es la espera de **un** bloque. Son seis esperas sumadas.` },
          { md: r`$\text{Poisson}(6)$`, no: r`Poisson es el **número** de bloques en una hora; $W$ es un **tiempo**, continuo.` },
          { md: r`$\text{gama}(6,\ 10)$`, no: r`Esa tiene media $0{,}6$ minutos: confundiste tasa con escala.` }
        ],
        correcta: 0,
        porque: r`Desde el envío, la espera hasta cada bloque es $\exp(1/10)$ (reinicio), y $W=T_1+\cdots+T_6\sim\text{gama}(6,1/10)$.`
      },
      {
        id: 'j-bloques/f2', tipo: 'numero', unidad: 'min',
        md: r`(a) ¿Cuánto vale $E(W)$?`,
        respuesta: 60,
        trampas: [{ valor: 0.6, md: r`Multiplicaste por la tasa. $E(W)=n/\lambda=6\cdot10$.` }],
        porque: r`$E(W)=6/\lambda=60$ minutos (con desviación estándar $\sqrt6\cdot10\approx24{,}5$).`
      },
      {
        id: 'j-bloques/f3', tipo: 'numero',
        md: r`(b) $P(W\le60)$.`,
        respuesta: 1 - acum(5, 6),
        trampas: [
          { valor: pois(6, 6), md: r`Esa es la probabilidad de **exactamente** $6$ bloques en una hora. Hacen falta **al menos** $6$.` },
          { valor: acum(5, 6), md: r`Esa es $P(N_{60}\le5)=P(W>60)$: el complemento.` }
        ],
        pista: r`$\{W\le60\}=\{N_{60}\ge6\}$ con $N_{60}\sim\text{Poisson}(6)$.`,
        porque: r`$1-\sum_{k=0}^5e^{-6}\frac{6^k}{k!}\approx1-0{,}4457=0{,}5543$. Esperar «una hora» no garantiza nada: casi la mitad de las veces tarda más.`
      },
      {
        id: 'j-bloques/f4', tipo: 'numero',
        md: r`(c) Llevas $20$ minutos con $1$ bloque. ¿Probabilidad de acreditación en los $40$ minutos siguientes?`,
        respuesta: 1 - acum(4, 4),
        trampas: [{ valor: 1 - acum(5, 6), md: r`Esa es la respuesta de (b), sin la información. Ahora faltan $5$ bloques y quedan $40$ minutos.` }],
        pista: r`Faltan $5$ bloques; en $40$ minutos el número de bloques es $\text{Poisson}(4)$.`,
        porque: r`Reinicio en $t=20$: $P(N_{60}-N_{20}\ge5)=1-\sum_{k=0}^4e^{-4}\frac{4^k}{k!}\approx1-0{,}6288=0{,}3712$.`
      },
      {
        id: 'j-bloques/f5', tipo: 'numero',
        md: r`(d) ¿Probabilidad de que un intervalo entre bloques dure más de una hora?`,
        respuesta: Math.exp(-6), tol: 1e-4,
        porque: r`$P(T>60)=e^{-60/10}=e^{-6}\approx0{,}00248$.`
      },
      {
        id: 'j-bloques/f6', tipo: 'numero', etq: 'intervalos al año',
        md: r`(d) De unos $52\,560$ intervalos en un año, ¿cuántos de más de una hora predice el modelo?`,
        respuesta: 52560 * Math.exp(-6), tol: 1,
        porque: r`$52\,560\cdot e^{-6}\approx130$: más de dos por semana. Un evento «raro» por intervalo deja de serlo cuando hay muchos intervalos.`
      },
      {
        id: 'j-bloques/bonus', tipo: 'numero', bonus: true, unidad: 'min',
        md: r`**Bonus (e).** ¿Cuánto mide en promedio el intervalo que contiene un instante cualquiera (con $t$ grande)?`,
        respuesta: 20,
        trampas: [{ valor: 10, md: r`Ese es un intervalo típico. El que contiene tu instante está sesgado hacia los largos.` }],
        porque: r`$2/\lambda=20$ minutos: $10$ desde el bloque anterior y $10$ hasta el siguiente.`
      }
    ],
    desarrollo: [
      { md: r`Sea $N_t$ el número de bloques en $(0,t]$ desde el envío. Por el reinicio en un instante fijo, $\{N_t\}$ es Poisson de tasa $\lambda=1/10$, y $W=W_6$, el instante del sexto bloque.`, por: 'reinicio (ej. 114)' },
      { md: r`(a) $W_6=T_1+\cdots+T_6$, con $T_i\sim\exp(1/10)$ iid: $W\sim\text{gama}(6,1/10)$, $E(W)=60$, $\operatorname{Var}(W)=600$.`, por: 'suma de exponenciales' },
      { md: r`(b) $P(W\le60)=P(N_{60}\ge6)$, con $N_{60}\sim\text{Poisson}(6)$: $1-e^{-6}\big(1+6+18+36+54+64{,}8\big)\approx0{,}5543$.`, por: r`$\{W_n\le t\}=\{N_t\ge n\}$` },
      { md: r`(c) En $t=20$ van $N_{20}=1$; faltan $5$. Por incrementos independientes, $N_{60}-N_{20}\sim\text{Poisson}(4)$ no depende de lo ocurrido: $P(\ge5)=1-e^{-4}(1+4+8+\frac{32}3+\frac{32}3)\approx0{,}3712$.`, por: 'incrementos independientes' },
      { md: r`(d) $P(T>60)=e^{-6}\approx0{,}00248$. Los $52\,560$ intervalos de un año son iid: se esperan $52\,560e^{-6}\approx130$ de más de una hora.`, por: 'linealidad de la esperanza' },
      { md: r`(e) El intervalo que contiene un instante fijo $t$ mide $A_t+R_t$, con $E(R_t)=10$ y $E(A_t)=10(1-e^{-t/10})\to10$: en promedio $20$ minutos.`, por: 'paradoja de la inspección' }
    ],
    compacto: r`$N_t$ = bloques desde el envío: Poisson$(1/10)$ por reinicio.

(a) $W=W_6\sim\text{gama}(6,\frac1{10})$, $E(W)=60$ min.
(b) $P(W\le60)=P(N_{60}\ge6)=1-\sum_{k\le5}e^{-6}\frac{6^k}{k!}\approx0{,}554$.
(c) $P(N_{60}-N_{20}\ge5)=1-\sum_{k\le4}e^{-4}\frac{4^k}{k!}\approx0{,}371$ (incrementos independientes).
(d) $e^{-6}\approx0{,}0025$; $52\,560\,e^{-6}\approx130$ intervalos al año.
(e) $E(A_t+R_t)\to2/\lambda=20$ min.`,
    trampas: [
      r`Confundir la gama con tasa y la gama con escala: la media debe dar $60$ minutos.`,
      r`En (b), calcular $P(N_{60}=6)$ en vez de $P(N_{60}\ge6)$.`,
      r`En (c), ignorar que ya hubo un bloque (faltan $5$, no $6$) o que quedan $40$ minutos, no $60$.`,
      r`En (e), contestar $10$ o $5$.`
    ]
  },

  /* -------------------------------------------------- el libro de órdenes */
  {
    id: 'j-libro',
    mundo: 'mercado',
    nombre: 'El libro de órdenes',
    fuente: 'Caso real · microestructura (Cont, Stoikov y Talreja, 2010)',
    resumen: r`Dos colas en el mejor precio y dos flujos de órdenes de mercado que las consumen. ¿Sube o baja el precio, y cuándo? Superposición, carrera y binomial.`,
    contexto: r`En una bolsa electrónica, el **libro de órdenes** guarda las órdenes límite a cada precio. Las órdenes de mercado consumen la cola del mejor precio: las compras se comen el *ask*, las ventas el *bid*. Cuando una cola se vacía, el precio se mueve un *tick*. Cont, Stoikov y Talreja (2010) modelaron el libro con flujos de Poisson, y el **desbalance** entre las dos colas es hoy una de las señales más usadas para anticipar el próximo movimiento del precio.`,
    enunciado: r`En el mejor precio de venta (*ask*) hay $2$ lotes; en el mejor precio de compra (*bid*), $3$. Las órdenes de mercado de **compra** llegan según un Poisson de tasa $3$ por segundo y cada una consume un lote del *ask*; las de **venta**, según un Poisson independiente de tasa $2$, y cada una consume un lote del *bid*. Ignore las órdenes límite nuevas y las cancelaciones. El precio **sube** si el *ask* se vacía antes que el *bid*, y baja en caso contrario.

(a) ¿Tasa total de órdenes de mercado? ¿Probabilidad de que una orden dada sea de compra?

(b) Calcule la probabilidad de que el precio suba.

(c) ¿Cuántas órdenes de mercado se esperan hasta que el precio cambie? ¿Y cuánto tiempo?

(d) Si en un segundo llegaron $10$ órdenes de mercado, ¿cuál es la distribución del número de compras?`,
    estrategia: r`Junta los dos flujos ([[prop-pp-suma|superposición]]) y mira solo la **secuencia de tipos**: es una sucesión de monedas iid ([[prop-pp-quien|quién es cada evento]]). (b) es una [[prop-pp-carrera|carrera]]: $2$ compras antes que $3$ ventas. En (c), el número de órdenes y los tiempos entre ellas son independientes.`,
    fases: [
      {
        id: 'j-libro/f1', tipo: 'numero', unidad: 'por segundo',
        md: r`(a) ¿Tasa total de órdenes de mercado?`,
        respuesta: 5,
        porque: r`Superposición: $3+2=5$ por segundo.`
      },
      {
        id: 'j-libro/f2', tipo: 'numero',
        md: r`(a) ¿Probabilidad de que una orden dada sea de compra?`,
        respuesta: 0.6,
        porque: r`$\frac{3}{3+2}=0{,}6$, independientemente de las demás.`
      },
      {
        id: 'j-libro/f3', tipo: 'numero',
        md: r`(b) ¿Probabilidad de que el precio suba?`,
        respuesta: 1 - Math.pow(0.4, 4) - 4 * 0.6 * Math.pow(0.4, 3),
        trampas: [
          { valor: 0.36, md: r`Eso es que las dos primeras sean compras. También gana con, por ejemplo, venta-compra-venta-compra.` },
          { valor: 0.6, md: r`Esa es solo la probabilidad de que la **primera** orden sea una compra.` }
        ],
        pista: r`Entre las primeras $2+3-1=4$ órdenes, ¿al menos $2$ compras?`,
        porque: r`$P(\text{bin}(4,0{,}6)\ge2)=1-0{,}4^4-4(0{,}6)(0{,}4)^3=1-0{,}0256-0{,}1536=0{,}8208$. Una cola más corta del lado del *ask* empuja el precio hacia arriba.`
      },
      {
        id: 'j-libro/f4', tipo: 'numero', etq: 'órdenes esperadas',
        md: r`(c) ¿Número esperado de órdenes de mercado hasta que el precio cambie?`,
        respuesta: 2 * 0.36 + 3 * 0.352 + 4 * 0.288,
        pista: r`El cambio ocurre en la orden $2$, $3$ o $4$. Calcula las tres probabilidades.`,
        porque: r`$P(K=2)=0{,}6^2=0{,}36$; $P(K=3)=2(0{,}6)(0{,}4)(0{,}6)+0{,}4^3=0{,}352$; $P(K=4)=3(0{,}6)(0{,}4)^2=0{,}288$. $E(K)=0{,}72+1{,}056+1{,}152=2{,}928$.`
      },
      {
        id: 'j-libro/f5', tipo: 'numero', unidad: 's',
        md: r`(c) ¿Tiempo esperado hasta que el precio cambie?`,
        respuesta: (2 * 0.36 + 3 * 0.352 + 4 * 0.288) / 5,
        trampas: [{ valor: 2.928, md: r`Ese es el número de órdenes. Cada una tarda en promedio $1/5$ s.` }],
        porque: r`Los tiempos entre órdenes son $\exp(5)$ iid e independientes de los tipos: $E(\text{tiempo})=E(K)/5=2{,}928/5\approx0{,}586$ s.`
      },
      {
        id: 'j-libro/f6', tipo: 'opcion',
        md: r`(d) Dado que llegaron $10$ órdenes en un segundo, el número de compras es…`,
        opciones: [
          { md: r`$\text{bin}(10,\ 3/5)$` },
          { md: r`$\text{Poisson}(3)$`, no: r`Sin condición sí; pero sabiendo el **total**, las compras quedan acotadas por $10$.` },
          { md: r`$\text{Poisson}(6)$`, no: r`Una Poisson puede pasar de $10$; aquí no.` },
          { md: r`$6$ exactamente`, no: r`$6$ es la media, no un valor seguro.` }
        ],
        correcta: 0,
        porque: r`Prop. 4.5: $N^c_1\mid(N^c_1+N^v_1=10)\sim\text{bin}(10,\frac3{3+2})$.`
      },
      {
        id: 'j-libro/bonus', tipo: 'numero', bonus: true,
        md: r`**Bonus.** Con $10$ órdenes en el segundo, ¿probabilidad de exactamente $6$ compras?`,
        respuesta: 210 * Math.pow(0.6, 6) * Math.pow(0.4, 4),
        porque: r`$\binom{10}6(0{,}6)^6(0{,}4)^4\approx0{,}2508$.`
      }
    ],
    desarrollo: [
      { md: r`Las órdenes de mercado, juntas, forman un Poisson de tasa $5$ (superposición), y cada una es compra con probabilidad $p=0{,}6$, independientemente de las demás y de los tiempos.`, por: 'Prop. 4.5' },
      { md: r`(b) El *ask* se vacía con la segunda compra; el *bid*, con la tercera venta. Gana el *ask* si entre las primeras $4$ órdenes hay al menos $2$ compras: $P=1-q^4-4pq^3=0{,}8208$ ($q=0{,}4$).`, por: 'carrera (Rincón ej. 118)' },
      { md: r`(c) Sea $K$ la orden en que cambia el precio: $K=2$ si son CC ($p^2$); $K=3$ si CVC o VCC ($2p^2q$) o VVV ($q^3$); $K=4$ si en las tres primeras hay una compra y dos ventas ($3pq^2$). $E(K)=2(0{,}36)+3(0{,}352)+4(0{,}288)=2{,}928$.`, por: 'enumerar' },
      { md: r`El tiempo es $T_1+\cdots+T_K$, con $T_i\sim\exp(5)$ iid independientes de $K$ (los tipos son marcas independientes de los tiempos): $E=E(K)/5\approx0{,}586$ s.`, por: 'identidad de Wald' },
      { md: r`(d) Dado el total $10$, las compras son $\text{bin}(10,0{,}6)$.`, por: 'Prop. 4.5' }
    ],
    compacto: r`Superposición: $\text{PP}(5)$; cada orden es compra con $p=\frac35$ (iid, ⟂ tiempos).

(b) Sube ⇔ $\ge2$ compras en las primeras $4$: $1-q^4-4pq^3=0{,}8208$.
(c) $P(K=2,3,4)=0{,}36;\ 0{,}352;\ 0{,}288$ ⇒ $E(K)=2{,}928$; $E(\text{tiempo})=E(K)/5\approx0{,}586$ s.
(d) $\text{bin}(10,\frac35)$.`,
    trampas: [
      r`Usar $3$ órdenes en vez de $2+3-1=4$ para decidir la carrera.`,
      r`En (c), olvidar el caso VVV (el precio baja en la tercera orden).`,
      r`En (d), responder $\text{Poisson}(3)$: se condiciona en el total.`
    ]
  },

  /* -------------------------------------------------- la auditoría */
  {
    id: 'j-auditor',
    mundo: 'mercado',
    nombre: 'La auditoría',
    fuente: 'Caso real · vigilancia de mercado',
    resumen: r`Cuatro operaciones grandes en la sesión, y un anuncio a las $15{:}00$. ¿Se amontonaron sospechosamente? Uniformes ordenadas: la tasa ni se necesita.`,
    contexto: r`Los reguladores (la SEC en EE. UU., la CMF en Chile) vigilan las operaciones previas a los anuncios relevantes: fusiones, resultados, cambios de control. Un patrón típico de uso de información privilegiada es una ráfaga de compras justo antes de la noticia. Para decir «esto es raro» hace falta una hipótesis nula; la más simple es que las operaciones llegan como Poisson, sin relación con el anuncio.`,
    enunciado: r`Una acción tuvo exactamente $4$ operaciones en bloque (operaciones grandes) durante una sesión de $6{,}5$ horas ($9{:}30$ a $16{:}00$). A las $15{:}00$ se anunció una fusión. Bajo la hipótesis nula, las operaciones en bloque llegan como un proceso de Poisson de tasa **desconocida**, sin relación con el anuncio. Mida el tiempo en horas desde la apertura.

(a) Dado que hubo $4$, ¿cómo se distribuyen sus horas?

(b) ¿Probabilidad de que las $4$ hayan ocurrido entre las $14{:}00$ y las $15{:}00$?

(c) ¿Probabilidad de que exactamente $2$ hayan ocurrido en la primera hora?

(d) ¿Cuánto tiempo después de la apertura se espera la primera? ¿Y la tercera?

(e) ¿Depende alguna de estas respuestas de la tasa?`,
    estrategia: r`Todo es condicional en $N_{6{,}5}=4$: [[prop-pp-uniformes|las horas son uniformes ordenadas]], los conteos en subintervalos son [[prop-pp-binomial|binomiales]] y las horas esperadas salen de la [[prop-pp-wk|beta]].`,
    fases: [
      {
        id: 'j-auditor/f1', tipo: 'opcion',
        md: r`(a) Dado $N_{6{,}5}=4$, las horas $W_1<W_2<W_3<W_4$…`,
        opciones: [
          { md: r`son el ordenamiento de $4$ uniformes independientes en $(0;6{,}5)$` },
          { md: r`son $W_k=k\cdot6{,}5/5$ exactamente`, no: r`Esas son las **medias**; las horas son aleatorias.` },
          { md: r`tienen esperas $\exp(\lambda)$ independientes`, no: r`Dado el total, las esperas ya no son independientes: deben sumar menos de $6{,}5$.` },
          { md: r`dependen de $\lambda$, que hay que estimar`, no: r`La densidad condicional es $4!/6{,}5^4$: no hay $\lambda$.` }
        ],
        correcta: 0,
        porque: r`Prop. 4.6: densidad $\frac{4!}{6{,}5^4}$ sobre $0<w_1<\cdots<w_4<6{,}5$.`
      },
      {
        id: 'j-auditor/f2', tipo: 'numero',
        md: r`(b) ¿Probabilidad de que las $4$ hayan ocurrido entre las $14{:}00$ y las $15{:}00$?`,
        respuesta: Math.pow(1 / 6.5, 4), tol: 2e-5,
        trampas: [{ valor: 1 / 6.5, md: r`Esa es la probabilidad para **una** operación. Las $4$ son independientes: a la cuarta.` }],
        porque: r`Cada una cae en esa hora con probabilidad $1/6{,}5$, independientemente: $(1/6{,}5)^4\approx0{,}00056$. Bajo la nula es muy raro: la auditoría tiene motivo.`
      },
      {
        id: 'j-auditor/f3', tipo: 'numero',
        md: r`(c) ¿Probabilidad de que exactamente $2$ hayan ocurrido en la primera hora?`,
        respuesta: 6 * Math.pow(1 / 6.5, 2) * Math.pow(5.5 / 6.5, 2),
        porque: r`$N_1\mid(N_{6{,}5}=4)\sim\text{bin}(4,\frac1{6{,}5})$: $\binom42(\frac1{6{,}5})^2(\frac{5{,}5}{6{,}5})^2\approx0{,}1017$.`
      },
      {
        id: 'j-auditor/f4', tipo: 'numero', unidad: 'h',
        md: r`(d) ¿$E(W_1\mid N_{6{,}5}=4)$?`,
        respuesta: 1.3,
        trampas: [{ valor: 6.5 / 4, md: r`Son $n+1=5$ tramos, no $4$.` }],
        porque: r`$\frac{1\cdot6{,}5}{4+1}=1{,}3$ horas: hacia las $10{:}48$.`
      },
      {
        id: 'j-auditor/f5', tipo: 'numero', unidad: 'h',
        md: r`(d) ¿$E(W_3\mid N_{6{,}5}=4)$?`,
        respuesta: 3.9,
        porque: r`$\frac{3\cdot6{,}5}{5}=3{,}9$ horas: hacia las $13{:}24$.`
      },
      {
        id: 'j-auditor/f6', tipo: 'vf',
        md: r`(e) Las respuestas de (b), (c) y (d) dependen de la tasa del proceso.`,
        correcta: false,
        porque: r`Dado el número de eventos, $\lambda$ desaparece. Por eso la prueba sirve aunque nadie conozca la tasa de operaciones en bloque de esa acción.`
      },
      {
        id: 'j-auditor/bonus', tipo: 'numero', bonus: true,
        md: r`**Bonus.** ¿Probabilidad de que la **última** haya ocurrido después del anuncio ($15{:}00$)?`,
        respuesta: 1 - Math.pow(5.5 / 6.5, 4),
        porque: r`$P(W_4>5{,}5)=1-P(\text{las 4 antes de }5{,}5)=1-(5{,}5/6{,}5)^4\approx0{,}4874$.`
      }
    ],
    desarrollo: [
      { md: r`(a) Por la Prop. 4.6, dado $N_{6{,}5}=4$ las horas son el ordenamiento de $4$ uniformes iid en $(0;6{,}5)$, con densidad $4!/6{,}5^4$.`, por: 'uniformes ordenadas' },
      { md: r`(b) Las $4$ caen en $[4{,}5;5{,}5]$ (de $14{:}00$ a $15{:}00$) si cada uniforme cae ahí: $(1/6{,}5)^4\approx5{,}6\cdot10^{-4}$.`, por: 'independencia de las uniformes' },
      { md: r`(c) $N_1\mid(N_{6{,}5}=4)\sim\text{bin}(4,1/6{,}5)$: $6(1/6{,}5)^2(5{,}5/6{,}5)^2\approx0{,}1017$.`, por: 'Prop. 4.4' },
      { md: r`(d) $W_k/6{,}5\mid(N=4)\sim\text{beta}(k,5-k)$, de media $k/5$: $E(W_1)=1{,}3$ h ($10{:}48$) y $E(W_3)=3{,}9$ h ($13{:}24$).`, por: 'estadísticos de orden' },
      { md: r`(e) Ninguna depende de $\lambda$: la densidad condicional es $n!/t^n$.`, por: 'Prop. 4.6' }
    ],
    compacto: r`Dado $N_{6{,}5}=4$: horas $\sim$ orden de $4$ uniformes en $(0;6{,}5)$ (Prop. 4.6), sin $\lambda$.

(b) $(1/6{,}5)^4\approx5{,}6\cdot10^{-4}$. (c) $\text{bin}(4,\frac1{6{,}5})$: $\approx0{,}1017$. (d) $E(W_k)=\frac{6{,}5\,k}{5}$: $1{,}3$ h y $3{,}9$ h. (e) No.`,
    trampas: [
      r`Escribir $E(W_1)=1/\lambda$: se está condicionando en el total.`,
      r`Dividir por $n$ en vez de $n+1$ en $E(W_k\mid N_t=n)$.`,
      r`Olvidar que en (b) son $4$ eventos independientes: $(1/6{,}5)^4$, no $1/6{,}5$.`
    ]
  },

  /* -------------------------------------------------- la sesión en U */
  {
    id: 'j-intradia',
    mundo: 'mercado',
    nombre: 'Apertura y cierre',
    fuente: 'Caso real · la U de la actividad intradía',
    resumen: r`Una intensidad en U de $9{:}30$ a $16{:}00$. Integrar $\lambda(t)$, usar incrementos independientes y cambiar al reloj de negociación.`,
    contexto: r`En casi cualquier bolsa la actividad tiene forma de U durante la sesión: mucho volumen en la apertura, poco a mediodía y un pico al cierre, cuando los fondos indexados operan al precio de cierre. Un Poisson homogéneo no lo captura; uno no homogéneo, sí.`,
    enunciado: r`La intensidad de operaciones de una acción ($t$ en minutos desde la apertura, $0\le t\le390$) es
$$\lambda(t)=2+6\Big(\frac{t-195}{195}\Big)^2\quad\text{operaciones por minuto}:$$
$8$ al abrir y al cerrar, $2$ a mediodía. Las operaciones forman un Poisson no homogéneo.

(a) Calcule $\Lambda(t)$ y el número esperado de operaciones del día.

(b) ¿Cuántas se esperan en los primeros $30$ minutos? ¿Y entre las $12{:}30$ y las $13{:}00$ ($t\in[180,210]$)?

(c) ¿Probabilidad de que no haya ninguna operación en los primeros $10$ segundos?

(d) Si en los primeros $30$ minutos hubo $250$ operaciones, ¿cuántas se esperan en los $30$ minutos siguientes?

(e) En el reloj de negociación $\tau=\Lambda(t)$, ¿a qué $t$ corresponde $\tau=780$?`,
    estrategia: r`Todo pasa por $\Lambda(t)=\int_0^t\lambda$: [[def-pp-nohomo|el incremento es Poisson del área]]. (d) se resuelve con incrementos independientes, que **no** se pierden. (e) es el [[prop-pp-cambio|cambio de reloj]].`,
    fases: [
      {
        id: 'j-intradia/f1', tipo: 'numero', etq: 'operaciones al día',
        md: r`(a) $\Lambda(t)=2t+390\Big[\big(\frac{t-195}{195}\big)^3+1\Big]$. ¿Cuánto vale $\Lambda(390)$?`,
        respuesta: 1560,
        porque: r`$\Lambda(390)=780+390\cdot2=1560$: un promedio de $4$ por minuto.`
      },
      {
        id: 'j-intradia/f2', tipo: 'numero', tol: 0.5,
        md: r`(b) ¿Operaciones esperadas en los primeros $30$ minutos?`,
        respuesta: 60 + 390 * (Math.pow(-165 / 195, 3) + 1),
        trampas: [{ valor: 240, md: r`Usaste la tasa de la apertura, $8$, durante los $30$ minutos; pero baja rápido. Integra.` }],
        porque: r`$\Lambda(30)=60+390\big[1-(\frac{165}{195})^3\big]\approx60+153{,}7\approx213{,}7$.`
      },
      {
        id: 'j-intradia/f3', tipo: 'numero', tol: 0.1,
        md: r`(b) ¿Y entre las $12{:}30$ y las $13{:}00$?`,
        respuesta: 60 + 780 * Math.pow(15 / 195, 3),
        porque: r`$\Lambda(210)-\Lambda(180)=60+390\cdot2(\frac{15}{195})^3\approx60{,}4$: menos de un tercio que en la apertura.`
      },
      {
        id: 'j-intradia/f4', tipo: 'numero',
        md: r`(c) ¿Probabilidad de ninguna operación en los primeros $10$ segundos ($t\in[0,1/6]$)?`,
        respuesta: Math.exp(-(2 / 6 + 390 * (Math.pow((1 / 6 - 195) / 195, 3) + 1))),
        trampas: [{ valor: Math.exp(-2 / 6), md: r`Usaste la tasa de mediodía. Al abrir es casi $8$ por minuto.` }],
        porque: r`$\Lambda(1/6)\approx1{,}332$ (casi $8\cdot\frac16$), así que $P=e^{-1{,}332}\approx0{,}264$.`
      },
      {
        id: 'j-intradia/f5', tipo: 'numero', tol: 0.5,
        md: r`(d) Hubo $250$ operaciones en los primeros $30$ minutos. ¿Cuántas se esperan en los $30$ siguientes?`,
        respuesta: (120 + 390 * (Math.pow(-135 / 195, 3) + 1)) - (60 + 390 * (Math.pow(-165 / 195, 3) + 1)),
        trampas: [{ valor: 250, md: r`Las $250$ no informan nada: los incrementos son independientes, y la tasa es conocida.` }],
        porque: r`$\Lambda(60)-\Lambda(30)\approx166{,}9$. Lo que pasó en la primera media hora no cambia el futuro.`
      },
      {
        id: 'j-intradia/f6', tipo: 'numero', unidad: 'min',
        md: r`(e) ¿Para qué $t$ se cumple $\Lambda(t)=780$?`,
        respuesta: 195,
        pista: r`$780$ es la mitad de $1560$, y la U es simétrica.`,
        porque: r`$\Lambda(195)=390+390=780$: $t=195$, las $12{:}45$. La mitad de las operaciones del día ocurre antes de mediodía de la sesión.`
      }
    ],
    desarrollo: [
      { md: r`(a) $\Lambda(t)=\int_0^t\big[2+6(\frac{u-195}{195})^2\big]du=2t+390\big[(\frac{t-195}{195})^3+1\big]$, y $\Lambda(390)=1560$.`, por: 'integrar' },
      { md: r`(b) $N_{30}\sim\text{Poisson}(\Lambda(30))$, $\Lambda(30)\approx213{,}7$; $N_{210}-N_{180}\sim\text{Poisson}(\Lambda(210)-\Lambda(180))$, $\approx60{,}4$.`, por: 'Prop. 4.8–4.9' },
      { md: r`(c) $P(N_{1/6}=0)=e^{-\Lambda(1/6)}\approx e^{-1{,}332}\approx0{,}264$.`, por: 'Poisson en cero' },
      { md: r`(d) $N_{60}-N_{30}$ es independiente de $N_{30}$: $E=\Lambda(60)-\Lambda(30)\approx166{,}9$.`, por: 'incrementos independientes' },
      { md: r`(e) $\Lambda(t)=780\iff t=195$ (por simetría de la U, o reemplazando).`, por: 'Prop. 4.10' }
    ],
    compacto: r`$\Lambda(t)=2t+390[(\frac{t-195}{195})^3+1]$, $\Lambda(390)=1560$.

(b) $\Lambda(30)\approx213{,}7$; $\Lambda(210)-\Lambda(180)\approx60{,}4$. (c) $e^{-\Lambda(1/6)}\approx0{,}264$. (d) Indep. de incrementos: $\Lambda(60)-\Lambda(30)\approx166{,}9$. (e) $t=195$ ($12{:}45$).`,
    trampas: [
      r`Multiplicar la tasa por el largo con una tasa que no es constante.`,
      r`En (d), usar las $250$ observadas: con la tasa conocida, el pasado no informa.`,
      r`Decir que el no homogéneo pierde los incrementos independientes: pierde los **estacionarios**.`
    ]
  },

  /* -------------------------------------------------- Knight Capital */
  {
    id: 'j-knight',
    mundo: 'mercado',
    nombre: 'Knight Capital: 45 minutos',
    fuente: 'Caso real · 1 de agosto de 2012',
    estrella: true,
    resumen: r`Un error de software, millones de ejecuciones no deseadas y una pérdida de más de USD 460 millones. Poisson compuesto: media, varianza y un interruptor que no estaba.`,
    contexto: r`El 1 de agosto de 2012, un error al instalar software en Knight Capital, uno de los mayores intermediarios de acciones de EE. UU., reactivó código antiguo en uno de sus servidores. Durante unos **45 minutos** sus sistemas enviaron órdenes que ningún cliente había pedido: **más de 4 millones de ejecuciones en 154 acciones**, y una pérdida de **más de USD 460 millones**. La SEC la multó en 2013 por no tener controles de riesgo adecuados (la regla de acceso al mercado, 15c3-5), y la firma tuvo que ser rescatada y luego fusionada. Las cifras son las de la SEC, redondeadas; el modelo de abajo es nuestro.`,
    enunciado: r`Modelo estilizado: las ejecuciones erróneas forman un Poisson de tasa $\lambda=90\,000$ por minuto, y cada una pierde un monto $Y$, independiente, de media USD $115$ y desviación estándar USD $300$. Sea $X_t$ la pérdida acumulada a los $t$ minutos.

(a) ¿Pérdida esperada en $45$ minutos?

(b) ¿Desviación estándar de esa pérdida? Compárela con la media.

(c) Un interruptor automático (*kill switch*) habría detenido todo al llegar la pérdida a USD $10$ millones. ¿Aproximadamente cuántos segundos después del inicio habría saltado?

(d) ¿Probabilidad de $2$ o más ejecuciones en un mismo milisegundo?`,
    estrategia: r`$X_t$ es un [[prop-pp-compuesto|Poisson compuesto]]: $E=\lambda tE(Y)$, $\operatorname{Var}=\lambda tE(Y^2)$. Para (c), con un $\lambda$ tan grande la pérdida es casi determinista. Para (d), ¿es un milisegundo «infinitesimal» a esta tasa?`,
    fases: [
      {
        id: 'j-knight/f1', tipo: 'numero', unidad: 'millones de USD', tol: 0.5,
        md: r`(a) ¿$E(X_{45})$, en millones de dólares?`,
        respuesta: 90000 * 45 * 115 / 1e6,
        porque: r`$\lambda tE(Y)=90\,000\cdot45\cdot115\approx465{,}75$ millones. Del orden de la pérdida real.`
      },
      {
        id: 'j-knight/f2', tipo: 'numero', unidad: 'millones de USD', tol: 0.005,
        md: r`(b) ¿Desviación estándar de $X_{45}$, en millones?`,
        respuesta: Math.sqrt(90000 * 45 * (115 * 115 + 300 * 300)) / 1e6,
        trampas: [{ valor: Math.sqrt(90000 * 45 * 300 * 300) / 1e6, md: r`Usaste $\operatorname{Var}(Y)$. Va $E(Y^2)=300^2+115^2$.` }],
        porque: r`$\sqrt{\lambda tE(Y^2)}=\sqrt{4{,}05\cdot10^6\cdot103\,225}\approx646\,600$ dólares: $0{,}65$ millones, un **$0{,}14\,\%$** de la media.`
      },
      {
        id: 'j-knight/f3', tipo: 'opcion',
        md: r`(b) ¿Qué dice esa comparación?`,
        opciones: [
          { md: 'Que la pérdida fue casi determinista: no fue mala suerte, fue la tasa' },
          { md: 'Que la pérdida pudo haber sido mucho menor con un poco de suerte', no: r`Con una desviación del $0{,}14\,\%$ de la media, la suerte no movía nada.` },
          { md: r`Que el modelo de Poisson no sirve para pérdidas grandes`, no: r`El modelo es razonable; lo que muestra es que con millones de eventos la ley de los grandes números manda.` },
          { md: 'Que hacía falta más diversificación entre acciones', no: r`El problema era el número de ejecuciones por minuto, no cuántas acciones.` }
        ],
        correcta: 0,
        porque: r`El coeficiente de variación es $\frac{\sqrt{E(Y^2)}}{E(Y)\sqrt{\lambda t}}$: con $\lambda t$ en millones, se va a cero. Lo único que importaba era detenerlo pronto.`
      },
      {
        id: 'j-knight/f4', tipo: 'numero', unidad: 's', tol: 0.5,
        md: r`(c) ¿A los cuántos segundos la pérdida esperada llega a USD $10$ millones?`,
        respuesta: 10e6 / (1500 * 115),
        pista: r`$90\,000$ por minuto son $1500$ por segundo; cada una pierde en promedio $115$.`,
        porque: r`$10^7/(1500\cdot115)\approx58$ segundos. Un control automático habría limitado la pérdida a un $2\,\%$ de la real.`
      },
      {
        id: 'j-knight/f5', tipo: 'numero',
        md: r`(d) ¿Probabilidad de $2$ o más ejecuciones en un mismo milisegundo?`,
        respuesta: 1 - 2.5 * Math.exp(-1.5),
        trampas: [{ valor: 0, md: r`La Def. 4.2 dice $o(h)$ cuando $h\to0$; pero un milisegundo no es pequeño frente a $1/\lambda$.` }],
        porque: r`En $1$ ms, $N\sim\text{Poisson}(1{,}5)$: $P(\ge2)=1-e^{-1{,}5}(1+1{,}5)\approx0{,}442$. A esa tasa, «un instante» tiene que ser de microsegundos.`
      },
      {
        id: 'j-knight/bonus', tipo: 'numero', bonus: true, unidad: 'millones de USD', tol: 0.005,
        md: r`**Bonus.** Si cada ejecución perdiera **exactamente** USD $115$, ¿cuál sería la desviación estándar de $X_{45}$, en millones?`,
        respuesta: 115 * Math.sqrt(90000 * 45) / 1e6,
        porque: r`$\operatorname{Var}=\lambda t\cdot115^2$: $115\sqrt{4{,}05\cdot10^6}\approx231\,000$ dólares. Ni siquiera la incertidumbre de **cuántas** ejecuciones pesaba.`
      }
    ],
    desarrollo: [
      { md: r`$X_t=\sum_{n\le N_t}Y_n$ con $N_t\sim\text{Poisson}(90\,000\,t)$ y $Y_n$ iid, $E(Y)=115$, $E(Y^2)=300^2+115^2=103\,225$.`, por: 'Def. 4.5' },
      { md: r`(a) $E(X_{45})=\lambda tE(Y)=4{,}05\cdot10^6\cdot115\approx4{,}66\cdot10^8$.`, por: 'Prop. 4.11' },
      { md: r`(b) $\operatorname{Var}(X_{45})=\lambda tE(Y^2)=4{,}05\cdot10^6\cdot103\,225$; $\sigma\approx6{,}47\cdot10^5$, un $0{,}14\,\%$ de la media.`, por: 'Prop. 4.11' },
      { md: r`(c) La pérdida crece a razón de $\lambda E(Y)=1500\cdot115=172\,500$ dólares por segundo; llega a $10^7$ hacia los $58$ s (y la fluctuación es despreciable).`, por: 'ley de los grandes números' },
      { md: r`(d) $N_{1\,\text{ms}}\sim\text{Poisson}(1{,}5)$: $P(\ge2)=1-2{,}5e^{-1{,}5}\approx0{,}442$.`, por: 'Prop. 4.1' }
    ],
    compacto: r`$X_t$ compuesto: $\lambda=9\cdot10^4$/min, $E(Y)=115$, $E(Y^2)=103\,225$.

(a) $\lambda tE(Y)\approx465{,}8$ M. (b) $\sqrt{\lambda tE(Y^2)}\approx0{,}65$ M ($0{,}14\,\%$ de la media: casi determinista). (c) $10^7/(1500\cdot115)\approx58$ s. (d) $1-2{,}5e^{-1{,}5}\approx0{,}44$.`,
    trampas: [
      r`$\operatorname{Var}=\lambda t\operatorname{Var}(Y)$: falta $E(Y)^2$.`,
      r`Mezclar minutos y segundos en la tasa.`,
      r`Tratar un milisegundo como infinitesimal: $h$ es pequeño **relativo a** $1/\lambda$.`
    ]
  },

  /* -------------------------------------------------- el bono catastrófico */
  {
    id: 'j-catbond',
    mundo: 'mercado',
    nombre: 'El bono catastrófico',
    fuente: 'Caso real · bonos por terremoto para Chile',
    resumen: r`Un bono que se pierde si hay un terremoto en la zona cubierta. Adelgazamiento, probabilidad de pérdida, el spread justo y dónde cayó el sismo.`,
    contexto: r`Un **bono catastrófico** traspasa un riesgo de desastre a los inversionistas: pagan un interés alto, pero pierden el capital si ocurre el evento. El Banco Mundial ha colocado bonos por terremoto para Chile (2018, junto a la Alianza del Pacífico, y 2023). Su gatillo es **paramétrico**: depende de la magnitud, la profundidad y la ubicación del sismo, no de los daños, así que el dinero llega en días. Chile ha tenido del orden de una decena de terremotos de magnitud 8 o más desde 1900.`,
    enunciado: r`Un bono catastrófico a $3$ años: si ocurre un sismo que activa el gatillo (magnitud $\ge8$ dentro de la zona cubierta), los inversionistas pierden el capital. Modelo estilizado: los sismos de magnitud $\ge8$ llegan como Poisson con $\lambda=0{,}1$ por año, y cada uno cae en la zona cubierta con probabilidad $p=0{,}4$, independientemente.

(a) ¿Tasa de los sismos que activan el gatillo?

(b) ¿Probabilidad de que el inversionista pierda el capital en los $3$ años?

(c) Ocurrieron $2$ sismos de magnitud $\ge8$ **fuera** de la zona. ¿Cambia la probabilidad de (b)?

(d) Si en los $3$ años hubo exactamente $2$ sismos de magnitud $\ge8$, ¿probabilidad de que el bono haya sobrevivido?

(e) Ignorando el descuento y la aversión al riesgo, ¿qué tasa anual extra (*spread*) compensa la pérdida esperada?

(f) Si hubo exactamente un sismo gatillo en los $3$ años, ¿probabilidad de que haya sido en el primer año?`,
    estrategia: r`Los sismos gatillo son un [[prop-pp-marcas|adelgazamiento]]: Poisson de tasa $\lambda p$, **independiente** de los que caen fuera. Dado el total, cada sismo es gatillo con probabilidad $p$. Y un solo evento en un intervalo es [[prop-pp-wk|uniforme]].`,
    fases: [
      {
        id: 'j-catbond/f1', tipo: 'numero', unidad: 'por año',
        md: r`(a) ¿Tasa de los sismos gatillo?`,
        respuesta: 0.04,
        porque: r`$\lambda p=0{,}1\cdot0{,}4=0{,}04$ por año.`
      },
      {
        id: 'j-catbond/f2', tipo: 'numero',
        md: r`(b) ¿Probabilidad de perder el capital en $3$ años?`,
        respuesta: 1 - Math.exp(-0.12),
        trampas: [{ valor: 0.12, md: r`$\lambda pt=0{,}12$ es la **media** de sismos gatillo, no una probabilidad (aunque aquí se parecen).` }],
        porque: r`$1-P(\text{ningún gatillo})=1-e^{-0{,}04\cdot3}=1-e^{-0{,}12}\approx0{,}1131$.`
      },
      {
        id: 'j-catbond/f3', tipo: 'opcion',
        md: r`(c) Hubo $2$ sismos de magnitud $\ge8$ fuera de la zona. La probabilidad de perder el capital…`,
        opciones: [
          { md: 'no cambia: los de fuera son independientes de los gatillo' },
          { md: 'sube: hay más actividad sísmica', no: r`En el modelo la tasa es conocida; la actividad fuera de la zona es otro Poisson, independiente.` },
          { md: 'baja: ya «se descargó» la falla', no: r`Eso es memoria; el Poisson no la tiene.` },
          { md: r`pasa a ser $(0{,}6)^2$`, no: r`Eso sería condicionar en el total de sismos, no en los de fuera.` }
        ],
        correcta: 0,
        porque: r`Adelgazamiento: los gatillo, $\text{PP}(\lambda p)$, y los de fuera, $\text{PP}(\lambda(1-p))$, son **independientes**.`
      },
      {
        id: 'j-catbond/f4', tipo: 'numero',
        md: r`(d) Hubo exactamente $2$ sismos de magnitud $\ge8$ en los $3$ años. ¿Probabilidad de que el bono haya sobrevivido?`,
        respuesta: 0.36,
        trampas: [{ valor: 0.6, md: r`Eso es para **un** sismo. Los dos tienen que caer fuera.` }],
        porque: r`Dado el total, cada sismo es gatillo con probabilidad $0{,}4$, independientemente: sobrevive si ambos caen fuera, $0{,}6^2=0{,}36$.`
      },
      {
        id: 'j-catbond/f5', tipo: 'numero', unidad: '% anual',
        md: r`(e) ¿*Spread* anual que compensa la pérdida esperada, en porcentaje?`,
        respuesta: 4, tol: 0.05,
        pista: r`En un intervalo corto $h$, la probabilidad de perder el capital es $\approx\lambda ph$.`,
        porque: r`Mientras el bono vive, se pierde a razón $\lambda p=0{,}04$ por año (es la intensidad del primer gatillo): un *spread* de $4\,\%$ anual. Los bonos reales pagan más que la pérdida esperada: el resto premia el riesgo.`
      },
      {
        id: 'j-catbond/f6', tipo: 'numero',
        md: r`(f) Hubo exactamente un sismo gatillo en los $3$ años. ¿Probabilidad de que haya sido en el primer año?`,
        respuesta: 1 / 3,
        porque: r`Un único evento en $(0,3]$ es uniforme: $1/3$.`
      },
      {
        id: 'j-catbond/bonus', tipo: 'numero', bonus: true, unidad: 'años',
        md: r`**Bonus.** ¿Tiempo esperado hasta el primer sismo gatillo?`,
        respuesta: 25,
        porque: r`$\exp(0{,}04)$: media $1/0{,}04=25$ años.`
      }
    ],
    desarrollo: [
      { md: r`(a) Cada sismo se marca «gatillo» con probabilidad $p=0{,}4$, independientemente: los gatillo forman un $\text{PP}(\lambda p)=\text{PP}(0{,}04)$.`, por: 'adelgazamiento (Rincón ej. 129)' },
      { md: r`(b) $P(\text{pérdida})=1-P(N^g_3=0)=1-e^{-0{,}12}\approx0{,}1131$.`, por: 'Prop. 4.1' },
      { md: r`(c) $N^g$ y $N^f$ (los de fuera) son independientes: saber $N^f_3=2$ no cambia nada.`, por: 'independencia de los adelgazados' },
      { md: r`(d) $N^g_3\mid(N_3=2)\sim\text{bin}(2;0{,}4)$: $P(N^g_3=0)=0{,}36$.`, por: 'marcas iid' },
      { md: r`(e) El primer gatillo $\tau\sim\exp(0{,}04)$: $P(\tau\le t+h\mid\tau>t)\approx0{,}04h$. Un *spread* $s$ por año compensa si $s=0{,}04$.`, por: 'intensidad = pérdida esperada por unidad de tiempo' },
      { md: r`(f) Dado $N^g_3=1$, el instante es $\text{unif}(0,3)$: $P(\le1)=1/3$.`, por: 'Rincón ej. 130' }
    ],
    compacto: r`Gatillo $=\text{PP}(\lambda p)=\text{PP}(0{,}04)$ ⟂ los de fuera.

(b) $1-e^{-0{,}12}\approx0{,}113$. (c) No cambia. (d) $0{,}6^2=0{,}36$. (e) $\lambda p=4\,\%$ anual. (f) $1/3$.`,
    trampas: [
      r`Creer que los sismos fuera de la zona informan sobre los de dentro.`,
      r`En (d), olvidar que son $2$ sismos: $0{,}6^2$, no $0{,}6$.`,
      r`Confundir la media $\lambda pt$ con la probabilidad $1-e^{-\lambda pt}$ (se parecen solo si es pequeña).`
    ]
  },

  /* -------------------------------------------------- CreditRisk+ */
  {
    id: 'j-creditrisk',
    mundo: 'mercado',
    nombre: 'CreditRisk+: el año malo',
    fuente: 'Caso real · Credit Suisse First Boston, 1997',
    resumen: r`Impagos con una intensidad gama: media, varianza, el año sin impagos, la cola y lo que un mal año dice del siguiente.`,
    contexto: r`CreditRisk+ (Credit Suisse First Boston, 1997) es un modelo de riesgo de crédito de cartera: los impagos son Poisson, pero su intensidad depende de factores del ciclo económico con distribución gama. Así el número de impagos queda **binomial negativo**, con una cola mucho más pesada que la del Poisson. La crisis de 2008 mostró por qué importa: los impagos llegan en racimos, porque todos los deudores comparten la misma economía.`,
    enunciado: r`Los impagos de una cartera forman un Poisson mixto: dado $\Lambda=\lambda$, el número de impagos en un año es $\text{Poisson}(\lambda)$, y la intensidad $\Lambda$ —que resume el ciclo— es gama de **forma** $k=2$ y **tasa** $\beta=1/2$ (media $4$, varianza $8$). La misma $\Lambda$ rige todos los años del ciclo.

(a) Media y varianza del número de impagos en un año.

(b) Probabilidad de un año sin impagos. Compárela con la de un Poisson de media $4$.

(c) Probabilidad de $10$ o más impagos en un año, contra el Poisson$(4)$.

(d) Covarianza entre los impagos del año 1 y los del año 2.

(e) ¿Tiene incrementos independientes?

(f) Este año hubo $8$ impagos. ¿Cuántos esperas el próximo año?`,
    estrategia: r`Condiciona en $\Lambda$ ([[prop-pp-mixto|Prop. 4.12]]). Para (b) y (c), la [[prop-pp-gama-mezcla|mezcla gama da una binomial negativa]]. Para (f), Bayes: los impagos observados actualizan $\Lambda$.`,
    fases: [
      {
        id: 'j-creditrisk/f1', tipo: 'numero',
        md: r`(a) ¿$\operatorname{Var}(X_1)$?`,
        respuesta: 12,
        trampas: [{ valor: 4, md: r`Esa sería la varianza de un Poisson. La mezcla agrega $\operatorname{Var}(\Lambda)=8$.` }],
        porque: r`$E(\Lambda)+\operatorname{Var}(\Lambda)=4+8=12$ (y la media es $4$).`
      },
      {
        id: 'j-creditrisk/f2', tipo: 'numero',
        md: r`(b) ¿Probabilidad de un año sin impagos?`,
        respuesta: 1 / 9,
        trampas: [{ valor: Math.exp(-4), md: r`Ese es el Poisson$(4)$. Hay que promediar $e^{-\Lambda}$ sobre la gama.` }],
        pista: r`$E(e^{-\Lambda})=\big(\frac\beta{\beta+1}\big)^k$.`,
        porque: r`$\big(\frac{1/2}{3/2}\big)^2=\frac19\approx0{,}111$, contra $e^{-4}\approx0{,}018$: seis veces más años limpios…`
      },
      {
        id: 'j-creditrisk/f3', tipo: 'numero', tol: 5e-4,
        md: r`(c) ¿$P(X_1\ge10)$?`,
        respuesta: Math.pow(2 / 3, 10) * 13 / 3,
        pista: r`Binomial negativa: $P(X_1=n)=(n+1)\frac19\big(\frac23\big)^n$.`,
        porque: r`$\sum_{n\ge10}(n+1)\frac19(\frac23)^n=(\frac23)^{10}\frac{13}3\approx0{,}0751$, contra $\approx0{,}0081$ del Poisson$(4)$: …y nueve veces más años desastrosos. Media igual, colas distintas.`
      },
      {
        id: 'j-creditrisk/f4', tipo: 'numero',
        md: r`(d) ¿$\operatorname{Cov}(X_1,\ X_2-X_1)$?`,
        respuesta: 8,
        porque: r`$st\operatorname{Var}(\Lambda)=1\cdot1\cdot8=8>0$.`
      },
      {
        id: 'j-creditrisk/f5', tipo: 'opcion',
        md: r`(e) ¿Tiene incrementos independientes?`,
        opciones: [
          { md: r`No: la covarianza de (d) es positiva` },
          { md: r`Sí: dado $\Lambda$, es Poisson`, no: r`Dado $\Lambda$ sí; sin condicionar, no. La $\Lambda$ común los conecta.` },
          { md: 'Sí, pero no estacionarios', no: r`Al revés: estacionarios sí, independientes no.` }
        ],
        correcta: 0,
        porque: r`Covarianza $8\ne0$: un año malo hace más probable otro año malo. Es la lección de 2008.`
      },
      {
        id: 'j-creditrisk/bonus', tipo: 'numero', bonus: true,
        md: r`**Bonus (f).** Hubo $8$ impagos este año. ¿Cuántos esperas el próximo?`,
        respuesta: 10 / 1.5,
        pista: r`$\Lambda\mid(X_1=8)\sim\text{gama}(k+8,\ \beta+1)$.`,
        porque: r`$E(\Lambda\mid X_1=8)=\frac{2+8}{1/2+1}=\frac{10}{1{,}5}\approx6{,}67$, más que la media $4$: el modelo aprende que el ciclo es malo.`
      }
    ],
    desarrollo: [
      { md: r`(a) $E(X_1)=E(\Lambda)=4$; $\operatorname{Var}(X_1)=E(\Lambda)+\operatorname{Var}(\Lambda)=12$.`, por: 'Prop. 4.12' },
      { md: r`(b) $P(X_1=0)=E(e^{-\Lambda})=\int_0^\infty e^{-\lambda}\frac{\beta^k\lambda^{k-1}e^{-\beta\lambda}}{(k-1)!}d\lambda=\big(\frac\beta{\beta+1}\big)^k=\frac19$.`, por: 'generadora de la gama' },
      { md: r`(c) $X_1\sim\text{BN}$: $P(X_1=n)=\binom{n+1}n(\frac13)^2(\frac23)^n$, y $\sum_{n\ge m}(n+1)\frac19(\frac23)^n=(\frac23)^m\frac{m+3}3$; con $m=10$, $\approx0{,}0751$.`, por: 'mezcla gama' },
      { md: r`(d) $\operatorname{Cov}(X_1,X_2-X_1)=\operatorname{Var}(\Lambda)=8$.`, por: 'covarianza total' },
      { md: r`(e) No independientes (covarianza $\ne0$), sí estacionarios.`, por: 'Prop. 4.12' },
      { md: r`(f) $\Lambda\mid(X_1=8)\sim\text{gama}(10,\ 3/2)$ y $E(X_2-X_1\mid X_1=8)=E(\Lambda\mid X_1=8)=20/3$.`, por: 'Bayes' }
    ],
    compacto: r`Condicionando en $\Lambda\sim\text{gama}(2,\frac12)$:

(a) $E=4$, $\operatorname{Var}=4+8=12$. (b) $(\frac13)^2=\frac19$ vs $e^{-4}$. (c) BN: $(\frac23)^{10}\frac{13}3\approx0{,}075$ vs $0{,}008$. (d) $\operatorname{Var}\Lambda=8$. (e) No. (f) $\frac{10}{3/2}\approx6{,}67$.`,
    trampas: [
      r`Poner $\operatorname{Var}(X_1)=E(X_1)$ como si fuera Poisson.`,
      r`Calcular $P(X_1=0)$ como $e^{-E(\Lambda)}$: se promedia $e^{-\Lambda}$, no $\Lambda$.`,
      r`Confundir la forma/tasa de la gama con forma/escala.`
    ]
  },

  /* -------------------------------------------------- PIN (secreto) */
  {
    id: 'j-pin',
    mundo: 'mercado',
    secreto: true,
    nombre: 'El modelo PIN (jefe secreto)',
    fuente: 'Caso real · Easley, Kiefer, O’Hara y Paperman, 1996',
    resumen: r`Operadores informados y no informados, días con y sin noticia. Adelgazamiento, mezcla y Bayes: la probabilidad de operar contra alguien que sabe más.`,
    contexto: r`El modelo PIN (*probability of informed trading*) de Easley, Kiefer, O’Hara y Paperman (1996) es uno de los más usados en microestructura: con solo contar compras y ventas por día, estima qué fracción de las órdenes viene de operadores con información privada. Se ha usado para estudiar el costo de capital, los anuncios de resultados y el contenido informativo del flujo de órdenes.`,
    enunciado: r`Cada día, con probabilidad $\alpha=0{,}3$ hay información privada; si la hay, es mala con probabilidad $\delta=0{,}5$ y buena con $1-\delta$. Los operadores no informados compran según un Poisson de tasa $\varepsilon=40$ por día y venden según otro, independiente, de la misma tasa. Los informados llegan a tasa $\mu=50$ por día: compran si la noticia es buena y venden si es mala.

(a) ¿Número esperado de compras en un día?

(b) Varianza del número de compras en un día. ¿Es Poisson?

(c) Calcule la probabilidad de operar con un informado, $\text{PIN}=\frac{\alpha\mu}{\alpha\mu+2\varepsilon}$.

(d) ¿Son independientes las compras y las ventas de un día? Calcule su covarianza.

(e) Un día hubo $70$ compras y $42$ ventas. ¿Probabilidad de que haya habido noticia buena?`,
    estrategia: r`Condicional en el tipo de día todo es Poisson: compras a tasa $\varepsilon$ o $\varepsilon+\mu$ ([[prop-pp-suma|superposición]]). Sin condicionar es un [[prop-pp-mixto|Poisson mixto]] con mezclante discreta. (e) es Bayes con verosimilitudes Poisson.`,
    fases: [
      {
        id: 'j-pin/f1', tipo: 'numero',
        md: r`(a) ¿$E(B)$, compras esperadas en un día?`,
        respuesta: 47.5,
        porque: r`$\varepsilon+\alpha(1-\delta)\mu=40+0{,}15\cdot50=47{,}5$.`
      },
      {
        id: 'j-pin/f2', tipo: 'numero', tol: 0.5,
        md: r`(b) ¿$\operatorname{Var}(B)$?`,
        respuesta: 47.5 + 0.15 * 0.85 * 2500,
        trampas: [{ valor: 47.5, md: r`Eso sería si $B$ fuera Poisson. La tasa es $40$ u $90$ según el día: falta $\operatorname{Var}(\Lambda_B)$.` }],
        porque: r`$\Lambda_B\in\{40,90\}$ con probabilidades $0{,}85$ y $0{,}15$: $\operatorname{Var}(\Lambda_B)=0{,}15\cdot0{,}85\cdot50^2=318{,}75$. $\operatorname{Var}(B)=47{,}5+318{,}75=366{,}25$: no es Poisson.`
      },
      {
        id: 'j-pin/f3', tipo: 'numero',
        md: r`(c) ¿PIN?`,
        respuesta: 15 / 95,
        porque: r`$\frac{0{,}3\cdot50}{0{,}3\cdot50+80}=\frac{15}{95}\approx0{,}158$: cerca del $16\,\%$ de las órdenes vienen de informados.`
      },
      {
        id: 'j-pin/f4', tipo: 'numero',
        md: r`(d) ¿$\operatorname{Cov}(B,S)$?`,
        respuesta: -56.25,
        pista: r`Dado el tipo de día son independientes; $E(B\mid\cdot)=40+50\cdot\mathbf 1_{\text{buena}}$ y $E(S\mid\cdot)=40+50\cdot\mathbf 1_{\text{mala}}$.`,
        porque: r`$\operatorname{Cov}=\mu^2\operatorname{Cov}(\mathbf 1_{\text{buena}},\mathbf 1_{\text{mala}})=2500(0-0{,}15\cdot0{,}15)=-56{,}25$: negativa, porque un día de compras informadas no es de ventas informadas.`
      },
      {
        id: 'j-pin/f5', tipo: 'numero',
        md: r`(e) $70$ compras y $42$ ventas: ¿probabilidad de noticia buena?`,
        respuesta: (() => { const g = 0.15 / 0.7 * Math.exp(-50) * Math.pow(2.25, 70), m = 0.15 / 0.7 * Math.exp(-50) * Math.pow(2.25, 42); return g / (1 + g + m); })(),
        pista: r`Compara $0{,}15\,e^{-90}90^{70}e^{-40}40^{42}$ (buena), $0{,}7\,e^{-40}40^{70}e^{-40}40^{42}$ (sin noticia) y $0{,}15\,e^{-40}40^{70}e^{-90}90^{42}$ (mala): los factoriales se cancelan.`,
        porque: r`Cociente buena/sin noticia: $\frac{0{,}15}{0{,}7}e^{-50}(\frac94)^{70}\approx186$; mala/sin noticia $\approx10^{-8}$. $P(\text{buena}\mid B,S)\approx\frac{186}{187}\approx0{,}995$.`
      }
    ],
    desarrollo: [
      { md: r`Condicional en el día, compras y ventas son Poisson independientes: sin noticia $(\varepsilon,\varepsilon)$; buena $(\varepsilon+\mu,\varepsilon)$; mala $(\varepsilon,\varepsilon+\mu)$, por superposición.`, por: 'superposición' },
      { md: r`(a) $E(B)=\varepsilon+\alpha(1-\delta)\mu=47{,}5$.`, por: 'esperanza total' },
      { md: r`(b) $\operatorname{Var}(B)=E(\Lambda_B)+\operatorname{Var}(\Lambda_B)=47{,}5+318{,}75=366{,}25$.`, por: 'Poisson mixto' },
      { md: r`(c) $\text{PIN}=\frac{15}{95}\approx0{,}158$.`, por: 'reemplazar' },
      { md: r`(d) $\operatorname{Cov}(B,S)=E[\operatorname{Cov}(B,S\mid\cdot)]+\operatorname{Cov}(E[B\mid\cdot],E[S\mid\cdot])=0+\mu^2(-0{,}15^2)=-56{,}25$.`, por: 'covarianza total' },
      { md: r`(e) Bayes con verosimilitudes Poisson: $P(\text{buena}\mid70,42)\approx0{,}995$.`, por: 'Bayes' }
    ],
    compacto: r`Dado el día: $B\sim\text{Poisson}(\varepsilon+\mu\mathbf 1_G)$, $S\sim\text{Poisson}(\varepsilon+\mu\mathbf 1_M)$, independientes.

(a) $47{,}5$. (b) $47{,}5+318{,}75=366{,}25$. (c) $15/95\approx0{,}158$. (d) $-56{,}25$. (e) $\approx0{,}995$.`,
    trampas: [
      r`Tratar $B$ como Poisson$(47{,}5)$: es una mezcla.`,
      r`Decir que $B$ y $S$ son independientes porque cada flujo lo es: comparten el tipo de día.`,
      r`En (e), olvidar las probabilidades a priori ($0{,}7$, $0{,}15$, $0{,}15$).`
    ]
  }
];
