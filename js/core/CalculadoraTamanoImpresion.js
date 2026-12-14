/**
 * Dada una imagen en píxeles, calcula la medida máxima de impresión
 * para una cantidad de puntos por pulgada (dpi), y al revés: qué calidad
 * queda si se imprime a un ancho dado. No toca el DOM ni lee archivos.
 */
export class CalculadoraTamanoImpresion {
  static CM_POR_PULGADA = 2.54;

  constructor({ anchoPx, altoPx }) {
    this.anchoPx = anchoPx;
    this.altoPx = altoPx;
  }

  esValida() {
    return Number.isFinite(this.anchoPx) && Number.isFinite(this.altoPx) && this.anchoPx > 0 && this.altoPx > 0;
  }

  /** Medida máxima en cm a la calidad `dpi`, o null si la imagen no es válida. */
  medidaMaxima(dpi) {
    if (!this.esValida() || !(dpi > 0)) return null;
    const aCm = (px) => (px / dpi) * CalculadoraTamanoImpresion.CM_POR_PULGADA;
    return { dpi, ancho: aCm(this.anchoPx), alto: aCm(this.altoPx) };
  }

  /** Medida (ancho y alto en cm) si se imprime con el ancho pedido, y los dpi que quedan. */
  paraAncho(anchoCm) {
    if (!this.esValida() || !(anchoCm > 0)) return null;
    const dpi = this.anchoPx / (anchoCm / CalculadoraTamanoImpresion.CM_POR_PULGADA);
    return { dpi, ancho: anchoCm, alto: anchoCm * (this.altoPx / this.anchoPx) };
  }

  /** Valoración de una calidad: nivel ('excelente', 'buena', 'regular', 'baja') según los dpi. */
  static valorar(dpi) {
    if (dpi >= 250) return 'excelente';
    if (dpi >= 150) return 'buena';
    if (dpi >= 100) return 'regular';
    return 'baja';
  }
}
