/* ============================================================
   pruebas/navegador.cjs — la página entera, en Chromium de verdad

   Como la de funcional-i3: Playwright (el de la caché de npx), un
   servidor en un puerto libre y, en cada ruta, ningún error de consola,
   ningún mjx-merror, ningún «$» suelto ni undefined/NaN. Después:
     · todo enlace interno lleva a algo que existe (con su ancla);
     · las nueve figuras se montan al acercarse;
     · el JUEGO: un desafío mal y bien (XP, trampa), una matriz, un nivel
       completo (estrellas, salida), un jefe vencido (vida, desarrollo
       abierto, logro), el mapa refleja todo, la partida sobrevive a
       recargar y se puede borrar;
     · la cabecera cabe de 1440 a 360 px, y a 390 px ninguna pantalla
       desborda con todo lo plegado abierto;
     · el SONIDO: nada antes del primer gesto; el primero despierta el
       audio y la música (una cadena que tiene estado); el botón y la tecla
       S pasan por sus tres estados; ante un jefe la zona es 'jefe' y
       late; y los niveles medidos sin altavoces (medir.js): nada recorta,
       la música entre −38 y −27 dBFS, cada efecto ≥ 3 dB sobre ella.

     node pruebas/navegador.cjs            (o bash pruebas/probar.sh)
     node pruebas/navegador.cjs --rapido   (sin el recorrido a 390 px ni el sonido medido)
   ============================================================ */

const path = require('path');
const fs = require('fs');
const os = require('os');
const net = require('net');
const { spawn } = require('child_process');

const RAIZ = path.resolve(__dirname, '..');
const RAPIDO = process.argv.includes('--rapido');

function cargarPlaywright() {
  try { return require('playwright'); } catch (e) { /* sigue */ }
  const base = path.join(os.homedir(), '.npm/_npx');
  if (fs.existsSync(base)) {
    for (const d of fs.readdirSync(base)) {
      const p = path.join(base, d, 'node_modules/playwright');
      if (fs.existsSync(p)) return require(p);
    }
  }
  return null;
}

function puertoLibre() {
  return new Promise(resolve => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => resolve(p)); });
  });
}

let ok = 0, mal = 0;
function prueba(nombre, cond, extra = '') { if (cond) ok++; else { mal++; console.log('  ✗ ' + nombre + (extra ? ' — ' + extra : '')); } }

const RUTAS = ['/', '/mapa', '/nivel/n0', '/nivel/n1', '/nivel/n2', '/nivel/n3', '/nivel/n4', '/nivel/n5', '/nivel/n6', '/nivel/n7',
  '/jefes', '/jefe/j-central', '/jefe/j-jesse', '/jefe/j-barberia', '/jefe/j-fabrica', '/jefe/j-generador', '/jefe/j-canal',
  '/formulario', '/relampago', '/logros', '/ref/prop-ck', '/nivel/n3/musica', '/formulario/si-piden',
  '/arcade', '/arcade/filas', '/arcade/relojes', '/arcade/memorama', '/arcade/mecha', '/arcade/cronometro',
  /* El mundo 2: el mercado (el proceso de Poisson). */
  '/mapa/mercado', '/mapa/cadena', '/nivel/p0', '/nivel/p1', '/nivel/p2', '/nivel/p3', '/nivel/p4', '/nivel/p5', '/nivel/p6', '/nivel/p7', '/nivel/p8', '/nivel/p9',
  '/jefe/j-mesa', '/jefe/j-ventanilla', '/jefe/j-bloques', '/jefe/j-libro', '/jefe/j-auditor', '/jefe/j-intradia', '/jefe/j-knight', '/jefe/j-catbond',
  '/jefe/j-creditrisk', '/jefe/j-pin', '/relampago/mercado', '/formulario/c-pp-compuesto', '/formulario/si-piden-mercado', '/ref/prop-pp-uniformes',
  '/arcade/es-poisson', '/arcade/sobre-bajo', '/arcade/pizarra',
  /* La I3: la mesa de riesgo (cadenas a tiempo continuo, cap. 5). */
  '/mapa/riesgo', '/nivel/r0', '/nivel/r1', '/nivel/r2', '/nivel/r3', '/nivel/r4', '/nivel/r5', '/nivel/r6', '/nivel/r7',
  '/jefe/j-145', '/jefe/j-recesion', '/jefe/j-inventario', '/jefe/j-motor', '/jefe/j-svb', '/jefe/j-cartera', '/jefe/j-angel',
  '/relampago/riesgo', '/formulario/c-r-g', '/formulario/si-piden-riesgo', '/ref/prop-yule', '/arcade/comite'];

(async () => {
  const pw = cargarPlaywright();
  if (!pw) { console.log('  ✗ no encontré Playwright (npx playwright install chromium)'); process.exit(1); }
  const puerto = await puertoLibre();
  const servidor = spawn('bash', [path.join(RAIZ, 'start.sh'), String(puerto)], { env: Object.assign({}, process.env, { NO_ABRIR: '1' }), stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 900));
  const U = `http://127.0.0.1:${puerto}/#`;
  const b = await pw.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });

  try {
    /* ---------------------------------------------- rutas y enlaces */
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    const errores = [];
    p.on('console', m => { if (m.type() === 'error') errores.push(m.text()); });
    p.on('pageerror', e => errores.push('pageerror: ' + e.message));
    const enlaces = new Set();
    for (const r of RUTAS) {
      errores.length = 0;
      await p.goto(U + r);
      await p.waitForTimeout(1300);
      const info = await p.evaluate(() => {
        const v = document.getElementById('view');
        return {
          merror: document.querySelectorAll('mjx-merror').length,
          dolar: (v.innerText.match(/\$/g) || []).length,
          raro: /undefined|NaN|\[object/.test(v.innerText),
          vacio: !!v.querySelector('.vacio'),
          enlaces: [...document.querySelectorAll('a[href^="#/"]')].map(a => a.getAttribute('href'))
        };
      });
      prueba(`${r}: sin errores`, errores.length === 0, errores.join(' | '));
      prueba(`${r}: MathJax sin errores`, info.merror === 0);
      prueba(`${r}: sin $ sueltos`, info.dolar === 0, String(info.dolar));
      prueba(`${r}: sin undefined/NaN`, !info.raro);
      prueba(`${r}: no es «no existe»`, !info.vacio);
      info.enlaces.forEach(h => enlaces.add(h));
    }
    for (const h of enlaces) {
      await p.goto(U + h.slice(1));
      await p.waitForTimeout(450);
      const r = await p.evaluate(h => {
        const vacio = !!document.querySelector('#view .vacio');
        const partes = h.split('/');
        const ancla = (partes[1] === 'nivel' || partes[1] === 'jefe') && partes[3] ? decodeURIComponent(partes[3]) : null;
        return { vacio, ancla: ancla ? !!document.getElementById(ancla) : true };
      }, h);
      prueba(`enlace ${h}`, !r.vacio && r.ancla);
    }

    /* ---------------------------------------------- figuras */
    const FIGS = { n0: ['trayectoria'], n1: ['chapman'], n2: ['sin-memoria'], n3: ['relojes'], n4: ['zoom-origen', 'constructor'], n5: ['kolmogorov'], n6: ['taylor'], n7: ['dos-estados'],
      p0: ['cinta'], p1: ['conteos'], p2: ['inspeccion'], p3: ['superposicion'], p4: ['uniformes'], p5: ['zoom-h'], p6: ['intradia'], p7: ['compuesto'], p8: ['mixto'], p9: ['plano'],
      r0: ['calificaciones'], r1: ['cohorte'], r2: ['estimador'], r3: ['regimen'], r4: ['inventario'], r5: ['yule'], r6: ['absorcion'], r7: ['saltos-tiempo'] };
    for (const [n, figs] of Object.entries(FIGS)) {
      await p.goto(U + '/nivel/' + n);
      await p.waitForTimeout(900);
      for (const f of figs) {
        await p.$eval(`[data-fig="${f}"]`, el => el.scrollIntoView());
        await p.waitForTimeout(500);
        const montada = await p.$eval(`[data-fig="${f}"]`, el => !!el.querySelector('svg.fg-svg g[data-dib] *'));
        prueba(`figura ${f} montada`, montada);
      }
    }
    await ctx.close();

    /* ---------------------------------------------- el juego */
    const cj = await b.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const g = await cj.newPage();
    const errJ = [];
    g.on('pageerror', e => errJ.push(e.message));
    await g.goto(U + '/nivel/n2');
    await g.waitForTimeout(1200);
    await g.fill('#dsi-n2-d1', '3');
    await g.click('#ds-n2-d1 .ds-comprobar');
    prueba('juego: la trampa explica', /media/i.test(await g.textContent('#ds-n2-d1 .ds-fb')));
    await g.fill('#dsi-n2-d1', '1/3');
    await g.press('#dsi-n2-d1', 'Enter');
    await g.waitForTimeout(300);
    prueba('juego: acierto tras fallar → resuelto', (await g.getAttribute('#ds-n2-d1', 'class')).includes('ds-ok'));
    prueba('juego: 5 XP en el marcador', /\b5\b/.test(await g.textContent('#marcador')));
    for (const [id, v] of [['n2-d2', 'e^-1,5'], ['n2-d3', 'e^-1']]) { await g.fill('#dsi-' + id, v); await g.click(`#ds-${id} .ds-comprobar`); }
    await g.click('#ds-n2-predice .ds-op[data-k="1"]');
    await g.click('#ds-n2-d4 .ds-op[data-k="0"]');
    await g.click('#ds-n2-d5 .ds-op[data-k="f"]');
    await g.waitForTimeout(500);
    prueba('juego: nivel completo abre la salida', (await g.getAttribute('[data-salida]', 'class')).includes('abierta'));
    prueba('juego: dos estrellas (un fallo)', (await g.$$('.nv-progreso .est.on')).length === 2);
    await g.goto(U + '/nivel/n4');
    await g.waitForTimeout(1000);
    const Q = [['-1', '1', '0'], ['1', '-2', '1'], ['1', '3', '-4']];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) await g.fill(`#ds-n4-d3 .ds-celda[data-i="${i}"][data-j="${j}"]`, Q[i][j]);
    prueba('juego: las filas en vivo marcan Σ = 0', (await g.$$('#ds-n4-d3 .ds-suma[data-cero]')).length === 3);
    await g.click('#ds-n4-d3 .ds-comprobar');
    prueba('juego: la matriz se acepta', (await g.getAttribute('#ds-n4-d3', 'class')).includes('ds-ok'));
    await g.goto(U + '/jefe/j-central');
    await g.waitForTimeout(1000);
    for (const f of ['f1', 'f2', 'f3', 'f4', 'f5']) await g.click(`#ds-j-central\\/${f} .ds-op[data-k="0"]`);
    prueba('juego: la vida baja', /1\/6/.test(await g.textContent('[data-vida]')));
    const Qc = [['-3', '3', '0'], ['2', '-5', '3'], ['0', '4', '-4']];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) await g.fill(`#ds-j-central\\/f6 .ds-celda[data-i="${i}"][data-j="${j}"]`, Qc[i][j]);
    await g.click('#ds-j-central\\/f6 .ds-comprobar');
    await g.waitForTimeout(500);
    prueba('juego: jefe vencido', (await g.getAttribute('[data-jefe]', 'class')).includes('vencido'));
    prueba('juego: el desarrollo se abre', await g.$eval('#desarrollo', d => d.open));
    const partida = await g.evaluate(() => JSON.parse(localStorage.getItem('procesos-i3/partida/v1')));
    prueba('juego: logros ganados', ['primer-salto', 'sin-memoria', 'primer-jefe', 'central'].every(k => partida.logros[k]), Object.keys(partida.logros).join(','));
    prueba('juego: XP total', partida.xp === 5 + 10 + 10 + 5 + 10 + 10 + 25 + 10 + 6 * 20 + 50, String(partida.xp));
    await g.reload();
    await g.waitForTimeout(800);
    prueba('juego: la partida sobrevive a recargar', (await g.getAttribute('[data-jefe]', 'class')).includes('vencido'));
    await g.goto(U + '/mapa');
    await g.waitForTimeout(700);
    prueba('mapa: el jefe vencido se ve', (await g.$$('.mapa-nodo.tipo-jefe.hecho')).length === 1);
    prueba('mapa: el nivel completo se ve', (await g.$$('.mapa-nodo.tipo-nivel.hecho')).length === 1);
    await g.click('.mapa-nodo[data-k="3"]');
    await g.waitForTimeout(700);
    prueba('mapa: un nodo lleva a su nivel', (await g.evaluate(() => location.hash)) === '#/nivel/n3');
    await g.goto(U + '/logros');
    await g.waitForTimeout(500);
    await g.click('.pg-reiniciar');
    await g.click('.pg-reiniciar');
    await g.waitForTimeout(300);
    prueba('logros: borrar la partida', (await g.evaluate(() => localStorage.getItem('procesos-i3/partida/v1') === null || JSON.parse(localStorage.getItem('procesos-i3/partida/v1')).xp === 0)));
    /* Relámpago: una ronda entera bien. */
    await g.goto(U + '/relampago');
    await g.waitForTimeout(500);
    await g.click('.rl-comenzar');
    await g.waitForTimeout(400);
    const vs = await g.evaluate(async () => (await import('./content/relampago.js')).RELAMPAGO.map(q => [q.id, q.v]));
    for (const [id, v] of vs) await g.click(`.rl-q[data-q="${id}"] .rl-b[data-v="${v ? 'v' : 'f'}"]`);
    await g.waitForTimeout(500);
    prueba('relámpago: ronda perfecta', /16\/16/.test(await g.textContent('[data-tablero]')));
    prueba('relámpago: logro', await g.evaluate(() => !!JSON.parse(localStorage.getItem('procesos-i3/partida/v1')).logros.relampago));
    /* El arcade: una partida de cada máquina (o un trozo). */
    await g.goto(U + '/arcade/memorama'); await g.waitForTimeout(500);
    await g.click('.mj-jugar'); await g.waitForTimeout(1200);
    const pares = await g.$$eval('.mm-carta', els => { const m = {}; els.forEach(e => { (m[e.dataset.par] = m[e.dataset.par] || []).push(e.dataset.k); }); return Object.values(m); });
    for (const [a, c] of pares) { await g.click(`.mm-carta[data-k="${a}"]`); await g.click(`.mm-carta[data-k="${c}"]`); await g.waitForTimeout(150); }
    await g.waitForTimeout(1300);
    prueba('arcade: memorama perfecto = 6 jugadas y oro', /\b6\b/.test(await g.textContent('.mj-fin-n')) && (await g.$$('.mj-fin .mj-medalla.on')).length === 3);
    await g.goto(U + '/arcade/relojes'); await g.waitForTimeout(400);
    await g.click('.mj-jugar'); await g.waitForTimeout(300);
    await g.click('.mj-op[data-o="pasar"]'); await g.waitForTimeout(2300);
    prueba('arcade: relojes corre y analiza', !!(await g.$('.cr-tabla')) && !!(await g.$('.mj-sig')));
    await g.goto(U + '/arcade/mecha'); await g.waitForTimeout(400);
    await g.click('.mj-jugar'); await g.click('.mc-encender'); await g.waitForTimeout(300);
    const riesgo1 = await g.textContent('[data-riesgo]');
    await g.waitForTimeout(500);
    prueba('arcade: la mecha no cambia su riesgo', riesgo1 === (await g.textContent('[data-riesgo]')) && /39/.test(riesgo1));
    if (await g.$('.mc-plantar')) await g.keyboard.press(' ');
    await g.waitForTimeout(300);
    prueba('arcade: la mecha explica la ronda', /Lo mejor en promedio/.test(await g.textContent('[data-analisis]')));
    await g.goto(U + '/arcade/filas'); await g.waitForTimeout(400);
    await g.click('.mj-jugar'); await g.waitForTimeout(900);
    const resp = await g.evaluate(() => {
      const f = document.querySelector('.lf-fila.objetivo'); if (!f) return null;
      const vals = [...f.querySelectorAll('.lf-celdas b')].filter(b => !b.classList.contains('lf-hueco')).map(b => Number(b.textContent.replace('−', '-')));
      return String(-vals.reduce((a, x) => a + x, 0));
    });
    if (resp !== null) { await g.fill('.lf-input', resp); await g.press('.lf-input', 'Enter'); await g.waitForTimeout(200); }
    prueba('arcade: lluvia de filas suma puntos', resp !== null && Number(await g.textContent('[data-puntos]')) >= 10);
    await g.goto(U + '/arcade/cronometro'); await g.waitForTimeout(400);
    await g.click('.mj-jugar'); await g.waitForTimeout(900);
    prueba('arcade: el cronómetro pregunta (sin $ sueltos)', await g.evaluate(() => { const t = document.querySelector('.cn-tarjeta'); return !!t.querySelector('mjx-container') && !/\$/.test(t.innerText); }));
    await g.fill('.cn-input', '999'); await g.press('.cn-input', 'Enter'); await g.waitForTimeout(300);
    prueba('arcade: el cronómetro corrige', /Era/.test(await g.textContent('[data-fb]')));
    const pj = await g.evaluate(() => JSON.parse(localStorage.getItem('procesos-i3/partida/v1')));
    prueba('arcade: récord y medallas guardados', pj.minijuegos.memorama.mejor === 6 && pj.minijuegos.memorama.medallas === 3 && !!pj.logros['arcade-oro']);
    /* El mercado: el acento, un nivel resuelto con factoriales, un jefe y su arena. */
    await g.goto(U + '/nivel/p1'); await g.waitForTimeout(900);
    prueba('mercado: el nivel marca data-mundo', (await g.evaluate(() => document.documentElement.getAttribute('data-mundo'))) === 'mercado');
    prueba('mercado: el acento es verde', /82,\s*224,\s*140|52e08c/i.test(await g.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--acento') + getComputedStyle(document.querySelector('.cap-titulo') || document.body).color)));
    await g.fill('#dsi-p1-d2', 'e^-2·2^2/2!'); await g.press('#dsi-p1-d2', 'Enter'); await g.waitForTimeout(300);
    prueba('mercado: «e^-2·2^2/2!» se acepta', (await g.getAttribute('#ds-p1-d2', 'class')).includes('ds-ok'));
    await g.fill('#dsi-p1-d3', String(2 * Math.exp(-2) * Math.exp(-6) * Math.pow(6, 4) / 24)); await g.click('#ds-p1-d3 .ds-comprobar'); await g.waitForTimeout(200);
    prueba('mercado: la trampa de los no independientes explica', /independientes/.test(await g.textContent('#ds-p1-d3 .ds-fb')));
    await g.goto(U + '/jefe/j-libro'); await g.waitForTimeout(900);
    prueba('mercado: el jefe muestra el caso real', await g.isVisible('.jf-contexto'));
    for (const [f, v] of [['f1', '5'], ['f2', '3/5'], ['f3', '1-0,4^4-4(0,6)(0,4)^3'], ['f4', '2,928'], ['f5', '2,928/5']]) { await g.fill(`#dsi-j-libro\\/${f}`, v); await g.click(`#ds-j-libro\\/${f} .ds-comprobar`); await g.waitForTimeout(120); }
    await g.click('#ds-j-libro\\/f6 .ds-op[data-k="0"]'); await g.waitForTimeout(500);
    prueba('mercado: el libro de órdenes cae', (await g.getAttribute('[data-jefe]', 'class')).includes('vencido'));
    await g.goto(U + '/mapa'); await g.waitForTimeout(700);
    prueba('mercado: #/mapa abre el mundo del último nodo', (await g.getAttribute('.mapa-pagina', 'data-mapa-mundo')) === 'mercado' && (await g.$$('.mapa-nodo.tipo-jefe.hecho')).length === 1);
    await g.goto(U + '/relampago/mercado'); await g.waitForTimeout(500);
    await g.click('.rl-comenzar'); await g.waitForTimeout(400);
    const vm = await g.evaluate(async () => (await import('./content/relampago.js')).RELAMPAGO_MERCADO.map(q => [q.id, q.v]));
    for (const [id, v] of vm) await g.click(`.rl-q[data-q="${id}"] .rl-b[data-v="${v ? 'v' : 'f'}"]`);
    await g.waitForTimeout(500);
    prueba('relámpago del mercado: ronda perfecta y su logro', /16\/16/.test(await g.textContent('[data-tablero]')) &&
      await g.evaluate(() => !!JSON.parse(localStorage.getItem('procesos-i3/partida/v1')).logros['relampago-mercado']));
    await g.goto(U + '/arcade/es-poisson'); await g.waitForTimeout(400);
    await g.click('.mj-jugar'); await g.waitForTimeout(400);
    await g.click('.ep-cinta[data-j="0"]'); await g.waitForTimeout(300);
    prueba('arcade: ¿Es Poisson? revela las tres cintas', (await g.$$('.ep-cinta.ep-poisson')).length === 1 && /CV/.test(await g.textContent('[data-cintas]')));
    await g.goto(U + '/arcade/sobre-bajo'); await g.waitForTimeout(400);
    await g.click('.mj-jugar'); await g.waitForTimeout(300);
    await g.click('.mj-op[data-o="pasar"]'); await g.waitForTimeout(2400);
    prueba('arcade: Más o menos corre la ventana y analiza', !!(await g.$('.cr-tabla')) && !!(await g.$('.mj-sig')));
    await g.goto(U + '/arcade/pizarra'); await g.waitForTimeout(400);
    await g.click('.mj-jugar'); await g.waitForTimeout(900);
    prueba('arcade: la pizarra pregunta (sin $ sueltos)', await g.evaluate(() => { const t = document.querySelector('.cn-tarjeta'); return !!t.querySelector('mjx-container') && !/\$/.test(t.innerText); }));
    /* La mesa de riesgo: el acento, un desafío con una fórmula, un jefe entero, su arena y el comité. */
    await g.goto(U + '/nivel/r3'); await g.waitForTimeout(900);
    prueba('riesgo: el nivel marca data-mundo', (await g.evaluate(() => document.documentElement.getAttribute('data-mundo'))) === 'riesgo');
    prueba('riesgo: el acento es naranja', /255,\s*154,\s*60|ff9a3c/i.test(await g.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--acento') + getComputedStyle(document.querySelector('.cap-titulo') || document.body).color)));
    await g.fill('#dsi-r3-d1', '0,2/1,4(1-e^-1,4)'); await g.press('#dsi-r3-d1', 'Enter'); await g.waitForTimeout(300);
    prueba('riesgo: «0,2/1,4(1-e^-1,4)» se acepta', (await g.getAttribute('#ds-r3-d1', 'class')).includes('ds-ok'));
    await g.goto(U + '/jefe/j-angel'); await g.waitForTimeout(900);
    for (const [f, v] of [['f1', '20'], ['f2', '1/3'], ['f3', '0,05/12'], ['f4', '80'], ['f5', '3']]) { await g.fill(`#dsi-j-angel\\/${f}`, v); await g.click(`#ds-j-angel\\/${f} .ds-comprobar`); await g.waitForTimeout(120); }
    await g.waitForTimeout(500);
    prueba('riesgo: el ángel caído cae', (await g.getAttribute('[data-jefe]', 'class')).includes('vencido'));
    prueba('riesgo: logro del ángel', await g.evaluate(() => !!JSON.parse(localStorage.getItem('procesos-i3/partida/v1')).logros.angel));
    await g.goto(U + '/mapa'); await g.waitForTimeout(700);
    prueba('riesgo: #/mapa abre la mesa de riesgo', (await g.getAttribute('.mapa-pagina', 'data-mapa-mundo')) === 'riesgo' && (await g.$$('.mapa-nodo.tipo-jefe.hecho')).length === 1);
    prueba('riesgo: el mapa enlaza la historia previa', !!(await g.$('a[href="#/mapa/mercado"].btn')));
    await g.goto(U + '/relampago/riesgo'); await g.waitForTimeout(500);
    await g.click('.rl-comenzar'); await g.waitForTimeout(400);
    const vr = await g.evaluate(async () => (await import('./content/relampago.js')).RELAMPAGO_RIESGO.map(q => [q.id, q.v]));
    for (const [id, v] of vr) await g.click(`.rl-q[data-q="${id}"] .rl-b[data-v="${v ? 'v' : 'f'}"]`);
    await g.waitForTimeout(500);
    prueba('relámpago de la mesa: ronda perfecta y su logro', /16\/16/.test(await g.textContent('[data-tablero]')) &&
      await g.evaluate(() => !!JSON.parse(localStorage.getItem('procesos-i3/partida/v1')).logros['relampago-riesgo']));
    await g.goto(U + '/arcade/comite'); await g.waitForTimeout(400);
    await g.click('.mj-jugar'); await g.waitForTimeout(900);
    prueba('arcade: el comité pregunta (sin $ sueltos)', await g.evaluate(() => { const t = document.querySelector('.cn-tarjeta'); return !!t.querySelector('mjx-container') && !/\$/.test(t.innerText); }));
    await g.goto(U + '/formulario'); await g.waitForTimeout(500);
    await g.click('.f-mundo[data-m="cadena"]'); await g.waitForTimeout(200);
    prueba('formulario: el selector de mundo cambia de cajas', await g.isVisible('#c-q') && !(await g.isVisible('#c-pp-compuesto')));
    prueba('juego: sin excepciones', errJ.length === 0, errJ.join(' | '));
    await cj.close();

    /* ---------------------------------------------- la cabecera, de 1440 a 360 */
    const cc = await b.newContext({ viewport: { width: 1440, height: 800 } });
    const c = await cc.newPage();
    await c.goto(U + '/mapa');
    await c.waitForTimeout(800);
    for (const w of [1440, 1366, 1280, 1180, 1024, 960, 800, 700, 520, 430, 390, 360]) {
      await c.setViewportSize({ width: w, height: 800 });
      await c.waitForTimeout(120);
      const r = await c.evaluate(() => {
        const cab = document.getElementById('cabecera');
        const fuera = [...cab.querySelectorAll('*')].filter(el => { const x = el.getBoundingClientRect(); return x.width > 0 && x.right > window.innerWidth + 1; });
        return { sw: cab.scrollWidth, cw: cab.clientWidth, fuera: fuera.length };
      });
      prueba(`cabecera cabe a ${w}px`, r.sw <= r.cw + 1 && r.fuera === 0, JSON.stringify(r));
    }
    await cc.close();

    /* ---------------------------------------------- 390 px */
    if (!RAPIDO) {
      const cm = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
      const m = await cm.newPage();
      for (const r of RUTAS) {
        await m.goto(U + r);
        await m.waitForTimeout(1000);
        await m.evaluate(() => { document.querySelectorAll('details').forEach(d => { d.open = true; }); window.scrollTo(0, document.body.scrollHeight); });
        await m.waitForTimeout(700);
        const sw = await m.evaluate(() => document.documentElement.scrollWidth);
        prueba(`390px: ${r} no desborda`, sw <= 390, String(sw));
      }
      await cm.close();
    }

    /* ---------------------------------------------- sonido */
    const cs = await b.newContext({ viewport: { width: 1280, height: 900 } });
    const s = await cs.newPage();
    await s.goto(U + '/');
    await s.waitForTimeout(800);
    const antes = await s.evaluate(async () => {
      const M = await import('./js/sonido/motor.js');
      return { ctx: !!M.contexto() };
    });
    prueba('sonido: nada antes del primer gesto', !antes.ctx);
    await s.mouse.click(5, 400);
    await s.waitForTimeout(2500);
    const despues = await s.evaluate(async () => {
      const M = await import('./js/sonido/motor.js');
      const A = await import('./js/sonido/ambiente.js');
      const c = A.cadenaMusical();
      return { vivo: M.vivo(), estado: A.estadoAmbiente(), cadena: c && c.actual !== null, zona: c && c.zona };
    });
    prueba('sonido: el gesto despierta el audio', despues.vivo);
    prueba('sonido: la música es una cadena con estado', despues.cadena && despues.estado.acordes >= 1, JSON.stringify(despues.estado));
    prueba('sonido: la portada es zona calma', despues.zona === 'calma');
    prueba('sonido: la portada dice qué suena', await s.isVisible('[data-suena]'));
    const lbl = async () => s.textContent('#sonidoBtn .cab-sonido-txt');
    prueba('sonido: botón en «Sonido»', (await lbl()) === 'Sonido');
    await s.click('#sonidoBtn');
    prueba('sonido: → «Efectos»', (await lbl()) === 'Efectos');
    await s.click('#sonidoBtn');
    prueba('sonido: → «Silencio»', (await lbl()) === 'Silencio');
    await s.keyboard.press('s');
    prueba('sonido: tecla S → «Sonido»', (await lbl()) === 'Sonido');
    await s.goto(U + '/jefe/j-jesse');
    await s.waitForTimeout(3500);
    const jefeZ = await s.evaluate(async () => { const A = await import('./js/sonido/ambiente.js'); return A.estadoAmbiente(); });
    prueba('sonido: ante un jefe, zona jefe y latido', jefeZ && jefeZ.zona === 'jefe' && jefeZ.latidos > 0, JSON.stringify(jefeZ));
    await s.click('#ds-j-jesse\\/f3 .ds-op[data-k="0"]');
    await s.waitForTimeout(300);
    const sono = await s.evaluate(async () => (await import('./js/sonido/interfaz.js')).sonados());
    prueba('sonido: acertar suena (bien, xp, impacto)', sono.bien >= 1 && sono.xp >= 1 && sono.impacto >= 1, JSON.stringify(sono));
    await s.goto(U + '/arcade/filas');
    await s.waitForTimeout(3500);
    const arc = await s.evaluate(async () => { const A = await import('./js/sonido/ambiente.js'); return A.estadoAmbiente(); });
    prueba('sonido: en una máquina del arcade, zona arcade', arc && arc.zona === 'arcade', JSON.stringify(arc));
    if (!RAPIDO) {
      const med = await s.evaluate(async () => {
        const m = await import('./js/sonido/medir.js');
        const g = await m.medirSonido(40);
        const cada = await m.medirCadaUno(g.bandas);
        return { g: { pico: g.pico, recortes: g.recortes, ambienteRms: g.ambienteRms }, cada };
      });
      prueba('sonido medido: nada recorta', med.g.recortes === 0 && med.g.pico < -0.5, JSON.stringify(med.g));
      prueba('sonido medido: la música entre −38 y −27 dBFS', med.g.ambienteRms > -38 && med.g.ambienteRms < -27, String(med.g.ambienteRms));
      for (const [k, v] of Object.entries(med.cada)) prueba(`sonido medido: «${k}» sobresale ≥ 3 dB`, v.sobresale >= 3 && v.recortes === 0, JSON.stringify(v));
      console.log(`    (música ${med.g.ambienteRms} dBFS RMS, pico del guion ${med.g.pico} dBFS; efectos de +${Math.min(...Object.values(med.cada).map(v => v.sobresale))} a +${Math.max(...Object.values(med.cada).map(v => v.sobresale))} dB)`);
    }
    await cs.close();
  } catch (e) {
    mal++;
    console.log('  ✗ la prueba se cayó: ' + e.message);
  } finally {
    await b.close();
    servidor.kill();
  }
  console.log(`  ${mal ? '✗' : '✓'} navegador: ${ok} comprobaciones, ${mal} fallos`);
  process.exit(mal ? 1 : 0);
})();
