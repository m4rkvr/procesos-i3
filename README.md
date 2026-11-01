# Tiempo continuo · Procesos I3 — Control 3 e I3

Página de estudio **gamificada** de Procesos Estocásticos (PUC, 2026-2,
prof. Alfredo Alegría, ayudante Matías A. Pineda), en **tres mundos**:

1. **La cadena** (Control 3): cadenas de Markov a tiempo continuo. El
   apunte entero («Cadenas de Markov a tiempo continuo», §1–§18), su
   ejercicio de la **central telefónica** y los **Ej 1 y 2 de la Ayudantía
   10** (el Ej 3, como jefe secreto), con el capítulo 5 de **Rincón (2012)**.
2. **Historia previa · El mercado**: el **proceso de Poisson** del capítulo 4
   de Rincón (§4.1–§4.5, ej. 103–141) con el apunte «El proceso de Poisson»
   de Alegría, contado desde las **finanzas y lo quant**: diez ticks, dos
   ejercicios de libro y ocho **casos reales** como jefes. Ver «La historia
   previa» abajo.
3. **Mundo 2 · La mesa de riesgo** (la **I3, jueves 12 de noviembre de
   2026**): las **cadenas de Markov a tiempo continuo** del capítulo 5 de
   Rincón (§5.1–§5.5, ej. 142–149) en la mesa de riesgo de un banco: ocho
   saltos, un ejercicio de libro (ej. 145) y seis casos reales. Ver «La mesa
   de riesgo» abajo.

```
./start.sh                       # sirve en 127.0.0.1:8794 y abre el navegador (NO_ABRIR=1 para no abrirlo)
bash pruebas/probar.sh           # las seis suites (la del navegador tarda ~6 min)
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

## La mesa de riesgo (la I3: cadenas de Markov a tiempo continuo, cap. 5)

Todo lo del mundo dice `mundo: 'riesgo'` (niveles `r0`–`r7`, jefes en
`content/jefes-riesgo.js`, figuras en `js/viz/riesgo.js`, el comité en
`js/juego/riesgo.js`). Acento **naranja de terminal**; los niveles son
**saltos**. Usa la notación de Rincón ($G$, $\lambda_i$, $p_{ij}$) y la
traduce a la del apunte ($Q$, $v_i$, $r_{ij}$), con enlaces al mundo de la
cadena donde la teoría se repite. La música, en esta zona, tiene un
**régimen** calma/volátil que cambia como la cadena de dos estados de
Rincón (Ej. 5.3): medias de 40 y 15 s; en volátil todo va ×1,8.

| Salto | Nivel | Rincón | Figura | En finanzas |
|---|---|---|---|---|
| 0 | Calificaciones que saltan | pp. 145–150, Def. 5.1, Ej. 5.1–5.3 | `calificaciones` | la escalera AAA…D, el impago como primera ocurrencia |
| 1 | La matriz de migración | Prop. 5.1–5.2 | `cohorte` | matrices de las calificadoras, $P(n)=P(1)^n$ |
| 2 | El generador G | Prop. 5.3–5.5, Def. 5.2 | `estimador` | tasas de migración, $\hat g=N/T$ (Lando–Skødeberg) |
| 3 | Expansión y recesión | (5.8)–(5.10), Ej. 5.6–5.9, ej. 142, 144, 146 | `regimen` | el ciclo del NBER |
| 4 | Subir y bajar de a uno | §5.4, (5.11), pp. 162–164 | `inventario` | creador de mercado, M/M/1, operadores |
| 5 | Contagio y extinción | Prop. 5.6–5.7, ej. 148–149 | `yule` | corrida de SVB, canasta de bonos |
| 6 | ¿Cuánto falta para el impago? | §5.5 (clases, primeras visitas) | `absorcion` | tiempo hasta el impago, primer salto |
| 7 | El equilibrio de la mesa | Prop. 5.8, Ej. 5.13, ej. 143, 147 | `saltos-tiempo` | fracción del tiempo en recesión; saltos contra tiempo |

**Los jefes.** De libro: *Las órdenes informadas* (Rincón 145, tal cual: el
puente con la historia previa). Casos reales, cada uno con «El caso real»:
*Expansión y recesión* (NBER), *El inventario del creador de mercado*
(Avellaneda–Stoikov), *La corrida de Silicon Valley Bank* (marzo 2023,
Yule), *La canasta que se apaga* (nth-to-default, Rincón 149), *El ángel
caído* (Ford y GM, mayo 2005; Jarrow–Lando–Turnbull) y, secreto, *El motor
de calce* (M/M/1). **Arcade:** *El comité de riesgo* (el cronómetro con las
cuentas del cap. 5).

## La historia previa: el mercado (proceso de Poisson, cap. 4)

Todo lo del mundo dice `mundo: 'mercado'` (niveles `p0`–`p9`, jefes en
`content/jefes-mercado.js`, cajas, máquinas, nodos; `content/mundos.js`
describe los dos mundos). Al entrar, el acento pasa de cian a **verde de
pizarra** (`:root[data-mundo="mercado"]` en `tokens.css`, lo marca
`app.js`), los niveles se llaman **ticks**, el mapa se dibuja con
**escalones** (la trayectoria de un proceso de conteo) y la música cambia de
zona: sus campanas pasan a ser un **Poisson no homogéneo** con la U de una
sesión de bolsa cada 2 minutos, simulado por adelgazamiento
(`sonido/ambiente.js`, `intensidadMercado`). La portada lleva la cuenta
regresiva a la I3.

| Tick | Nivel | Rincón | Apunte Poisson | Figura | En finanzas |
|---|---|---|---|---|---|
| 0 | La cinta de operaciones | Def. 4.1, ej. 108 | §1–§3 | `cinta` | la cinta de una bolsa, bloques |
| 1 | Contar es Poisson | Prop. 4.1–4.3, ej. 112–113 | §6 | `conteos` | órdenes por minuto |
| 2 | La paradoja del bloque | Ej. 4.1–4.2, ej. 104, 114, 116 | §5 | `inspeccion` | Bitcoin, la noticia y las órdenes |
| 3 | Juntar y separar flujos | Ej. 4.3, Prop. 4.5, ej. 118–129 | §9 | `superposicion` | cinta consolidada, compras/ventas |
| 4 | ¿Dónde cayeron las operaciones? | Prop. 4.4, 4.6, ej. 105, 124, 130–133 | §8 | `uniformes` | la auditoría |
| 5 | Tres definiciones, un proceso | Def. 4.2–4.3, Ej. 4.4, Prop. 4.7 | §4, §7 | `zoom-h` | microsegundos, Knight |
| 6 | El reloj del día | Def. 4.4, Prop. 4.8–4.10, ej. 134 | §10 | `intradia` | la U intradía, tiempo de negociación |
| 7 | Saltos de tamaño aleatorio | Def. 4.5, Prop. 4.11, ej. 135–138 | §11 | `compuesto` | seguros, Basilea, Merton |
| 8 | Una tasa que nadie conoce | Def. 4.6, Prop. 4.12, ej. 109, 141 | — | `mixto` | CreditRisk+, sobredispersión |
| 9 | Cajeros en el plano (extra) | — | §12–§16 | `plano` | cajeros automáticos |

Avisos que la página da sobre Rincón (comprobados en el PDF): en la p. 131
llama a $\Lambda$ «función de intensidad» y a $\lambda$ «de valor medio» (al
revés de lo habitual); en la p. 129 dice que el no homogéneo «deja de
cumplir la propiedad de Markov» (lo que pierde es la homogeneidad); y el ej.
141 trae una errata: es $\operatorname{Cov}(X_s,X_t)=sE\Lambda+st\operatorname{Var}\Lambda$.

**Los jefes del mercado.** De libro: *La mesa de llamadas* (el ejercicio del
apunte de Poisson, tal cual) y *La ventanilla* (Rincón 103). Casos reales,
cada uno con su recuadro «El caso real» (cifras redondeadas y su fuente) y
un modelo nuestro, estilizado: *Seis confirmaciones* (Bitcoin: gama,
reinicio, inspección), *El libro de órdenes* (Cont–Stoikov–Talreja:
superposición y carrera), *La auditoría* (vigilancia de mercado: uniformes
ordenadas), *Apertura y cierre* (la U intradía), *Knight Capital: 45
minutos* (compuesto), *El bono catastrófico* (terremotos en Chile:
adelgazamiento), *CreditRisk+: el año malo* (mixto gama → binomial negativa)
y, secreto, *El modelo PIN* (Easley–Kiefer–O'Hara–Paperman: mezcla y Bayes).

**El arcade del mercado.** *¿Es Poisson?* (tres cintas: Poisson, un
algoritmo a ritmo fijo y ráfagas; CV de las esperas), *Más o menos*
(apuestas a P(N_t ≤ k) por valor esperado) y *La pizarra* (el cronómetro con
las cuentas de la I3; el lector de números acepta factoriales, `e^-2·2^3/3!`).

## Cómo se juega

| Pantalla | Hash | |
|---|---|---|
| Portada | `#/` | Pantalla de título: el emblema (una cadena de tres estados cuya partícula salta con esperas exponenciales), «pulsa para empezar», tu ficha (rango, XP, estrellas, jefes) y el menú |
| Mapa | `#/mapa`, `#/mapa/cadena`, `#/mapa/mercado`, `#/mapa/riesgo` | Un mapa por mundo (`#/mapa` abre el del último nodo visitado). **La cadena es el diagrama de una cadena**: cada nivel es un *estado* (círculo), cada ejercicio un *jefe* (hexágono con corona), al final la *arena* del relámpago. La ficha luminosa eres tú; al elegir un nodo, salta hasta él. El que late es el siguiente sin terminar. Nada está bloqueado |
| Un nivel | `#/nivel/n4`, `#/nivel/n4/teo-generador` | El lector de funcional-i3 (columna y margen) con portadilla de nivel, desafíos intercalados («Predice» antes de una figura) y al final; al resolverlos todos: estrellas, fanfarria y la salida al siguiente estado |
| Jefes | `#/jefes`, `#/jefe/j-central` | Cada ejercicio es un jefe y su **vida son sus fases**: cada acierto es un golpe. Al caer, 50 XP y se abre el desarrollo completo y la versión «cómo se escribe en el control». Ante un jefe la música acelera y aparece un latido |
| Formulario | `#/formulario`, `#/formulario/c-q` | 13 cajas Hip./Tesis/Símb., «Tapar» para recitar, «Solo ★» y «Si piden → usa» |
| Relámpago | `#/relampago`, `#/relampago/mercado`, `#/relampago/riesgo` | 16 V/F por mundo contra un reloj de 8 minutos, corrección al instante |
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

- **probar_riesgo.mjs** — ~5 500 comprobaciones de la mesa de riesgo: cada
  respuesta de los saltos y de los jefes recalculada con una $e^{tG}$ y un
  resolvedor lineal propios, y por simulación de la cadena (recesiones por
  década, inventario en el tope, tiempo de 0 a +2, Yule, la canasta, el
  ángel caído, la M/M/1); el comité; las figuras ($\pi\propto\psi/\lambda$,
  tiempos de absorción); el régimen musical.

- **probar_poisson.mjs** — ~11 700 comprobaciones del mundo 2: cada
  respuesta numérica de los ticks y de los jefes del mercado recalculada con
  fórmulas escritas aparte, y las delicadas también por **simulación**
  desde esperas exponenciales (la central del apunte, Rincón 103, las seis
  confirmaciones, la carrera del libro, la auditoría, el adelgazamiento de
  la U, el bono, CreditRisk+, el PIN); el arcade del mercado (el CV ordena
  las cintas, P(N ≤ k) contra simulación); las constantes de las figuras;
  el lector con factoriales.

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
