/* ============================================================
   math.js — puente con MathJax 3 (tex-svg vendorizado)
   + un mini-markdown inline para el contenido.

   Copia del de funcional-i3 (que viene de integracion-i3), con los
   enlaces de esta página:
     · [[id|texto]]        un resultado de la materia (#/ref/<id>);
     · [[nivel:n3|texto]]  un nivel del mapa (#/nivel/n3);
     · [[jefe:id|texto]]   un jefe, es decir, un ejercicio (#/jefe/<id>);
     · [[caja:id|texto]]   una caja del formulario (#/formulario/<id>);
     · una línea que termina en « \» se parte ahí con <br>;
     · tipografiar() encola: dos llamadas seguidas no se pisan.
   ============================================================ */

let listo = null;

function esperarMathJax() {
  if (listo) return listo;
  listo = new Promise(resolve => {
    const t0 = Date.now();
    (function check() {
      if (window.MathJax && window.MathJax.typesetPromise) return resolve(true);
      if (Date.now() - t0 > 15000) {
        console.warn('MathJax no cargó; las fórmulas se mostrarán en TeX crudo.');
        return resolve(false);
      }
      setTimeout(check, 60);
    })();
  });
  return listo;
}

/* Una sola cola: MathJax no admite dos typesetPromise a la vez. */
let cola = Promise.resolve();

/** Tipografía las fórmulas dentro de los nodos dados. */
export function tipografiar(nodos) {
  const lista = Array.isArray(nodos) ? nodos : [nodos];
  cola = cola.then(async () => {
    const ok = await esperarMathJax();
    if (!ok) return;
    const validos = lista.filter(n => n && n.isConnected !== false);
    if (!validos.length) return;
    try {
      if (window.MathJax.typesetClear) window.MathJax.typesetClear(validos);
      await window.MathJax.typesetPromise(validos);
    } catch (e) {
      console.warn('Error tipografiando', e);
    }
    ajustarAnchas(validos);
  });
  return cola;
}

/* MathJax 3 no parte líneas: una fórmula en línea más ancha que su
   columna (pasa en el teléfono) se saldría de la página. Esas, y solo
   esas, pasan a bloque con desplazamiento horizontal propio. Se vuelve a
   mirar cuando cambia el ancho de la ventana. */
export function ajustarAnchas(raices) {
  (raices || []).forEach(raiz => {
    if (!raiz || !raiz.querySelectorAll) return;
    raiz.querySelectorAll('mjx-container:not([display="true"])').forEach(m => {
      m.classList.remove('mjx-ancha');
      /* Se mide contra la caja que la contiene: si el padre es inline (el
         <span class="nw"> que la pega a su puntuación, un <strong>, un
         enlace), su clientWidth es 0 y hay que subir. */
      let padre = m.parentElement;
      while (padre && padre !== raiz && getComputedStyle(padre).display === 'inline') padre = padre.parentElement;
      if (!padre) return;
      const cs = getComputedStyle(padre);
      const disponible = padre.clientWidth - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0);
      if (disponible > 0 && m.getBoundingClientRect().width > disponible + 1) m.classList.add('mjx-ancha');
    });
  });
}

let esperaAncho = 0;
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('resize', () => {
    clearTimeout(esperaAncho);
    esperaAncho = setTimeout(() => ajustarAnchas([document.getElementById('view')]), 200);
  });
}

/* ------------------------------------------------------------ markdown mínimo */

export function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Centinelas de control: sobreviven a esc() y ningún regex de markdown los toca.
const AB = String.fromCharCode(1);
const CI = String.fromCharCode(2);

/**
 * Convierte texto a HTML respetando las fórmulas $...$ y $$...$$.
 * Soporta **negrita**, *cursiva*, `código`, [[id|texto]] (un resultado),
 * [[nivel:id|texto]], [[jefe:id|texto]], [[caja:id|texto]], listas con
 * "- " o "1. ", párrafos separados por línea en blanco y « \» al final de
 * una línea para partirla.
 */
export function md(texto) {
  if (!texto) return '';
  const formulas = [];

  // 1. Aparcar las fórmulas para que el markdown no las toque
  let t = String(texto).replace(
    /\$\$[\s\S]+?\$\$|\$(?:\\.|[^$\\\n])+?\$/g,
    m => { formulas.push(m); return AB + (formulas.length - 1) + CI; }
  );

  // 2. Escapar HTML
  t = esc(t);

  // 3. Markdown inline
  t = t
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(¡¿—-])\*([^*\n]+)\*/g, '$1<em>$2</em>')
    .replace(/\[\[nivel:([a-z0-9-]+)(?:#([a-z0-9.-]+))?\|([^\]]+)\]\]/g, (_, n, a, txt) => `<a class="xref xref-nivel" href="#/nivel/${n}${a ? '/' + a : ''}">${txt}</a>`)
    .replace(/\[\[jefe:([a-z0-9-]+)\|([^\]]+)\]\]/g, '<a class="xref xref-jefe" href="#/jefe/$1">$2</a>')
    .replace(/\[\[caja:([a-z0-9.-]+)\|([^\]]+)\]\]/g, '<a class="xref xref-caja" href="#/formulario/$1">$2</a>')
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '<a class="xref" data-ref="$1" href="#/ref/$1">$2</a>')
    .replace(/\[\[([^\]]+)\]\]/g, '<a class="xref" data-ref="$1" href="#/ref/$1">$1</a>')
    .replace(/ \\\n/g, '<br>');

  // 4. Bloques: listas y párrafos
  const salida = t.split(/\n{2,}/).map(bloque => {
    const b = bloque.trim();
    if (!b) return '';
    // Grupos de líneas consecutivas del mismo tipo: texto, viñeta o número.
    const grupos = [];
    for (const l of b.split('\n')) {
      const tipo = /^\s*[-•]\s+/.test(l) ? 'ul' : /^\s*\d+[.)]\s+/.test(l) ? 'ol' : 'p';
      const ult = grupos[grupos.length - 1];
      if (ult && ult.tipo === tipo) ult.lineas.push(l);
      else grupos.push({ tipo, lineas: [l] });
    }
    return grupos.map(({ tipo, lineas }) => {
      if (tipo === 'ul') return '<ul>' + lineas.map(l => `<li>${l.replace(/^\s*[-•]\s+/, '')}</li>`).join('') + '</ul>';
      if (tipo === 'ol') return '<ol>' + lineas.map(l => `<li>${l.replace(/^\s*\d+[.)]\s+/, '')}</li>`).join('') + '</ol>';
      return `<p>${lineas.map(l => l.trim()).join('\n')}</p>`;
    }).join('');
  }).join('');

  // 5. Devolver las fórmulas a su sitio, ESCAPADAS.
  //
  // Imprescindible (ver la nota de integracion-i3): si volvieran crudas, un
  // `<` seguido de letra —`|x-x_0|<r`, `$x<y$`— lo leería el parser de HTML
  // como el principio de una etiqueta. Escapar es transparente para MathJax,
  // que lee el TeX del `textContent` del nodo.
  // Una fórmula y la puntuación pegada a ella —«$t<0$),», «($x$»— no se
  // separan al partir la línea.
  const pegada = new RegExp('([(«\\[¿¡]*)' + AB + '(\\d+)' + CI + '([.,;:)\\]»!?]*)', 'g');
  return salida.replace(pegada, (_, antes, i, despues) => (antes || despues)
    ? `<span class="nw">${antes}${esc(formulas[+i])}${despues}</span>`
    : esc(formulas[+i]));
}

/** Igual que md() pero sin el <p> envolvente (para títulos y celdas). */
export function mdInline(texto) {
  return md(texto)
    .replace(/^<p>/, '')
    .replace(/<\/p>$/, '')
    .replace(/<\/p>\s*<p>/g, ' ');
}

/** Texto plano (para atributos title y aria-label): sin TeX ni markdown. */
export function plano(texto) {
  return String(texto == null ? '' : texto)
    .replace(/\$\$?([^$]*)\$\$?/g, '$1')
    .replace(/\\[A-Za-z]+/g, '')
    .replace(/[{}_^*`]/g, '')
    .replace(/\[\[(?:[a-z]+:)?[^\]|]+\|([^\]]+)\]\]/g, '$1')
    .replace(/\s+/g, ' ')
    .replace(/"/g, '&quot;')
    .trim();
}
