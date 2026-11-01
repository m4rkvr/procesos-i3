# Tiempo continuo · Procesos I3 — Control 3

Página de estudio **gamificada** para el **Control 3** de Procesos
Estocásticos (PUC, 2026-2, prof. Alfredo Alegría, ayudante Matías A.
Pineda), primer tramo rumbo a la I3. El control trae el ejercicio de
**cadenas de Markov a tiempo continuo**; la página cubre el apunte entero
(«Cadenas de Markov a tiempo continuo», §1–§18), su ejercicio de la
**central telefónica** y los **Ej 1 y 2 de la Ayudantía 10** (el Ej 3, como
jefe secreto), con el capítulo 5 de **Rincón (2012)** de apoyo.

```
./start.sh                       # sirve en 127.0.0.1:8794 y abre el navegador (NO_ABRIR=1 para no abrirlo)
bash pruebas/probar.sh           # las cuatro suites (la del navegador tarda ~2 min)
bash pruebas/probar.sh --rapido  # sin el recorrido a 390 px ni el sonido medido
bash build.sh                    # deja en dist/ exactamente lo que se publicaría
```

Publicar en Cloudflare Pages: ver `DESPLIEGUE.md`.

Hace falta servirla por HTTP: con `file://` los módulos ES fallan por CORS.

Hermana de `funcional-i3` (y de `integracion-i2/i3`): la misma arquitectura
(HTML + CSS + módulos ES, router por hash, contenido como datos, MathJax y
fuentes dentro de `vendor/`, sin build ni dependencias) y la misma piel de
**póster de ciencia ficción retro**, esta vez en **cian**. Lo nuevo es que es
un **juego**.

## Cómo se juega

| Pantalla | Hash | |
|---|---|---|
| Portada | `#/` | Pantalla de título: el emblema (una cadena de tres estados cuya partícula salta con esperas exponenciales), «pulsa para empezar», tu ficha (rango, XP, estrellas, jefes) y el menú |
| Mapa | `#/mapa` | **La materia como diagrama de una cadena**: cada nivel es un *estado* (círculo), cada ejercicio un *jefe* (hexágono con corona), al final la *arena* del relámpago. La ficha luminosa eres tú; al elegir un nodo, salta hasta él. El que late es el siguiente sin terminar. Nada está bloqueado |
| Un nivel | `#/nivel/n4`, `#/nivel/n4/teo-generador` | El lector de funcional-i3 (columna y margen) con portadilla de nivel, desafíos intercalados («Predice» antes de una figura) y al final; al resolverlos todos: estrellas, fanfarria y la salida al siguiente estado |
| Jefes | `#/jefes`, `#/jefe/j-central` | Cada ejercicio es un jefe y su **vida son sus fases**: cada acierto es un golpe. Al caer, 50 XP y se abre el desarrollo completo y la versión «cómo se escribe en el control». Ante un jefe la música acelera y aparece un latido |
| Formulario | `#/formulario`, `#/formulario/c-q` | 13 cajas Hip./Tesis/Símb., «Tapar» para recitar, «Solo ★» y «Si piden → usa» |
| Relámpago | `#/relampago` | 16 V/F contra un reloj de 8 minutos, corrección al instante |
| Arcade | `#/arcade`, `#/arcade/filas` | Cinco minijuegos de la materia del control, con récord y medallas (ver abajo) |
| Logros | `#/logros` | Rango, estrellas por nivel, jefes, 12 logros y el botón para borrar la partida |
| Un resultado | `#/ref/prop-ck` | Redirige al nivel donde vive |

Teclas: **m** mapa, **i** índice, **s** sonido, Esc cierra el índice (m e i
no actúan dentro de una partida del arcade).

**Las reglas** (`js/juego/progreso.js`): un desafío al primer intento da 10 XP
(5 después de fallar; «Ver la respuesta» no da); una fase de jefe, 20 (10);
vencer al jefe, 50; completar un nivel, 25, con ★★★ sin errores, ★★ con
hasta dos, ★ con más. Seis rangos, de *Estado transitorio* a *Distribución
estacionaria*.

**Lo único que se guarda** es la partida, en el `localStorage` de este
navegador (clave `procesos-i3/partida/v1`), dentro de `try/catch`: en una
ventana privada vive hasta cerrarla. Es una diferencia deliberada con
funcional-i3 («nada se guarda»): un juego que olvida tu avance al recargar
no es un juego. Las preferencias (sonido, tema) siguen sin guardarse.

## El arcade (`#/arcade`, `js/minijuegos/`)

Cinco máquinas, cada una para una destreza del control. Los problemas se
fabrican al vuelo (`js/juego/generadores.js`, puro y con semilla) y la
prueba de modelos comprueba miles de ellos. Bronce, plata y oro dan 10, 15 y
25 XP la primera vez; el récord se guarda en la partida. Dentro de una
máquina la música pasa a la zona `arcade` (tasas ×1,5 y un latido a 100).

| Máquina | Cómo se juega | Entrena | Medallas |
|---|---|---|---|
| **Lluvia de filas** | Caen filas de Q con un hueco; escribes lo que falta en la de abajo antes de que toque el suelo. Tres vidas, sube la velocidad, racha multiplica | q_ii = −v_i, filas que suman 0; desde nivel 3, q_ij = v_i r_ij y r_ij = q_ij/v_i | 100 / 300 / 600 puntos |
| **Carrera de relojes** | 10 rondas de apuestas con cuotas; cuenta la **decisión** (mayor valor esperado, o pasar), no la suerte. Después de cada carrera, la tabla de p, cuota y VE | P(gana j) = q_j/v, P(mín ≤ t) = 1 − e^{−vt} | 6 / 8 / 10 buenas decisiones |
| **Memorama de cadenas** | 12 cartas: 6 escenarios y sus generadores, con parejas gemelas (1 o 2 barberos, 1 o 2 técnicos, central contra barbería) | modelar sin equivocarse de tasa | terminar / ≤ 12 / ≤ 9 jugadas |
| **La mecha sin memoria** | 5 rondas; la mecha dura un exp(λ), cada segundo vale 10 puntos y explotar los borra. La mecha no se acorta y el «riesgo del próximo segundo» no cambia | falta de memoria; plantarse en t vale 10·t·e^{−λt}, máximo en t = 1/λ | 20 / 35 / 50 puntos |
| **Cronómetro** | 60 s de cuentas rápidas: media ↔ tasa, P(T > t), el mínimo de relojes, r desde una fila, la diagonal, un camino y su tiempo, h pequeño, π | soltura con lo que el control pide | 5 / 9 / 14 aciertos |

## La materia: ocho estados

| | Nivel | Apunte | Rincón | Figura | C3 |
|---|---|---|---|---|---|
| 0 | Tiempo continuo | §1–§2 | intro | `trayectoria` | ✓ |
| 1 | La matriz P(t) | §3–§4 | §5.1 | `chapman` | ✓ |
| 2 | El reloj sin memoria | §5–§6 | pp. 146–147 | `sin-memoria` | ✓ |
| 3 | Saltar (+ relojes que compiten, receta para modelar, la música) | §7–§8 | §5.5 | `relojes` | ✓ |
| 4 | El generador | §9–§14 | §5.2 | `zoom-origen`, `constructor` | ✓ |
| 5 | Hacia atrás y hacia adelante | §15–§16 | §5.3, pp. 162–164 | `kolmogorov` | |
| 6 | La exponencial de una matriz | §17 | — | `taylor` | |
| 7 | Dos estados y el equilibrio | §18 | §5.5, Prop. 5.8 | `dos-estados` | |

Convención de la serie: **lo del profesor en crema; lo nuestro en lila**
(notas, figuras, desafíos, el «Extra · relojes», la receta); Rincón, en gris
y citado con su número; lo que cuesta puntos, en rosa; lo que se gana, en
**oro**. Cada demostración dice si es del apunte, de Rincón, reordenada o
nuestra (cuando el apunte la da por sabida: la exponencial como única sin
memoria, el mínimo de exponenciales, la vuelta de πQ = 0).

**Los jefes** (`content/jefes.js`): la central telefónica (el ejercicio del
apunte), Jesse, la barbería y la fábrica (Ayud. 10, Ej 1), el generador con
absorbente (Ej 2) y, secreto, el canal (Ej 3). Cada uno con enunciado tal
cual, estrategia plegada, fases (opción, número o **matriz**: se escribe Q
y cada fila muestra su suma en vivo), una fase **bonus** con πQ = 0, el
desarrollo paso a paso con su justificación, el compacto y las trampas.

**Los desafíos** (`js/juego/desafio.js`) leen lo que uno escribiría en un
papel: `5/6`, `0,833`, `e^-2`, `exp(-2)`, `(2/3)(1/2)` (`js/juego/numero.js`,
un analizador sin `eval`). Los errores típicos tienen su explicación propia
(«eso es la media; la tasa es su recíproco»).

## Las visualizaciones (`js/viz/`)

El motor (`motor.js`) y las utilidades (`util.js`) son los de funcional-i3,
con un añadido: un botón puede pedir que la figura se reproduzca después de
su acción («Una carrera», «Otra trayectoria»). Cada figura es un objeto con
un `dibujar(estado, {w, h})` **puro**; todo el cálculo vive en `cadenas.js`
(e^{Qt} por escalamiento y cuadrados, sumas parciales, πQ = 0, la
construcción por saltos con semilla, relojes que compiten). Cada estado de
una cadena tiene su color en todas las figuras (`--e0…--e5`).

| Figura | Qué enseña |
|---|---|
| `trayectoria` | Escalones de largo aleatorio, los saltos, la cadena de saltos y la ocupación contra π (Jesse, central, Poisson, dos estados) |
| `chapman` | P(t)·P(s) = P(t+s) como tableros; tocar una casilla muestra su suma «vía k»; 400 cadenas simuladas la confirman |
| `sin-memoria` | Cortar la cola en s y reescalarla: la exponencial vuelve a ser la misma; la uniforme envejece; una mezcla rejuvenece |
| `relojes` | Tres relojes compiten; el mínimo es exp(v) y gana j con q_j/v (con 100 carreras se ve) |
| `zoom-origen` | p_ij(h) del Ej 2 encerrada por las cotas de §10 y pegándose a su tangente al acercarse: p_ij(h)/h → q_ij |
| `constructor` | Diagrama ⇄ Q (con Σ fila = 0) ⇄ (v, r); una partícula salta y las barras van a π |
| `kolmogorov` | La pendiente de p_ij(t) armada término a término: backward y forward, términos distintos, mismo total |
| `taylor` | Sumas parciales de e^{Qt} para el canal: I + tQ da −0,5 en t = 0,5; la de 2.º orden da exactamente I (Q² = −4Q) |
| `dos-estados` | p00 y p10 olvidan el estado inicial a velocidad a + b; una trayectoria larga pasa π0 del tiempo en 0 |

## El sonido (`js/sonido/`): la música es una cadena de Markov

Motor, medidor y mando de funcional-i3 (cero archivos: osciladores, ruido,
filtros, una reverb sintética y un limitador). Lo nuevo:

- **La escala es la pentatónica de Re** (`escala.js`): sin semitonos,
  cualquier nota puede seguir a cualquiera, así que una melodía puede elegir
  la siguiente mirando solo la actual. Sin memoria.
- **La música de fondo es una CMTC** (`ambiente.js`): cinco acordes son los
  estados; en cada uno se queda un tiempo **exponencial** (medias de 16 a 26
  s) y salta según una cadena de saltos `R_ACORDES`. Las campanas llegan
  como un **proceso de Poisson** y su altura da un paseo de **nacimiento y
  muerte** (Ehrenfest). Se ve en vivo en la portada y en el nivel 3
  (`views/musica.js`). Ante un jefe, todas las tasas se duplican y entra un
  latido (zona `jefe`).
- **Efectos de juego** (`interfaz.js`): XP (monedas), estrella, nivel
  completo, impacto al jefe, jefe vencido, salto en el mapa, además de los
  de la serie. Medidos sin altavoces (`medir.js`): la música queda en
  **−33,5 dBFS RMS**, nada recorta, y cada efecto sobresale de **+3,9 dB**
  (un deslizador) a **+27 dB** (la alarma) en lo que un parlante de
  portátil reproduce.
- Tres estados del botón (o tecla **S**): Sonido → Efectos → Silencio.

## Pruebas

`bash pruebas/probar.sh`:

- **probar_modelos.mjs** — ~9500 comprobaciones (casi todas, problemas del
  arcade: cada fila fabricada suma cero, r y q bien leídas, cada cuenta del
  cronómetro finita y su respuesta escrita se lee igual, VE = p·cuota − 1 y la
  decisión buena es la de mayor VE, P(gana j) y P(antes) contra simulación, el
  óptimo de la mecha en 1/λ, las parejas del memorama son generadores
  distintos). Además: cada cadena es un generador;
  (v, r) ⇄ Q; filas de P(t) suman 1; Chapman–Kolmogorov; backward = forward;
  e^{Qt} contra Euler y contra la fórmula de dos estados; **cada respuesta de
  cada jefe recalculada desde su Q** (y la del Ej 2(b) también por
  simulación: P = 1/3, E = 5/6); las cotas de §10 encierran a p_ij(h);
  ocupación → π; relojes → q/v; la exponencial sin memoria; toda frecuencia
  de la música en la escala; el lector de números.
- **probar_contenido.mjs** — ~9900 (incluye textos del arcade y 400 preguntas del cronómetro): sin caracteres de control, `$` y llaves
  cerradas, todo comando de TeX en una lista revisada, todo `[[…]]` resuelve
  (resultados, niveles con ancla, jefes, cajas), ids únicos, cada figura
  usada una vez, cada desafío coherente (matrices de generador con filas
  que suman cero, trampas distintas de la respuesta).
- **probar_figuras.mjs** — 748 dibujos de las 9 figuras a 320/390/640/900
  px, en cada extremo y opción y al azar: sin `NaN`, SVG bien cerrado.
- **navegador.cjs** — Chromium (Playwright de la caché de npx): 29 rutas sin
  errores, un trozo de partida de cada máquina del arcade (memorama perfecto
  = oro y logro, la mecha no cambia su riesgo, filas suma, el cronómetro
  corrige, la zona musical del arcade), todos los enlaces internos, las figuras se montan, una partida
  real (fallar, acertar, matriz, nivel completo, jefe vencido, logros, el
  mapa, recargar, borrar, relámpago perfecto), la cabecera de 1440 a 360 px,
  nada desborda a 390 px, y el sonido (nada antes del gesto, la cadena
  musical tiene estado, los tres estados del botón, la zona jefe late, los
  niveles medidos).
