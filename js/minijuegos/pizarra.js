/* ============================================================
   minijuegos/pizarra.js — La pizarra (el cronómetro del mercado)

   La misma máquina que el cronómetro de la cadena (minijuegos/
   cronometro.js), con las cuentas del proceso de Poisson que la I3 pide
   en segundos: λt, e^{−λt}, una Poisson puntual, E(W_n), superposición,
   adelgazamiento, la binomial y kt/(n+1) sabiendo el total, compuesto,
   mixto, no homogéneo e inspección (juego/mercado.js, preguntaMercado).
   Acepta factoriales: «e^-2·2^3/3!».
   ============================================================ */

import { jugarCon } from './cronometro.js';
import { preguntaMercado } from '../juego/mercado.js';

export const jugar = jugarCon(preguntaMercado, '3/8 · 0,25 · e^-2·2^3/3!');
