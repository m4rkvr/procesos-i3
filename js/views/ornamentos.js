/* ============================================================
   views/ornamentos.js — el emblema, las viñetas y los iconos

   SVG puro (cadenas) en `currentColor`: el color lo pone el CSS.

   El EMBLEMA es el diagrama de una cadena de tres estados: tres círculos
   en triángulo, las flechas de los saltos entre ellos y la partícula
   sentada en uno. En la portada lleva el aro con la leyenda, y la
   partícula salta de verdad (views/portada.js), con esperas exponenciales.

   Cada nivel tiene su viñeta, y los iconos de la interfaz (☾ ☼ ★ ✓ ▸ y
   los del juego) se dibujan aquí porque Space Grotesk no los trae.
   ============================================================ */

const f = x => String(Math.round(x * 100) / 100);

/* ------------------------------------------------------------ emblema */

/** Los tres estados del emblema, en un triángulo de centro (cx, cy) y radio R. */
export function verticesEmblema(cx, cy, R) {
  return [-90, 150, 30].map(a => {
    const t = a * Math.PI / 180;
    return [cx + R * Math.cos(t), cy + R * Math.sin(t)];
  });
}

/** Una flecha curva de p a q que se queda a `r` de cada centro. */
function arco(p, q, r, curva = 0.22) {
  const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const a = [p[0] + ux * r + nx * r * 0.35, p[1] + uy * r + ny * r * 0.35];
  const b = [q[0] - ux * r + nx * r * 0.35, q[1] - uy * r + ny * r * 0.35];
  const c = [(p[0] + q[0]) / 2 + nx * L * curva, (p[1] + q[1]) / 2 + ny * L * curva];
  /* La punta: dos trazos cortos desde b, hacia atrás de la tangente. */
  const tx = b[0] - c[0], ty = b[1] - c[1], tl = Math.hypot(tx, ty);
  const vx = tx / tl, vy = ty / tl, s = r * 0.42;
  const p1 = [b[0] - vx * s + -vy * s * 0.6, b[1] - vy * s + vx * s * 0.6];
  const p2 = [b[0] - vx * s - -vy * s * 0.6, b[1] - vy * s - vx * s * 0.6];
  return `M${f(a[0])} ${f(a[1])}Q${f(c[0])} ${f(c[1])} ${f(b[0])} ${f(b[1])}M${f(p1[0])} ${f(p1[1])}L${f(b[0])} ${f(b[1])}L${f(p2[0])} ${f(p2[1])}`;
}

function emblemaNucleo(cx, cy, R, r, trazo, conParticula = true) {
  const V = verticesEmblema(cx, cy, R);
  const flechas = [[0, 1], [1, 2], [2, 0], [1, 0], [0, 2]];
  return `<g class="emb-formas" fill="none" stroke="currentColor" stroke-width="${trazo}" stroke-linecap="round" stroke-linejoin="round">
      ${V.map(([x, y]) => `<circle class="traza emb-estado" pathLength="1" cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`).join('')}
      ${flechas.map(([a, b], k) => `<path class="traza emb-flecha${k > 2 ? ' emb-tenue' : ''}" pathLength="1" d="${arco(V[a], V[b], r * 1.25, k > 2 ? 0.16 : 0.2)}"/>`).join('')}
    </g>
    ${conParticula ? `<circle class="emb-particula" cx="${f(V[0][0])}" cy="${f(V[0][1])}" r="${f(r * 0.42)}" fill="currentColor"/>` : ''}`;
}

/** El emblema. `anillo` le pone el aro con la leyenda (portada). */
export function emblema(clase = '', anillo = false, leyenda = 'PROCESOS ESTOCÁSTICOS · CONTROL III · INTERROGACIÓN III · CADENAS Y POISSON · MMXXVI · ') {
  if (!anillo) {
    return `<svg class="${clase}" viewBox="0 0 100 100" aria-hidden="true" focusable="false">${emblemaNucleo(50, 54, 30, 9, 4.2)}</svg>`;
  }
  return `<svg class="${clase}" viewBox="0 0 240 240" aria-hidden="true" focusable="false">
    <defs><path id="emb-aro" d="M120 120 m-95 0 a95 95 0 1 1 190 0 a95 95 0 1 1 -190 0"/></defs>
    <g fill="none" stroke="currentColor">
      <circle class="traza" pathLength="1" cx="120" cy="120" r="112" stroke-width="1.1"/>
      <circle class="traza" pathLength="1" cx="120" cy="120" r="108" stroke-width=".5"/>
      <circle class="traza" pathLength="1" cx="120" cy="120" r="82" stroke-width=".5"/>
    </g>
    <text class="emb-leyenda" fill="currentColor"><textPath href="#emb-aro" startOffset="0" textLength="590" lengthAdjust="spacing">${leyenda}</textPath></text>
    ${emblemaNucleo(120, 126, 44, 12, 1.5)}
  </svg>`;
}

/* ------------------------------------------------------------ viñetas de nivel */

function escalon(pts) { return 'M' + pts.map(([x, y]) => f(x) + ' ' + f(y)).join('L'); }

const VINETAS = {
  /* 0 · Tiempo continuo: una trayectoria escalonada. */
  escalera: () => `
    <line class="traza vin-eje" pathLength="1" x1="14" y1="104" x2="178" y2="104"/>
    <line class="traza vin-eje" pathLength="1" x1="14" y1="104" x2="14" y2="12"/>
    <path class="traza" pathLength="1" d="${escalon([[14, 78], [46, 78], [46, 52], [70, 52], [70, 78], [104, 78], [104, 28], [124, 28], [124, 52], [176, 52]])}"/>
    <circle class="vin-p" cx="46" cy="78" r="2.6"/><circle class="vin-p" cx="70" cy="52" r="2.6"/>
    <circle class="vin-p" cx="104" cy="78" r="2.6"/><circle class="vin-p" cx="124" cy="28" r="2.6"/>`,
  /* 1 · Funciones de transición: la matriz P(t), cada casilla un tono. */
  matriz: () => {
    const op = [[0.9, 0.35, 0.15], [0.3, 0.75, 0.4], [0.12, 0.4, 0.85]];
    let s = '';
    op.forEach((fila, i) => fila.forEach((o, j) => {
      s += `<rect class="traza" pathLength="1" x="${56 + j * 26}" y="${20 + i * 26}" width="22" height="22"/>`;
      s += `<rect x="${59 + j * 26}" y="${23 + i * 26}" width="16" height="16" fill="currentColor" stroke="none" opacity="${o}"/>`;
    }));
    return s + `<path class="traza vin-tenue" pathLength="1" d="M48 16 L44 16 L44 100 L48 100 M138 16 L142 16 L142 100 L138 100"/>`;
  },
  /* 2 · El reloj sin memoria: la cola exponencial y la misma cola, más adelante. */
  reloj: () => {
    const a = [], b = [];
    for (let i = 0; i <= 80; i++) {
      const x = i / 80 * 3;
      a.push([16 + i * 2, 100 - 76 * Math.exp(-x)]);
    }
    for (let i = 0; i <= 52; i++) {
      const x = i / 80 * 3;
      b.push([72 + i * 2, 100 - 76 * Math.exp(-x)]);
    }
    return `<line class="traza vin-eje" pathLength="1" x1="14" y1="100" x2="180" y2="100"/>
      <path class="traza" pathLength="1" d="${escalon(a)}"/>
      <path class="traza vin-tenue" pathLength="1" d="${escalon(b)}" stroke-dasharray="3 3"/>
      <line class="traza vin-recta" pathLength="1" x1="72" y1="100" x2="72" y2="22"/>`;
  },
  /* 3 · Saltar: un estado y tres relojes que compiten por sus destinos. */
  saltos: () => `
    <circle class="traza" pathLength="1" cx="40" cy="60" r="14"/>
    <circle class="traza" pathLength="1" cx="148" cy="20" r="10"/>
    <circle class="traza" pathLength="1" cx="156" cy="60" r="10"/>
    <circle class="traza" pathLength="1" cx="148" cy="100" r="10"/>
    <path class="traza vin-recta" pathLength="1" d="M54 56 Q96 26 136 22 M130 17 L137 22 L130 27"/>
    <path class="traza vin-tenue" pathLength="1" d="M55 60 L144 60 M137 55 L144 60 L137 65"/>
    <path class="traza vin-tenue" pathLength="1" d="M54 64 Q96 94 136 98 M130 93 L137 98 L130 103"/>
    <circle class="vin-p" cx="40" cy="60" r="4"/>`,
  /* 4 · El generador: p_ii(h) en el origen y su tangente, de pendiente −v_i. */
  tangente: () => {
    const c = [];
    for (let i = 0; i <= 80; i++) { const x = i / 80 * 2; c.push([20 + i * 2, 18 + 80 * (1 - Math.exp(-x))]); }
    return `<line class="traza vin-eje" pathLength="1" x1="20" y1="104" x2="180" y2="104"/>
      <line class="traza vin-eje" pathLength="1" x1="20" y1="104" x2="20" y2="10"/>
      <path class="traza" pathLength="1" d="${escalon(c)}"/>
      <line class="traza vin-recta" pathLength="1" x1="20" y1="18" x2="104" y2="102"/>
      <circle class="vin-p" cx="20" cy="18" r="3"/>`;
  },
  /* 5 · Kolmogorov: el tramo corto al principio o al final. */
  flechas: () => `
    <line class="traza" pathLength="1" x1="14" y1="60" x2="176" y2="60"/>
    <rect class="traza vin-recta" pathLength="1" x="14" y="50" width="22" height="20"/>
    <rect class="traza vin-tenue" pathLength="1" x="154" y="50" width="22" height="20"/>
    <text class="vin-t vin-chica" x="12" y="40">h</text>
    <text class="vin-t vin-chica" x="160" y="40">h</text>
    <text class="vin-t vin-chica" x="84" y="94">t</text>`,
  /* 6 · La exponencial de una matriz: una serie que se acerca. */
  serie: () => {
    const ex = [];
    for (let i = 0; i <= 80; i++) { const x = i / 80 * 2; ex.push([16 + i * 2, 100 - 70 * Math.exp(-1.2 * x)]); }
    const t1 = [[16, 30], [96, 100]];
    const t2 = [];
    for (let i = 0; i <= 80; i++) { const x = i / 80 * 2; t2.push([16 + i * 2, 100 - 70 * (1 - 1.2 * x + 0.72 * x * x)]); }
    return `<line class="traza vin-eje" pathLength="1" x1="14" y1="100" x2="180" y2="100"/>
      <path class="traza" pathLength="1" d="${escalon(ex)}"/>
      <path class="traza vin-tenue" pathLength="1" d="${escalon(t1)}" stroke-dasharray="3 3"/>
      <path class="traza vin-tenue" pathLength="1" d="${escalon(t2.filter(p => p[1] > 8))}" stroke-dasharray="2 3"/>`;
  },
  /* 7 · El equilibrio: dos curvas que olvidan de dónde partieron. */
  equilibrio: () => {
    const a = [], b = [];
    for (let i = 0; i <= 80; i++) {
      const x = i / 80 * 4, e = Math.exp(-1.4 * x);
      a.push([14 + i * 2, 98 - 84 * (0.4 + 0.6 * e)]);
      b.push([14 + i * 2, 98 - 84 * (0.4 - 0.4 * e)]);
    }
    return `<line class="traza vin-eje" pathLength="1" x1="14" y1="98" x2="180" y2="98"/>
      <line class="traza vin-recta" pathLength="1" x1="14" y1="64.4" x2="178" y2="64.4" stroke-dasharray="4 4"/>
      <path class="traza" pathLength="1" d="${escalon(a)}"/>
      <path class="traza vin-tenue" pathLength="1" d="${escalon(b)}"/>`;
  }
};

/* ---- Las viñetas del mercado (mundo 2) ---- */
Object.assign(VINETAS, {
  /* Tick 0 · La cinta: marcas irregulares y la escalera de N_t encima. */
  cinta: () => {
    const W = [22, 34, 40, 71, 98, 104, 133, 160];
    const esc = [[14, 76]];
    W.forEach((x, i) => { esc.push([x, 76 - 8 * i]); esc.push([x, 76 - 8 * (i + 1)]); });
    esc.push([178, 76 - 8 * W.length]);
    return `<line class="traza vin-eje" pathLength="1" x1="14" y1="100" x2="178" y2="100"/>
      ${W.map(x => `<line class="traza vin-recta" pathLength="1" x1="${x}" y1="93" x2="${x}" y2="107"/>`).join('')}
      <path class="traza" pathLength="1" d="${escalon(esc)}"/>`;
  },
  /* Tick 1 · Contar es Poisson: barras de una Poisson(3) y sus puntos. */
  barras: () => {
    const p = [0.05, 0.15, 0.22, 0.22, 0.17, 0.1, 0.05];
    return `<line class="traza vin-eje" pathLength="1" x1="14" y1="104" x2="178" y2="104"/>
      ${p.map((v, i) => `<rect class="traza" pathLength="1" x="${22 + i * 22}" y="${104 - v * 380}" width="14" height="${v * 380}"/>`).join('')}
      ${p.map((v, i) => `<circle class="vin-p" cx="${29 + i * 22}" cy="${104 - v * 380 - 7}" r="2.4"/>`).join('')}`;
  },
  /* Tick 2 · La paradoja: un intervalo largo resaltado y la flecha que cae en él. */
  parada: () => `
    <line class="traza vin-eje" pathLength="1" x1="14" y1="70" x2="178" y2="70"/>
    ${[24, 40, 52, 112, 128, 150, 166].map(x => `<line class="traza vin-recta" pathLength="1" x1="${x}" y1="60" x2="${x}" y2="80"/>`).join('')}
    <rect class="traza vin-tenue" pathLength="1" x="52" y="56" width="60" height="28"/>
    <path class="traza" pathLength="1" d="M84 20 L84 50 M78 42 L84 50 L90 42"/>`,
  /* Tick 3 · Juntar y separar: dos ríos que confluyen. */
  rios: () => `
    <path class="traza" pathLength="1" d="M14 28 C70 28 80 60 120 60 L178 60"/>
    <path class="traza vin-tenue" pathLength="1" d="M14 92 C70 92 80 60 120 60"/>
    ${[30, 54].map(x => `<circle class="vin-p" cx="${x}" cy="28" r="3"/>`).join('')}
    ${[40, 64].map(x => `<circle class="vin-p" cx="${x}" cy="92" r="3"/>`).join('')}
    ${[132, 146, 158, 170].map(x => `<circle class="vin-p" cx="${x}" cy="60" r="3"/>`).join('')}`,
  /* Tick 4 · Uniformes ordenadas: varias sesiones con sus puntos. */
  puntos: () => {
    const filas = [[30, 82, 120, 160], [50, 64, 140, 170], [22, 98, 110, 150]];
    return filas.map((f, r) => `<line class="traza vin-eje" pathLength="1" x1="14" y1="${30 + r * 30}" x2="178" y2="${30 + r * 30}"/>
      ${f.map((x, i) => `<circle class="vin-p${i === 1 ? '' : ' vin-tenue'}" cx="${x}" cy="${30 + r * 30}" r="${i === 1 ? 4 : 3}"/>`).join('')}`).join('');
  },
  /* Tick 5 · La lupa sobre un intervalo diminuto. */
  lupa: () => `
    <line class="traza vin-eje" pathLength="1" x1="14" y1="90" x2="178" y2="90"/>
    ${[30, 62, 88, 140].map(x => `<line class="traza vin-recta" pathLength="1" x1="${x}" y1="82" x2="${x}" y2="98"/>`).join('')}
    <circle class="traza" pathLength="1" cx="110" cy="48" r="26"/>
    <path class="traza" pathLength="1" d="M128 66 L150 88"/>
    <path class="traza vin-tenue" pathLength="1" d="M96 48 H124 M104 40 V56 M118 40 V56"/>`,
  /* Tick 6 · La U de la sesión. */
  ucurva: () => {
    const c = [];
    for (let i = 0; i <= 80; i++) { const x = i / 80 * 2 - 1; c.push([16 + i * 2, 96 - 70 * (0.2 + 0.8 * x * x)]); }
    return `<line class="traza vin-eje" pathLength="1" x1="14" y1="100" x2="178" y2="100"/>
      <path class="traza" pathLength="1" d="${escalon(c)}"/>
      <line class="traza vin-recta" pathLength="1" x1="96" y1="100" x2="96" y2="18" stroke-dasharray="3 3"/>`;
  },
  /* Tick 7 · Saltos de tamaño aleatorio. */
  'saltos-grandes': () => `
    <line class="traza vin-eje" pathLength="1" x1="14" y1="104" x2="178" y2="104"/>
    <path class="traza" pathLength="1" d="${escalon([[14, 100], [40, 100], [40, 86], [76, 86], [76, 52], [104, 52], [104, 44], [146, 44], [146, 18], [178, 18]])}"/>
    <circle class="vin-p" cx="76" cy="52" r="2.6"/><circle class="vin-p" cx="146" cy="18" r="2.6"/>`,
  /* Tick 8 · λ al azar: un dado y dos histogramas. */
  dados: () => `
    <rect class="traza" pathLength="1" x="18" y="34" width="44" height="44" rx="4"/>
    <circle class="vin-p" cx="30" cy="46" r="3"/><circle class="vin-p" cx="50" cy="66" r="3"/><circle class="vin-p" cx="40" cy="56" r="3"/>
    <line class="traza vin-eje" pathLength="1" x1="78" y1="100" x2="180" y2="100"/>
    ${[0.5, 0.8, 0.6, 0.3, 0.2, 0.3, 0.25, 0.15].map((v, i) => `<rect class="traza${i > 3 ? ' vin-tenue' : ''}" pathLength="1" x="${82 + i * 12}" y="${100 - v * 70}" width="8" height="${v * 70}"/>`).join('')}`,
  /* Tick 9 · El plano: puntos y el círculo vacío. */
  plano: () => `
    <rect class="traza vin-eje" pathLength="1" x="40" y="10" width="110" height="100"/>
    ${[[52, 24], [70, 88], [92, 30], [128, 22], [138, 70], [60, 54], [118, 96], [104, 78]].map(([x, y]) => `<circle class="vin-p" cx="${x}" cy="${y}" r="3"/>`).join('')}
    <circle class="traza vin-recta" pathLength="1" cx="95" cy="60" r="19"/>
    <circle class="vin-p" cx="95" cy="60" r="2"/>`
});

export function vineta(nombre, clase = 'vineta') {
  const fn = VINETAS[nombre];
  if (!fn) return '';
  return `<svg class="${clase}" viewBox="0 0 188 120" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${fn()}</g>
  </svg>`;
}

/* ------------------------------------------------------------ iconos */

const ICONOS = {
  luna: '<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/>',
  sol: '<circle cx="12" cy="12" r="4.2"/><path d="M12 1.8v2.6M12 19.6v2.6M1.8 12h2.6M19.6 12h2.6M4.8 4.8l1.8 1.8M17.4 17.4l1.8 1.8M4.8 19.2l1.8-1.8M17.4 6.6l1.8-1.8"/>',
  estrella: '<path d="M12 2.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.9 6.2 20.1l1.4-6.4L2.7 9.3l6.5-.7z"/>',
  bien: '<path d="M4.5 12.5l4.8 4.8L19.5 7"/>',
  mal: '<path d="M6 6l12 12M18 6L6 18"/>',
  plegar: '<path d="M9 5.5l6.5 6.5L9 18.5"/>',
  reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/>',
  corona: '<path d="M3.5 18.5h17M4 16.5L3 7l5 4 4-6.5 4 6.5 5-4-1 9.5z"/>',
  rayo: '<path d="M13.5 2.5L5 13.5h6l-1.5 8L19 10h-6z"/>',
  mapa: '<path d="M3 6l6-2.5 6 2.5 6-2.5v14.5l-6 2.5-6-2.5-6 2.5zM9 3.5v14.5M15 6v14.5"/>',
  nota: '<path d="M9 18.5V5.5l11-2.5v13"/><circle cx="6.5" cy="18.5" r="2.6"/><circle cx="17.5" cy="16" r="2.6"/>',
  pista: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.4 1.1 2.2h5c0-.8.4-1.7 1.1-2.2A6 6 0 0 0 12 3z"/>',
  libro: '<path d="M3.5 5.2c3-1.2 5.9-1.2 8.5.6 2.6-1.8 5.5-1.8 8.5-.6v13.4c-3-1.1-5.9-1.1-8.5.6-2.6-1.7-5.5-1.7-8.5-.6zM12 5.8v13.4"/>',
  trofeo: '<path d="M7 4h10v4a5 5 0 0 1-10 0zM7 6H3.5a3.5 3.5 0 0 0 3.8 3.5M17 6h3.5a3.5 3.5 0 0 1-3.8 3.5M12 13v4M8 20.5h8M9.5 17h5"/>',
  candado: '<rect x="5" y="10.5" width="14" height="10" rx="1.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>'
};

const DE_TRAZO = new Set(['sol', 'bien', 'mal', 'plegar', 'reloj', 'corona', 'mapa', 'nota', 'pista', 'libro', 'trofeo', 'candado']);

export function icono(nombre, clase = '') {
  const cuerpo = ICONOS[nombre];
  if (!cuerpo) return '';
  const clases = ['ico'].concat(DE_TRAZO.has(nombre) ? ['ico-trazo'] : [], clase ? [clase] : []).join(' ');
  return `<svg class="${clases}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${cuerpo}</svg>`;
}
