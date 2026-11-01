/* ============================================================
   content/niveles/r6.js — Salto 6 · ¿Cuánto falta para el impago?
   (Rincón §5.5: comunicación, tiempos de primera visita, recurrencia y
    transitoriedad, p. 167–168; el análisis del primer salto es nuestro)
   ============================================================ */

const r = String.raw;

export default {
  id: 'r6',
  mundo: 'riesgo',
  num: 6,
  titulo: '¿Cuánto falta para el impago?',
  corto: 'Clases, primeras visitas, absorción',
  bajada: r`Con el impago absorbente, todas las notas son transitorias: tarde o temprano se cae. La pregunta de la mesa de riesgo es cuándo, y por dónde.`,
  vineta: 'reloj',
  apunte: '—',
  rincon: '§5.5, pp. 167–168',
  bloques: [
    { t: 'h', txt: 'Quién llega a quién' },
    {
      t: 'res', id: 'def-comunicacion', kind: 'def', rot: '§5.5 · Rincón', nombre: 'Accesibilidad, comunicación y clases',
      hip: r`Cadena de Markov a tiempo continuo.`,
      tes: r`$j$ es **accesible** desde $i$ ($i\to j$) si $p_{ij}(t)>0$ para algún $t>0$; $i$ y $j$ se **comunican** ($i\leftrightarrow j$) si $i\to j$ y $j\to i$. La comunicación es de equivalencia y parte $S$ en **clases**; la cadena es **irreducible** si hay una sola.`,
      sim: r`$i\leftrightarrow j\iff i\to j\ \text{y}\ j\to i$`,
      idea: r`Se lee en el diagrama de $G$: $i\to j$ si hay un camino de flechas con $g>0$ de $i$ a $j$.`,
      rincon: [r`A tiempo continuo no hay periodo: si $p_{ij}(t)>0$ para un $t$, lo es para todos los $t>0$. Es una diferencia con las cadenas a tiempo discreto.`]
    },
    {
      t: 'res', id: 'def-primera-visita', kind: 'def', rot: '§5.5 · Rincón', nombre: 'Primeras visitas, recurrencia y transitoriedad', hot: true,
      hip: r`$X_0=i$.`,
      tes: r`$\tau_{ij}=\inf\{t>0:X_t=j\}$ es el tiempo de primera visita a $j$, con media $\mu_{ij}=E(\tau_{ij})$; si $i=j$, $\mu_i=E(\tau_i)$ es el **tiempo medio de recurrencia**. El estado $i$ es **transitorio** si el conjunto de tiempos en que la cadena está en $i$ es acotado (c.s.), y **recurrente** si no; recurrente **positivo** si $\mu_i<\infty$ y **nulo** si $\mu_i=\infty$.`,
      sim: r`$\tau_{ij}=\inf\{t>0:X_t=j\}$`,
      idea: r`En la escalera de calificaciones con impago absorbente, todas las notas son **transitorias** y D es absorbente: $\tau_{i,D}$ es el tiempo hasta el impago.`
    },
    {
      t: 'res', id: 'prop-primer-paso', kind: 'prop', rot: 'Extra', nombre: 'Análisis del primer salto', hot: true,
      hip: r`$A$ un conjunto de estados (por ejemplo, el impago); $m_i=E(\text{tiempo hasta llegar a }A\mid X_0=i)$ y $h_i=P(\text{llegar a }A\text{ antes que a }B\mid X_0=i)$.`,
      tes: r`Para $i\notin A$:
$$m_i=\frac1{\lambda_i}+\sum_{k\ne i}p_{ik}m_k,\qquad m_i=0\ (i\in A);$$
$$h_i=\sum_{k\ne i}p_{ik}h_k,\qquad h_i=1\ (i\in A),\ h_i=0\ (i\in B).$$
Equivalentemente, $\sum_kg_{ik}m_k=-1$ para $i\notin A$.`,
      sim: r`$m_i=\frac1{\lambda_i}+\sum_kp_{ik}m_k$`,
      idea: r`Desde $i$: primero se espera un $\exp(\lambda_i)$ (media $1/\lambda_i$), después se salta a $k$ con probabilidad $p_{ik}$ y desde ahí falta $m_k$. La espera y el destino son independientes.`,
      origen: 'extension',
      demo: [
        { md: r`Condicionando en el primer salto: el tiempo hasta $A$ es $T_i+(\text{tiempo desde el estado al que se salta})$. Como $T_i$ y el destino son independientes, $m_i=E(T_i)+\sum_kp_{ik}m_k$.`, por: 'propiedad de Markov en el salto' },
        { md: r`Multiplicando por $\lambda_i$: $\lambda_im_i=1+\sum_{k\ne i}\lambda_ip_{ik}m_k$, es decir, $\sum_{k\ne i}g_{ik}m_k+g_{ii}m_i=-1$.`, por: 'Def. 5.2' },
        { md: r`Para $h_i$ el primer salto no aporta tiempo; solo importa adónde va: $h_i=\sum_kp_{ik}h_k$.`, por: 'la cadena de saltos' }
      ],
      rincon: [r`Rincón define $\tau_{ij}$ y $\mu_{ij}$ pero no da cómo calcularlos. Este es el método que se usa en las pruebas: un sistema lineal, uno por estado.`]
    },
    {
      t: 'reto', id: 'r6-predice', tipo: 'opcion', valor: 5,
      md: r`**Predice.** Con la escalera de calificaciones, ¿qué nota llega antes al impago **en promedio**: AAA o BBB?`,
      opciones: ['BBB, pero ninguna se libra: todas llegan', 'AAA: las notas altas nunca caen', 'Ninguna llega: el impago es raro'],
      correcta: 0,
      porque: r`D es absorbente y alcanzable desde todas: $P(\tau_{i,D}<\infty)=1$. Desde BBB el camino es más corto. En la figura: la probabilidad acumulada de impago $p_{i,D}(t)$ de cada nota y el tiempo medio hasta el impago.`
    },
    {
      t: 'fig', fig: 'absorcion', id: 'fig-absorcion', corto: 'Absorción',
      titulo: r`¿Cuándo cae cada nota? Probabilidad acumulada de impago y tiempo medio`,
      uso: r`Elige la nota de partida y sortea 400 bonos para comparar con lo exacto.`,
      md: r`Las curvas son $p_{i,D}(t)$, la columna del impago de $e^{tG}$, para cada nota. La resaltada es la elegida, con el histograma del tiempo hasta el impago de 400 bonos simulados y su media contra $m_i$, la solución del sistema del primer salto.`
    },
    { t: 'jefe', jefe: 'j-angel' },
    { t: 'h', txt: 'Desafíos' },
    {
      t: 'p',
      md: r`Usa la cadena de tres notas (por año): IG sale a $0{,}05$ siempre a HY; HY sale a $0{,}15$, a IG con probabilidad $2/3$ y a D con $1/3$; D es absorbente.`
    },
    {
      t: 'reto', id: 'r6-d1', tipo: 'opcion',
      md: r`¿Cuáles son las clases de comunicación?`,
      opciones: [
        { md: r`$\{IG,HY\}$ y $\{D\}$` },
        { md: r`$\{IG,HY,D\}$`, no: r`De D no se sale: D no llega a IG ni a HY, así que no se comunican.` },
        { md: r`$\{IG\}$, $\{HY\}$, $\{D\}$`, no: r`IG llega a HY y HY vuelve a IG: se comunican.` },
        { md: r`$\{IG\}$ y $\{HY,D\}$`, no: r`D no vuelve a HY.` }
      ],
      correcta: 0,
      porque: r`IG ↔ HY; D solo se comunica consigo mismo. La clase $\{IG,HY\}$ es transitoria; $\{D\}$, absorbente (recurrente).`
    },
    {
      t: 'reto', id: 'r6-d2', tipo: 'numero',
      md: r`Partiendo de HY, ¿probabilidad de volver a IG **antes** del impago?`,
      respuesta: 2 / 3,
      porque: r`El próximo salto desde HY decide: a IG con $2/3$.`
    },
    {
      t: 'reto', id: 'r6-d3', tipo: 'numero', unidad: 'años',
      md: r`¿Tiempo esperado hasta el impago partiendo de IG, $m_{IG}$?`,
      respuesta: 80,
      pista: r`$m_{IG}=20+m_{HY}$ y $m_{HY}=\tfrac1{0{,}15}+\tfrac23m_{IG}$.`,
      porque: r`$m_{IG}=20+6{,}67+\tfrac23m_{IG}$, así que $\tfrac13m_{IG}=26{,}67$ y $m_{IG}=80$ años; $m_{HY}=60$.`
    },
    {
      t: 'reto', id: 'r6-d4', tipo: 'numero',
      md: r`Partiendo de IG, ¿cuántas veces se espera que el bono **caiga** a HY antes del impago?`,
      respuesta: 3,
      pista: r`Cada visita a HY termina en impago con probabilidad $1/3$, independientemente.`,
      porque: r`El número de visitas a HY es geométrico: $1/(1/3)=3$.`
    },
    {
      t: 'reto', id: 'r6-d5', tipo: 'vf',
      md: r`En una cadena irreducible con un número finito de estados, todos los estados son recurrentes positivos.`,
      correcta: true,
      porque: r`Con $S$ finito e irreducible no hay a dónde escapar: cada estado se visita una y otra vez, con tiempo medio de regreso finito.`
    },
    {
      t: 'reto', id: 'r6-d6', tipo: 'vf',
      md: r`Si $p_{ij}(1)>0$, entonces $p_{ij}(t)>0$ para todo $t>0$.`,
      correcta: true,
      porque: r`A tiempo continuo no hay periodicidad: si un camino de saltos lleva de $i$ a $j$, en cualquier tiempo positivo hay probabilidad positiva de haberlo recorrido (y de no haber hecho nada más).`
    }
  ]
};
