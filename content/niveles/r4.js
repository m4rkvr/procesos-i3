/* ============================================================
   content/niveles/r4.js — Salto 4 · Nacimiento y muerte: inventarios y colas
   (Rincón §5.4, pp. 159–164: generador, (5.11), postulados, Ej. 5.10–5.12,
    derivación intuitiva de Kolmogorov)
   ============================================================ */

const r = String.raw;

export default {
  id: 'r4',
  mundo: 'riesgo',
  num: 4,
  titulo: 'Subir y bajar de a uno',
  corto: 'Nacimiento y muerte',
  bajada: r`El inventario de un creador de mercado, la cola de órdenes en el motor de una bolsa, los clientes esperando en una mesa: suben y bajan de a uno. Son procesos de nacimiento y muerte.`,
  vineta: 'saltos',
  apunte: '—',
  rincon: '§5.4, pp. 159–164',
  bloques: [
    { t: 'h', txt: 'El generador tridiagonal' },
    {
      t: 'res', id: 'def-nym', kind: 'def', rot: '§5.4 · Rincón', nombre: 'Proceso de nacimiento y muerte', hot: true,
      hip: r`Tasas de nacimiento $\lambda_0,\lambda_1,\dots>0$ y de muerte $\mu_1,\mu_2,\dots>0$ ($\mu_0=0$).`,
      tes: r`Es la cadena en $\{0,1,\dots\}$ con generador
$$G=\begin{pmatrix}-\lambda_0&\lambda_0&0&0&\cdots\\\mu_1&-(\lambda_1+\mu_1)&\lambda_1&0&\cdots\\0&\mu_2&-(\lambda_2+\mu_2)&\lambda_2&\cdots\\\vdots&&\ddots&\ddots&\ddots\end{pmatrix}.$$
En $i$ se queda un $\exp(\lambda_i+\mu_i)$ y salta a $i+1$ con probabilidad $\frac{\lambda_i}{\lambda_i+\mu_i}$ o a $i-1$ con $\frac{\mu_i}{\lambda_i+\mu_i}$ (5.11).`,
      sim: r`$p_{i,i+1}=\frac{\lambda_i}{\lambda_i+\mu_i},\quad p_{i,i-1}=\frac{\mu_i}{\lambda_i+\mu_i}$`,
      idea: r`Dos relojes en cada estado: el del próximo nacimiento ($\lambda_i$) y el de la próxima muerte ($\mu_i$). Gana el primero.`,
      rincon: [r`Rincón da también la versión por postulados: en un intervalo $h$, $p_{i,i+1}(h)=\lambda_ih+o(h)$, $p_{i,i-1}(h)=\mu_ih+o(h)$ y $p_{ii}(h)=1-(\lambda_i+\mu_i)h+o(h)$. El Poisson es el caso $\lambda_i=\lambda$, $\mu_i=0$ (Ej. 5.10).`]
    },
    {
      t: 'tabla', titulo: 'Nacimiento y muerte en una mesa de dinero',
      cols: ['Qué es $X_t$', 'Nacimiento $\\lambda_i$', 'Muerte $\\mu_i$'],
      filas: [
        ['Inventario de un creador de mercado (desplazado)', 'le venden: compra una unidad', 'le compran: vende una unidad'],
        ['Mensajes en la cola del motor de calce (M/M/1)', r`llegan a tasa $\lambda$`, r`se procesan a tasa $\mu$ (si hay alguno)`],
        ['Clientes esperando con $c$ operadores', r`llamadas a tasa $\lambda$`, r`$\min(i,c)\,\mu$: cada operador ocupado termina a $\mu$`],
        ['Órdenes vivas en el mejor precio', r`órdenes límite nuevas a tasa $\lambda$`, r`cancelaciones $i\theta$ más órdenes de mercado $\mu$`]
      ]
    },
    {
      t: 'res', id: 'prop-kolm-nym', kind: 'prop', rot: 'pp. 162–164', nombre: 'Kolmogorov para nacimiento y muerte',
      hip: r`Proceso de nacimiento y muerte.`,
      tes: r`**Retrospectiva:** $p_{ij}'(t)=\lambda_ip_{i+1,j}(t)+\mu_ip_{i-1,j}(t)-(\lambda_i+\mu_i)p_{ij}(t)$ (con $p_{0j}'=\lambda_0p_{1j}-\lambda_0p_{0j}$).

**Prospectiva:** $p_{ij}'(t)=\lambda_{j-1}p_{i,j-1}(t)+\mu_{j+1}p_{i,j+1}(t)-(\lambda_j+\mu_j)p_{ij}(t)$.`,
      sim: r`atrás: se mira desde $i$; adelante: se mira hacia $j$`,
      idea: r`Retrospectiva: en el primer instante, desde $i$, nace uno ($\lambda_i$), muere uno ($\mu_i$) o nada. Prospectiva: en el último instante se llega a $j$ desde $j-1$ (un nacimiento, $\lambda_{j-1}$) o desde $j+1$ (una muerte, $\mu_{j+1}$).`,
      origen: 'rincon',
      demo: [
        { md: r`$[0,t+h]=[0,h]\cup[h,t+h]$: $p_{ij}(t+h)=\lambda_ih\,p_{i+1,j}(t)+\mu_ih\,p_{i-1,j}(t)+(1-(\lambda_i+\mu_i)h)p_{ij}(t)+o(h)$. Restar $p_{ij}(t)$, dividir por $h$ y $h\to0$.`, por: 'retrospectiva' },
        { md: r`$[0,t+h]=[0,t]\cup[t,t+h]$: $p_{ij}(t+h)=p_{i,j-1}(t)\lambda_{j-1}h+p_{i,j+1}(t)\mu_{j+1}h+p_{ij}(t)(1-(\lambda_j+\mu_j)h)+o(h)$; igual.`, por: 'prospectiva' }
      ]
    },
    { t: 'h', txt: 'El equilibrio de un nacimiento y muerte' },
    {
      t: 'res', id: 'prop-nym-pi', kind: 'prop', rot: 'Extra · con la Prop. 5.8', nombre: 'Balance entre vecinos', hot: true,
      hip: r`Proceso de nacimiento y muerte (finito, o infinito con $\sum_n\rho_n<\infty$), $\rho_0=1$, $\rho_n=\frac{\lambda_0\lambda_1\cdots\lambda_{n-1}}{\mu_1\mu_2\cdots\mu_n}$.`,
      tes: r`La distribución estacionaria es $\pi_n=\rho_n\big/\sum_k\rho_k$, y cumple el **balance detallado** $\pi_n\lambda_n=\pi_{n+1}\mu_{n+1}$. Ejemplo: la cola M/M/1 ($\lambda_n=\lambda$, $\mu_n=\mu$, $\rho=\lambda/\mu<1$) tiene $\pi_n=(1-\rho)\rho^n$, una geométrica.`,
      sim: r`$\pi_n\lambda_n=\pi_{n+1}\mu_{n+1}$`,
      idea: r`A la larga, el flujo de $n$ a $n+1$ iguala al de $n+1$ a $n$: entre vecinos se pasa tantas veces hacia arriba como hacia abajo.`,
      origen: 'extension',
      demo: [
        { md: r`$\pi G=0$ en la columna $0$: $-\pi_0\lambda_0+\pi_1\mu_1=0$, así que $\pi_1\mu_1=\pi_0\lambda_0$.`, por: 'Prop. 5.8 (salto 7)' },
        { md: r`En la columna $n$: $\pi_{n-1}\lambda_{n-1}-\pi_n(\lambda_n+\mu_n)+\pi_{n+1}\mu_{n+1}=0$. Si $\pi_{n-1}\lambda_{n-1}=\pi_n\mu_n$, queda $\pi_{n+1}\mu_{n+1}=\pi_n\lambda_n$. Por inducción, balance entre todos los vecinos.`, por: 'inducción' },
        { md: r`Iterando, $\pi_n=\pi_0\rho_n$, y $\pi_0$ sale de normalizar. Con $\lambda_n=\lambda$, $\mu_n=\mu$: $\rho_n=\rho^n$ y $\pi_n=(1-\rho)\rho^n$.`, por: 'serie geométrica' }
      ]
    },
    {
      t: 'reto', id: 'r4-predice', tipo: 'opcion', valor: 5,
      md: r`**Predice.** Un creador de mercado tiene un límite de inventario de $\pm2$. Le venden más de lo que le compran (tasa $3$ contra $2$ por minuto). ¿Dónde pasa la mayor parte del tiempo?`,
      opciones: ['En $+2$, el tope de compras', 'En $0$, porque sus cotizaciones son simétricas', 'Repartido en partes iguales'],
      correcta: 0,
      porque: r`Con flujo desbalanceado el inventario se arrastra hacia el lado donde le venden: $\pi_q\propto(3/2)^{q}$, y $+2$ se lleva un $38\,\%$ del tiempo. Por eso los creadores de mercado **inclinan** sus precios según su inventario (Avellaneda y Stoikov, 2008). Míralo en la figura.`
    },
    {
      t: 'fig', fig: 'inventario', id: 'fig-inventario', corto: 'Inventario',
      titulo: r`El inventario de un creador de mercado: nacimiento y muerte con topes`,
      uso: r`Mueve la tasa a la que le venden ($\lambda$), a la que le compran ($\mu$) y el tope de inventario. Se ve la primera hora de diez simuladas.`,
      md: r`Arriba, el inventario $q_t$ saltando de a uno: sube cuando un cliente le vende (nacimiento) y baja cuando le compra (muerte); en el tope deja de ofrecer ese lado. A la derecha, la fracción del tiempo en cada nivel durante diez horas simuladas contra $\pi_q$ del balance detallado (las rayas).`
    },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'reto', id: 'r4-d1', tipo: 'numero',
      md: r`Un proceso de nacimiento y muerte tiene $\lambda_3=4$ y $\mu_3=6$. ¿Cuál es la tasa de salida del estado $3$?`,
      respuesta: 10,
      porque: r`$\lambda_3+\mu_3=10$: la estancia en $3$ es $\exp(10)$, de media $0{,}1$.`
    },
    {
      t: 'reto', id: 'r4-d2', tipo: 'numero',
      md: r`Con $\lambda_3=4$ y $\mu_3=6$, ¿probabilidad de que el próximo salto desde $3$ sea hacia $4$?`,
      respuesta: 0.4,
      porque: r`$\frac{\lambda_3}{\lambda_3+\mu_3}=\frac4{10}=0{,}4$.`
    },
    {
      t: 'reto', id: 'r4-d3', tipo: 'numero',
      md: r`Cola M/M/1 del motor de calce: llegan $\lambda=0{,}8$ mensajes por microsegundo y se procesan $\mu=1$. ¿Fracción del tiempo con la cola **vacía**?`,
      respuesta: 0.2,
      porque: r`$\pi_0=1-\rho=1-0{,}8=0{,}2$.`
    },
    {
      t: 'reto', id: 'r4-d4', tipo: 'numero',
      md: r`Misma cola. ¿Número medio de mensajes en el sistema, $\sum_nn\pi_n$?`,
      respuesta: 4,
      trampas: [{ valor: 0.8, md: r`Eso es $\rho$. La media de la geométrica $(1-\rho)\rho^n$ es $\rho/(1-\rho)$.` }],
      porque: r`$\rho/(1-\rho)=0{,}8/0{,}2=4$.`
    },
    {
      t: 'reto', id: 'r4-d5', tipo: 'numero',
      md: r`Inventario en $\{0,1,2\}$ (desplazado) con $\lambda_0=\lambda_1=3$ y $\mu_1=\mu_2=2$. ¿Cuánto vale $\pi_2$?`,
      respuesta: 2.25 / (1 + 1.5 + 2.25),
      pista: r`$\rho_1=3/2$, $\rho_2=(3/2)^2$; normaliza.`,
      porque: r`$\pi\propto(1;\ 1{,}5;\ 2{,}25)$, que suma $4{,}75$: $\pi_2=2{,}25/4{,}75\approx0{,}4737$.`
    },
    {
      t: 'reto', id: 'r4-d6', tipo: 'opcion',
      md: r`Con $c=2$ operadores que atienden cada uno a tasa $\mu$, ¿cuál es la tasa de muerte con $5$ clientes en el sistema?`,
      opciones: [
        { md: r`$2\mu$` },
        { md: r`$5\mu$`, no: r`Solo hay dos operadores: los otros tres clientes esperan sin ser atendidos.` },
        { md: r`$\mu$`, no: r`Con dos operadores ocupados, cualquiera de los dos puede terminar: $\min$ de dos relojes.` },
        { md: r`$\mu/2$`, no: r`Más operadores aceleran, no frenan.` }
      ],
      correcta: 0,
      porque: r`$\mu_n=\min(n,c)\,\mu=2\mu$: dos relojes $\exp(\mu)$ compitiendo, como en la central del apunte.`
    },
    {
      t: 'reto', id: 'r4-d7', tipo: 'vf',
      md: r`En un proceso de nacimiento y muerte, $p_{i,i+2}(h)=o(h)$ cuando $h\to0$.`,
      correcta: true,
      porque: r`Para subir dos hacen falta dos saltos en un intervalo diminuto: probabilidad $o(h)$. Es lo que dice que la cadena se mueve de a uno.`
    }
  ]
};
