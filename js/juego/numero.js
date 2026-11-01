/* ============================================================
   juego/numero.js — leer lo que el lector escribe como respuesta

   Un desafío numérico acepta lo que uno escribiría en un papel:
   «5/6», «0,8333», «e^-2», «exp(-2)», «1 - 2*0,01», «(2/3)(1/2)», «3/7».
   Es un analizador descendente recursivo pequeño y SEGURO (nunca usa
   eval): números con coma o punto, + − * / ^, paréntesis, la constante
   e, y las funciones exp, ln y raiz/sqrt. La multiplicación puede ir
   implícita: «2e», «2(1/3)», «(1/2)(2/3)». Y el factorial de un entero
   (hasta 170), para las Poisson: «e^-2·2^3/3!».

   No hay notación científica a propósito: «1e-3» se lee 1·e − 3, porque
   en este curso la «e» es la de Euler, no la de la calculadora.
   Devuelve un número, o NaN si no se entiende.
   ============================================================ */

const FUNCIONES = { exp: Math.exp, ln: Math.log, log: Math.log, sqrt: Math.sqrt, raiz: Math.sqrt };

function fichas(s) {
  const t = [];
  let i = 0;
  const txt = String(s).toLowerCase().replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/');
  while (i < txt.length) {
    const c = txt[i];
    if (/[0-9.,]/.test(c)) {
      let j = i;
      while (j < txt.length && /[0-9.,]/.test(txt[j])) j++;
      const crudo = txt.slice(i, j).replace(',', '.');
      if ((crudo.match(/\./g) || []).length > 1) return null;
      t.push({ k: 'n', v: Number(crudo) });
      i = j;
    } else if (/[a-zá-ú]/.test(c)) {
      let j = i;
      while (j < txt.length && /[a-zá-ú]/.test(txt[j])) j++;
      const w = txt.slice(i, j);
      if (w === 'e') t.push({ k: 'n', v: Math.E });
      else if (w === 'pi') t.push({ k: 'n', v: Math.PI });
      else if (FUNCIONES[w]) t.push({ k: 'f', v: FUNCIONES[w] });
      else if (w.startsWith('e') && FUNCIONES[w.slice(1)]) { t.push({ k: 'n', v: Math.E }); t.push({ k: 'f', v: FUNCIONES[w.slice(1)] }); }
      else return null;
      i = j;
    } else if ('+-*/^()!'.includes(c)) {
      t.push({ k: c });
      i++;
    } else return null;
  }
  return t;
}

export function leerNumero(texto) {
  if (texto == null || String(texto).trim() === '') return NaN;
  const t = fichas(texto);
  if (!t || !t.length) return NaN;
  let p = 0;
  const mira = () => t[p];
  const toma = k => { if (t[p] && t[p].k === k) { p++; return true; } return false; };

  /* suma := prod (('+'|'-') prod)* */
  function suma() {
    let v = prod();
    for (;;) {
      if (toma('+')) v += prod();
      else if (toma('-')) v -= prod();
      else return v;
    }
  }
  /* prod := unario (('*'|'/'|implícito) unario)* */
  function prod() {
    let v = unario();
    for (;;) {
      if (toma('*')) v *= unario();
      else if (toma('/')) v /= unario();
      else if (mira() && (mira().k === 'n' || mira().k === '(' || mira().k === 'f')) v *= unario();
      else return v;
    }
  }
  /* unario := ('-'|'+') unario | potencia */
  function unario() {
    if (toma('-')) return -unario();
    if (toma('+')) return unario();
    return potencia();
  }
  /* potencia := postfijo ('^' unario)?   (a la derecha: 2^3^2 = 2^9) */
  function potencia() {
    const b = postfijo();
    if (toma('^')) return Math.pow(b, unario());
    return b;
  }
  /* postfijo := primario '!'*   (solo enteros 0..170: «3!» = 6) */
  function postfijo() {
    let v = primario();
    while (toma('!')) {
      if (!(Number.isInteger(v) && v >= 0 && v <= 170)) throw new Error('!');
      let f = 1;
      for (let k = 2; k <= v; k++) f *= k;
      v = f;
    }
    return v;
  }
  function primario() {
    const f = mira();
    if (!f) throw new Error('fin');
    if (f.k === 'n') { p++; return f.v; }
    if (f.k === 'f') {
      p++;
      if (toma('(')) { const v = suma(); if (!toma(')')) throw new Error(')'); return f.v(v); }
      return f.v(potencia());
    }
    if (toma('(')) { const v = suma(); if (!toma(')')) throw new Error(')'); return v; }
    throw new Error('?');
  }

  try {
    const v = suma();
    if (p !== t.length) return NaN;
    return v;
  } catch (e) {
    return NaN;
  }
}

/** ¿Está `x` cerca de `objetivo`? Por defecto, a 0,002 o al 0,5 %, lo que sea más. */
export function cerca(x, objetivo, tol) {
  if (!isFinite(x)) return false;
  const margen = tol !== undefined ? tol : Math.max(0.002, 0.005 * Math.abs(objetivo));
  return Math.abs(x - objetivo) <= margen;
}
