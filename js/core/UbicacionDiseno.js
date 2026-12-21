/**
 * Dónde y de qué tamaño se pone un diseño sobre el vidrio de la foto. No toca la pantalla.
 * Las medidas están en píxeles de la zona de vidrio.
 */
export class UbicacionDiseno {
  constructor() {
    this.reiniciar();
  }

  reiniciar() {
    this.dx = 0;
    this.dy = 0;
    this.escala = 1; // 1 = el diseño entra justo en el vidrio (con un pequeño margen)
  }

  /** Escala base: el diseño entero entra en el vidrio con 4 % de margen por lado. */
  static escalaBase(anchoDiseno, altoDiseno, anchoVidrio, altoVidrio) {
    return Math.min((anchoVidrio * 0.92) / anchoDiseno, (altoVidrio * 0.92) / altoDiseno);
  }

  mover(ddx, ddy) {
    this.dx += ddx;
    this.dy += ddy;
  }

  centrar() {
    this.dx = 0;
    this.dy = 0;
  }

  /** Escala (relativa a la base) con la que el diseño mide su alto real dentro de un vidrio de altoVidrioCm. */
  escalaParaTamanoReal({ altoDisenoCm, altoVidrioCm, altoVidrioPx, altoDisenoPx, escalaBase }) {
    if (!altoDisenoCm || !altoVidrioCm) return this.escala;
    const pixeles = (altoDisenoCm / altoVidrioCm) * altoVidrioPx;
    this.escala = Math.max(0.05, Math.min(3, pixeles / (altoDisenoPx * escalaBase)));
    return this.escala;
  }
}
