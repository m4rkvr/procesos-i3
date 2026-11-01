/* ============================================================
   juego/riesgo.js — las cuentas del comité de riesgo (mundo 2 de la I3)

   Puro y con semilla, como juego/generadores.js. preguntaRiesgo(rng)
   fabrica una cuenta rápida de cadenas de Markov a tiempo continuo
   (Rincón, cap. 5) con disfraz de mesa de riesgo: tasas y estancias,
   saltos desde una fila de G, la diagonal, la cadena de dos estados,
   tiempos cortos, nacimiento y muerte, M/M/1, Yule, muerte pura, primer
   salto, el estimador N/T y saltos contra tiempo.
   pruebas/probar_riesgo.mjs recalcula miles de ellas.
   ============================================================ */

const elige = (rng, a) => a[Math.floor(rng() * a.length)];
const ent = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
const d = x => String(Math.round(x * 1000) / 1000).replace('.', '{,}');
const c = x => String(Math.round(x * 1000) / 1000).replace('.', ',');

export const TIPOS_RIESGO = ['tasa', 'salto', 'diag', 'dos-pi', 'dos-p', 'h', 'nym', 'mm1', 'yule', 'muerte', 'primer-paso', 'estimador', 'saltos'];

/** Una cuenta rápida: { tipo, md, respuesta, muestra? }. */
export function preguntaRiesgo(rng, tipo = elige(rng, TIPOS_RIESGO)) {
  switch (tipo) {
    case 'tasa': {
      const m = elige(rng, [2, 4, 5, 8, 10, 20, 25]);
      return { tipo, md: `Un bono se queda en BBB, en promedio, $${m}$ años. ¿$\\lambda_{BBB}$ por año?`, respuesta: 1 / m };
    }
    case 'salto': {
      const a = elige(rng, [0.01, 0.02, 0.03]), b = elige(rng, [0.02, 0.04, 0.06]), e = elige(rng, [0.01, 0.02]);
      const L = a + b + e;
      return { tipo, md: `Fila de BB en $G$: a BBB $${d(a)}$, a B $${d(b)}$, a D $${d(e)}$. ¿$p_{BB,B}$?`, respuesta: b / L };
    }
    case 'diag': {
      const a = elige(rng, [0.02, 0.05, 0.1]), b = elige(rng, [0.03, 0.05, 0.2]);
      return { tipo, md: `Fila de $G$: $(${d(a)},\\ ?,\\ ${d(b)})$. ¿Qué va en el $?$`, respuesta: -(a + b) };
    }
    case 'dos-pi': {
      const l = elige(rng, [0.2, 0.5, 1, 2]), m = elige(rng, [0.8, 1, 1.2, 3]);
      return { tipo, md: `Dos estados: sale de E a $${d(l)}$ y de R a $${d(m)}$. ¿$\\pi_R$?`, respuesta: l / (l + m) };
    }
    case 'dos-p': {
      const l = elige(rng, [1, 2]), m = elige(rng, [1, 2, 3]), t = elige(rng, [0.5, 1]);
      const s = l + m;
      return { tipo, md: `Dos estados, $\\lambda=${l}$, $\\mu=${m}$. ¿$p_{01}(${d(t)})$?`, respuesta: (l / s) * (1 - Math.exp(-s * t)), muestra: `${l}/${s}(1-e^-${c(s * t)})` };
    }
    case 'h': {
      const g = elige(rng, [0.02, 0.04, 0.05, 0.1]), dias = elige(rng, [1, 7, 30]);
      return { tipo, md: `$g_{BBB,BB}=${d(g)}$ por año. Aproxima $P(\\text{bajar en }${dias}\\text{ días})$ (año de $365$ días).`, respuesta: g * dias / 365 };
    }
    case 'nym': {
      const l = ent(rng, 1, 6), m = ent(rng, 1, 6);
      return rng() < 0.5
        ? { tipo, md: `Nacimiento y muerte: $\\lambda_i=${l}$, $\\mu_i=${m}$. ¿Estancia media en $i$?`, respuesta: 1 / (l + m) }
        : { tipo, md: `Nacimiento y muerte: $\\lambda_i=${l}$, $\\mu_i=${m}$. ¿$P(\\text{el próximo salto sube})$?`, respuesta: l / (l + m) };
    }
    case 'mm1': {
      const r = elige(rng, [0.5, 0.75, 0.8, 0.9]);
      return rng() < 0.5
        ? { tipo, md: `Cola M/M/1 con $\\rho=${d(r)}$. ¿Número medio en el sistema?`, respuesta: r / (1 - r) }
        : { tipo, md: `Cola M/M/1 con $\\rho=${d(r)}$. ¿Fracción del tiempo vacía?`, respuesta: 1 - r };
    }
    case 'yule': {
      const k = elige(rng, [1, 2, 5, 10]), lt = elige(rng, [1, 2]);
      return { tipo, md: `Yule con $X_0=${k}$ y $\\lambda t=${lt}$. ¿$E(X_t)$?`, respuesta: k * Math.exp(lt), muestra: `${k}e^${lt}` };
    }
    case 'muerte': {
      const N = elige(rng, [2, 4, 5, 10]), mu = elige(rng, [0.1, 0.2, 0.5]);
      return rng() < 0.5
        ? { tipo, md: `Canasta de $${N}$ bonos, cada uno cae a $${d(mu)}$ por año. ¿Años hasta el primer impago, en promedio?`, respuesta: 1 / (N * mu) }
        : { tipo, md: `Canasta de $${N}$ bonos, cada uno cae a $${d(mu)}$ por año y paga $1$ por año vivo. ¿Cupones esperados?`, respuesta: N / mu };
    }
    case 'primer-paso': {
      const a = elige(rng, [0.1, 0.2, 0.25, 0.5]), b = elige(rng, [0.5, 1, 2]);
      return { tipo, md: `A va siempre a B a tasa $${d(a)}$; B va siempre a D (absorbente) a tasa $${d(b)}$. ¿Tiempo medio de A a D?`, respuesta: 1 / a + 1 / b };
    }
    case 'estimador': {
      const T = elige(rng, [500, 800, 1000, 2000]), n = elige(rng, [5, 10, 20, 40]);
      return { tipo, md: `$${T}$ años-bono en BB y $${n}$ impagos desde BB. ¿$\\hat g_{BB,D}$?`, respuesta: n / T };
    }
    case 'saltos':
    default: {
      const l0 = elige(rng, [1, 2]), l1 = elige(rng, [2, 3, 4, 6]);
      return { tipo: 'saltos', md: `Dos estados que se alternan, con $\\lambda_0=${l0}$ y $\\lambda_1=${l1}$. ¿Fracción del tiempo en $0$?`, respuesta: (1 / l0) / (1 / l0 + 1 / l1) };
    }
  }
}
