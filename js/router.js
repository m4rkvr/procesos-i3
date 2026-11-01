/* ============================================================
   router.js — router de hash minimalista

   Copia literal del de casino-medida (js/router.js). Se copia y no se
   importa con ../ porque esta app es otro repositorio y otro despliegue.
   Las rutas de esta app están en js/app.js.
   ============================================================ */

const rutas = [];
let actual = null;
let alCambiar = null;

export function ruta(patron, handler) {
  // '#/s/:id' -> regex
  const partes = patron.split('/').filter(Boolean);
  rutas.push({ patron, partes, handler });
}

export function onCambio(fn) { alCambiar = fn; }

export function parse(hash) {
  const limpio = (hash || '').replace(/^#\/?/, '');
  const [camino, query] = limpio.split('?');
  const partes = camino.split('/').filter(Boolean);
  const params = {};
  if (query) for (const par of query.split('&')) {
    const [k, v] = par.split('=');
    params[decodeURIComponent(k)] = decodeURIComponent(v || '');
  }
  return { partes, params };
}

function emparejar(partes) {
  for (const r of rutas) {
    if (r.partes.length !== partes.length) continue;
    const args = {};
    let ok = true;
    for (let i = 0; i < r.partes.length; i++) {
      const p = r.partes[i];
      if (p.startsWith(':')) args[p.slice(1)] = decodeURIComponent(partes[i]);
      else if (p !== partes[i]) { ok = false; break; }
    }
    if (ok) return { handler: r.handler, args };
  }
  return null;
}

export function navegar(a, reemplazar = false) {
  const h = a.startsWith('#') ? a : '#' + a;
  if (location.hash === h) { resolver(); return; }
  if (reemplazar) {
    // replaceState no dispara `hashchange`: hay que resolver a mano.
    history.replaceState(null, '', h);
    resolver();
  } else {
    location.hash = h;
  }
}

export function rutaActual() { return actual; }

export function resolver() {
  const { partes, params } = parse(location.hash);
  const m = emparejar(partes);
  actual = { partes, params, camino: '#/' + partes.join('/') };
  if (alCambiar) alCambiar(actual);
  if (m) m.handler(Object.assign({}, m.args, { _params: params }));
  else if (rutas.length) rutas[0].handler({ _params: params });
}

export function iniciar() {
  window.addEventListener('hashchange', resolver);
  if (!location.hash) history.replaceState(null, '', '#/');
  resolver();
}
