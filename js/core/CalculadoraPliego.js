import { Postura } from './Postura.js';

const EPSILON = 1e-9;

/**
 * Calcula cuántas piezas entran en un pliego. No toca el DOM.
 *
 * Reglas:
 *  - Se trabaja sobre el área útil (pliego menos márgenes).
 *  - Una fila de n piezas ocupa n*ancho + (n-1)*medianil.
 *  - Se prueba la pieza normal y girada 90° y se elige la que más piezas da.
 *    Si empatan, se prefiere la normal.
 *  - El conjunto se centra en el pliego, sin salirse del área útil.
 *
 * Parámetros (cm):
 *   pliego:     { ancho, alto }
 *   pieza:      { ancho, alto }                 medida de corte
 *   margenes:   número (igual en los 4 lados) o { arriba, derecha, abajo, izquierda }
 *   medianiles: número (igual en ambos sentidos) o { horizontal, vertical }
 */
export class CalculadoraPliego {
  constructor({ pliego, pieza, margenes = 0, medianiles = 0 }) {
    this.pliego = pliego;
    this.pieza = pieza;
    this.margenes = CalculadoraPliego.normalizarMargenes(margenes);
    this.medianiles = CalculadoraPliego.normalizarMedianiles(medianiles);
  }

  static normalizarMargenes(m) {
    if (typeof m === 'number') return { arriba: m, derecha: m, abajo: m, izquierda: m };
    return {
      arriba: m?.arriba ?? 0,
      derecha: m?.derecha ?? 0,
      abajo: m?.abajo ?? 0,
      izquierda: m?.izquierda ?? 0,
    };
  }

  static normalizarMedianiles(m) {
    if (typeof m === 'number') return { horizontal: m, vertical: m };
    return { horizontal: m?.horizontal ?? 0, vertical: m?.vertical ?? 0 };
  }

  /** Devuelve un texto con el problema de los datos, o '' si están bien. */
  validar() {
    const positivo = (n) => Number.isFinite(n) && n > 0;
    const noNegativo = (n) => Number.isFinite(n) && n >= 0;
    if (!positivo(this.pliego?.ancho) || !positivo(this.pliego?.alto)) return 'La medida del pliego debe ser mayor que 0.';
    if (!positivo(this.pieza?.ancho) || !positivo(this.pieza?.alto)) return 'La medida de la pieza debe ser mayor que 0.';
    if (!Object.values(this.margenes).every(noNegativo)) return 'Los márgenes no pueden ser negativos.';
    if (!Object.values(this.medianiles).every(noNegativo)) return 'Los medianiles no pueden ser negativos.';
    return '';
  }

  /** Cuántas piezas de `largo` entran en `util`, con `sep` entre una y otra. */
  static cuantasEntran(util, largo, sep) {
    if (largo > util + EPSILON) return 0;
    return Math.floor((util + sep) / (largo + sep) + EPSILON);
  }

  calcular() {
    const base = {
      pliego: this.pliego,
      margenes: this.margenes,
      medianiles: this.medianiles,
      pieza: this.pieza,
    };

    const problema = this.validar();
    if (problema) return Postura.noEntra(problema, base);

    const m = this.margenes;
    const util = {
      ancho: this.pliego.ancho - m.izquierda - m.derecha,
      alto: this.pliego.alto - m.arriba - m.abajo,
    };
    if (util.ancho <= EPSILON || util.alto <= EPSILON) {
      return Postura.noEntra('Los márgenes ocupan todo el pliego: no queda área útil.', base);
    }

    const { ancho, alto } = this.pieza;
    const opciones = [{ girada: false, ancho, alto }];
    if (Math.abs(ancho - alto) > EPSILON) opciones.push({ girada: true, ancho: alto, alto: ancho });

    let mejor = null;
    for (const op of opciones) {
      const columnas = CalculadoraPliego.cuantasEntran(util.ancho, op.ancho, this.medianiles.horizontal);
      const filas = CalculadoraPliego.cuantasEntran(util.alto, op.alto, this.medianiles.vertical);
      const total = columnas * filas;
      if (!mejor || total > mejor.total) mejor = { ...op, columnas, filas, total };
    }

    if (mejor.total === 0) {
      return Postura.noEntra(
        `La pieza no entra en el área útil del pliego (${this.formatear(util.ancho)} × ${this.formatear(util.alto)}).`,
        base,
      );
    }

    const { columnas, filas, total } = mejor;
    const usadoAncho = columnas * mejor.ancho + (columnas - 1) * this.medianiles.horizontal;
    const usadoAlto = filas * mejor.alto + (filas - 1) * this.medianiles.vertical;

    // El conjunto se centra en el pliego; si los márgenes son desparejos, se corre lo justo para respetarlos.
    const centrar = (total, usado, antes, despues) => Math.min(Math.max((total - usado) / 2, antes), total - despues - usado);
    const inicioX = centrar(this.pliego.ancho, usadoAncho, m.izquierda, m.derecha);
    const inicioY = centrar(this.pliego.alto, usadoAlto, m.arriba, m.abajo);

    const piezas = [];
    for (let f = 0; f < filas; f++) {
      for (let c = 0; c < columnas; c++) {
        piezas.push({
          x: inicioX + c * (mejor.ancho + this.medianiles.horizontal),
          y: inicioY + f * (mejor.alto + this.medianiles.vertical),
          ancho: mejor.ancho,
          alto: mejor.alto,
          girada: mejor.girada,
        });
      }
    }

    const areaPliego = this.pliego.ancho * this.pliego.alto;
    const areaPiezas = total * ancho * alto;

    return new Postura({
      ...base,
      entra: true,
      filas,
      columnas,
      total,
      girada: mejor.girada,
      aprovechamiento: (areaPiezas / areaPliego) * 100,
      sobrante: {
        area: areaPliego - areaPiezas,
        ancho: Math.max(0, util.ancho - usadoAncho),
        alto: Math.max(0, util.alto - usadoAlto),
      },
      piezas,
    });
  }

  formatear(n) {
    return `${Math.round(n * 100) / 100} cm`;
  }
}
