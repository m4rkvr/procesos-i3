/* ============================================================
   content/niveles/p6.js — Tick 6 · El reloj del día: Poisson no homogéneo
   (Rincón §4.3: Def. 4.4, Prop. 4.8–4.10, ej. 134;
    Alegría, «El proceso de Poisson» §10)
   ============================================================ */

const r = String.raw;

export default {
  id: 'p6',
  mundo: 'mercado',
  num: 6,
  titulo: 'El reloj del día',
  corto: 'Poisson no homogéneo',
  bajada: r`En la bolsa se opera mucho al abrir y al cerrar, y poco a mediodía. Con una tasa que cambia, $N_t$ sigue siendo Poisson: de media $\Lambda(t)=\int_0^t\lambda$.`,
  vineta: 'ucurva',
  apunte: 'Poisson §10',
  rincon: '§4.3, pp. 129–132',
  bloques: [
    { t: 'h', txt: 'Una tasa que depende de la hora' },
    {
      t: 'p',
      md: r`La actividad de una bolsa tiene forma de **U**: un estallido al abrir (se procesa la información de la noche), una calma a mediodía y otro estallido al cerrar (fondos que rebalancean al precio de cierre). Está documentado desde los años 80 y se ve en cualquier acción líquida. Un $\lambda$ constante no lo captura.`
    },
    {
      t: 'p', fuente: 'Alegría · Poisson §10',
      md: r`Se considera ahora que el parámetro no es una constante sino una función del tiempo.`
    },
    {
      t: 'res', id: 'def-pp-nohomo', kind: 'def', rot: 'Def. 4.4 · §10', nombre: 'Proceso de Poisson no homogéneo', hot: true,
      hip: r`$\lambda(t)\ge0$, localmente integrable; $\Lambda(t)=\int_0^t\lambda(u)\,du$.`,
      tes: r`Un proceso de Poisson no homogéneo de función de intensidad $\lambda(t)$ es un proceso con $N_0=0$, trayectorias no decrecientes, incrementos independientes y tal que
$$N_{t+s}-N_s\sim\text{Poisson}\Big(\int_s^{s+t}\lambda(u)\,du\Big).$$
Equivalentemente (Rincón): incrementos independientes y $P(N_{t+h}-N_t=1)=\lambda(t)h+o(h)$, $P(N_{t+h}-N_t\ge2)=o(h)$.`,
      sim: r`$N_{t+s}-N_s\sim\text{Poisson}\big(\Lambda(t+s)-\Lambda(s)\big)$`,
      idea: r`Lo único que cambia es la **media** del incremento: el área bajo $\lambda$ en el intervalo, en vez de $\lambda\cdot$largo.`,
      rincon: [r`Rincón lo define con la versión infinitesimal (Def. 4.4) y demuestra que $X_t\sim\text{Poisson}(\Lambda(t))$ (Prop. 4.8, con las mismas ecuaciones del tick 5 cambiando $\lambda$ por $\lambda(t)$) y que el incremento es $\text{Poisson}(\Lambda(t+s)-\Lambda(s))$ (Prop. 4.9, con funciones generadoras de momentos).`]
    },
    {
      t: 'nota', tono: 'trampa', titulo: 'Ojo con los nombres en Rincón (p. 131)',
      md: r`Rincón llama a $\Lambda(t)$ «función de intensidad» y a $\lambda(t)$ «función de valor medio». Lo habitual es **al revés**: $\lambda(t)$ es la intensidad (la tasa instantánea) y $\Lambda(t)=E(N_t)$ es la función de valor medio. El apunte usa lo habitual. En una prueba, define tu notación y no habrá dudas.`
    },
    {
      t: 'nota', tono: 'trampa', titulo: 'Qué se pierde y qué no',
      md: r`Se pierden los incrementos **estacionarios** y la independencia (e igualdad de ley) de los tiempos entre eventos. **No** se pierde la propiedad de Markov: con incrementos independientes, el futuro dado el presente no depende del pasado. Rincón (p. 129) dice que «deja de cumplir la propiedad de Markov»; lo que deja de ser es una cadena **homogénea**: sus probabilidades de transición dependen del instante $s$.`
    },
    {
      t: 'reto', id: 'p6-predice', tipo: 'opcion', valor: 5,
      md: r`**Predice.** La intensidad de operaciones es $8$ por minuto al abrir y al cerrar, y $2$ a mediodía, en forma de U. ¿Cuándo se habrá hecho la **mitad** de las operaciones del día?`,
      opciones: ['A mediodía exacto, por simetría', 'Bastante antes de mediodía', 'Bastante después de mediodía'],
      correcta: 0,
      porque: r`Si la U es simétrica, el área bajo $\lambda$ hasta la mitad de la sesión es la mitad del total: $\Lambda(T/2)=\Lambda(T)/2$. En la figura, el reloj de negociación $\Lambda(t)$ marca la mitad justo a mediodía.`
    },
    {
      t: 'fig', fig: 'intradia', id: 'fig-intradia', corto: 'La U',
      titulo: r`La sesión con su U, y la misma sesión en «tiempo de negociación»`,
      uso: r`Elige la forma de $\lambda(t)$ y sortea otra sesión.`,
      md: r`Arriba, $\lambda(t)$ de 9:30 a 16:00. Al medio, una sesión simulada (por **adelgazamiento**: se proponen eventos a la tasa máxima y se acepta cada uno con probabilidad $\lambda(t)/\lambda_{\max}$). Abajo, la misma sesión dibujada en el reloj $\tau=\Lambda(t)$: los eventos quedan repartidos como un Poisson **homogéneo** de tasa $1$ (Prop. 4.10). Los racimos de la apertura y el cierre se estiran; la calma de mediodía se encoge.`
    },
    {
      t: 'res', id: 'prop-pp-cambio', kind: 'prop', rot: 'Prop. 4.10', nombre: 'Cambio de reloj: volver a lo homogéneo', hot: true,
      hip: r`$\{N_t\}$ no homogéneo con intensidad $\lambda(t)$ y $\Lambda(t)=\int_0^t\lambda$; $\Lambda^{-1}(t)=\inf\{u\ge0:\Lambda(u)=t\}$.`,
      tes: r`$\{N_{\Lambda^{-1}(t)}:t\ge0\}$ es un proceso de Poisson **homogéneo** de parámetro $1$.`,
      sim: r`$\tilde N_\tau=N_{\Lambda^{-1}(\tau)}\sim\text{PP}(1)$`,
      idea: r`Medir el tiempo en «unidades de actividad» en vez de minutos. En finanzas se llama **tiempo de negociación** (*business time*, *trading time*).`,
      origen: 'rincon',
      demo: [
        { md: r`Parte en cero y, como $\Lambda^{-1}$ es creciente, tiempos $0\le t_1<\cdots<t_n$ van a tiempos crecientes $\Lambda^{-1}(t_1)\le\cdots\le\Lambda^{-1}(t_n)$: los incrementos siguen siendo sobre intervalos disjuntos, luego independientes.`, por: 'Def. 4.3' },
        { md: r`$N_{\Lambda^{-1}(t+s)}-N_{\Lambda^{-1}(s)}\sim\text{Poisson}\big(\Lambda(\Lambda^{-1}(t+s))-\Lambda(\Lambda^{-1}(s))\big)=\text{Poisson}(t+s-s)=\text{Poisson}(t)$.`, por: r`$\Lambda(\Lambda^{-1}(t))=t$` }
      ]
    },
    {
      t: 'nota', tono: 'idea', titulo: 'Tiempo de negociación',
      md: r`La idea de cambiar el reloj del calendario por un reloj de actividad es vieja en finanzas (Clark, 1973; Ané y Geman, 2000): los retornos medidos «cada $1000$ operaciones» se parecen mucho más a una normal que los medidos «cada $5$ minutos». Es la Prop. 4.10 con datos.`
    },
    {
      t: 'res', id: 'prop-pp-t1nh', kind: 'prop', rot: 'Rincón ej. 134a', nombre: 'La primera espera',
      hip: r`$\{N_t\}$ no homogéneo, $\lambda(t)$, $\Lambda(t)$.`,
      tes: r`$P(T_1>t)=e^{-\Lambda(t)}$ y $f_{T_1}(t)=\lambda(t)e^{-\Lambda(t)}$. Los tiempos entre eventos **no** son independientes ni idénticamente distribuidos: $T_2$ depende de dónde cayó $T_1$.`,
      sim: r`$f_{T_1}(t)=\lambda(t)\,e^{-\Lambda(t)}$`,
      origen: 'nuestra',
      demo: [
        { md: r`$\{T_1>t\}=\{N_t=0\}$ y $N_t\sim\text{Poisson}(\Lambda(t))$: $P(T_1>t)=e^{-\Lambda(t)}$.`, por: 'Prop. 4.8' },
        { md: r`Derivando, $f_{T_1}(t)=\Lambda'(t)e^{-\Lambda(t)}=\lambda(t)e^{-\Lambda(t)}$.`, por: r`$\Lambda'=\lambda$` },
        { md: r`Dado $T_1=s$, $P(T_2>t\mid T_1=s)=P(N_{s+t}-N_s=0)=e^{-(\Lambda(s+t)-\Lambda(s))}$, que depende de $s$ (salvo que $\lambda$ sea constante).`, por: 'incrementos independientes' }
      ]
    },
    {
      t: 'nota', tono: 'idea', titulo: 'Y si λ(t) también es al azar',
      md: r`Si la intensidad es a su vez un proceso estocástico, se llama **proceso de Cox** (Rincón, p. 131). Es el modelo de los impagos en el riesgo de crédito «de forma reducida»: la intensidad sube cuando la economía empeora. El caso más simple, una $\lambda$ al azar pero constante en el tiempo, es el Poisson **mixto** del tick 8.`
    },
    { t: 'jefe', jefe: 'j-intradia' },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'p',
      md: r`En los primeros cuatro desafíos, $\lambda(t)=2t$ por hora (una actividad que crece durante la mañana).`
    },
    {
      t: 'reto', id: 'p6-d1', tipo: 'numero',
      md: r`¿Cuánto vale $E(N_3)$?`,
      respuesta: 9,
      trampas: [{ valor: 6, md: r`Eso es $\lambda(3)$, la tasa **en** $t=3$. La media es el área: $\Lambda(3)=\int_0^32u\,du$.` }],
      porque: r`$\Lambda(3)=\int_0^32u\,du=9$.`
    },
    {
      t: 'reto', id: 'p6-d2', tipo: 'numero',
      md: r`¿Probabilidad de que no haya eventos entre $t=1$ y $t=2$?`,
      respuesta: Math.exp(-3), tol: 5e-4,
      trampas: [{ valor: Math.exp(-2), md: r`Usaste $\lambda\cdot$largo con $\lambda=2$. La tasa cambia: el área en $[1,2]$ es $\Lambda(2)-\Lambda(1)=4-1$.` }],
      porque: r`$\Lambda(2)-\Lambda(1)=4-1=3$, así que $P=e^{-3}\approx0{,}0498$.`
    },
    {
      t: 'reto', id: 'p6-d3', tipo: 'numero',
      md: r`¿Cuánto vale $P(T_1>1)$?`,
      respuesta: Math.exp(-1),
      porque: r`$P(T_1>1)=e^{-\Lambda(1)}=e^{-1}\approx0{,}3679$.`
    },
    {
      t: 'reto', id: 'p6-d4', tipo: 'numero', unidad: 'h',
      md: r`En el «reloj de negociación» $\tau=\Lambda(t)=t^2$, el proceso es Poisson de tasa $1$. Si ese reloj marca $\tau=16$, ¿qué hora del calendario es?`,
      respuesta: 4,
      porque: r`$\Lambda(t)=t^2=16\Rightarrow t=\Lambda^{-1}(16)=4$. Hasta las $4$ horas se esperan $16$ eventos.`
    },
    {
      t: 'reto', id: 'p6-d5', tipo: 'opcion',
      md: r`¿Qué pierde el Poisson no homogéneo respecto del homogéneo?`,
      opciones: [
        { md: 'Los incrementos estacionarios' },
        { md: 'Los incrementos independientes', no: r`Esos se mantienen: son parte de la definición.` },
        { md: 'Los saltos de tamaño uno', no: r`Se mantienen: $P(\ge2\text{ en }h)=o(h)$.` },
        { md: r`Que $N_t$ sea Poisson`, no: r`$N_t\sim\text{Poisson}(\Lambda(t))$ sigue siendo Poisson.` }
      ],
      correcta: 0,
      porque: r`La ley de $N_{t+s}-N_s$ depende de $\Lambda(t+s)-\Lambda(s)$, no solo de $t$: el largo ya no basta.`
    },
    {
      t: 'reto', id: 'p6-d6', tipo: 'numero',
      md: r`Una intensidad por tramos: $8$ operaciones por minuto de 9:30 a 10:00, $2$ por minuto de 10:00 a 15:30 y $8$ por minuto de 15:30 a 16:00. ¿Cuántas operaciones se esperan en el día?`,
      respuesta: 1140,
      porque: r`$\Lambda=30\cdot8+330\cdot2+30\cdot8=240+660+240=1140$.`
    },
    {
      t: 'reto', id: 'p6-d7', tipo: 'vf',
      md: r`En un Poisson no homogéneo, los tiempos entre eventos son independientes.`,
      correcta: false,
      porque: r`$P(T_2>t\mid T_1=s)=e^{-(\Lambda(s+t)-\Lambda(s))}$ depende de $s$. Si el primer evento cayó en la calma de mediodía, el segundo tarda más.`
    }
  ]
};
