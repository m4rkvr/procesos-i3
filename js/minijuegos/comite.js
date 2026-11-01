/* ============================================================
   minijuegos/comite.js — El comité de riesgo (el cronómetro de la I3)

   La máquina del cronómetro (minijuegos/cronometro.js) con las cuentas de
   las cadenas a tiempo continuo de Rincón, cap. 5, en la mesa de riesgo
   de un banco (juego/riesgo.js, preguntaRiesgo).
   ============================================================ */

import { jugarCon } from './cronometro.js';
import { preguntaRiesgo } from '../juego/riesgo.js';

export const jugar = jugarCon(preguntaRiesgo, '1/7 · 0,04 · 2/3(1-e^-3)');
