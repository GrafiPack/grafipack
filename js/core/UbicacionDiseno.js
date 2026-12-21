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
    this.esquinas = null;  // esquinero: en qué esquinas se ve, [sup. izq., sup. der., inf. izq., inf. der.] (true/false); null = no es esquinero
    this.repetir = 0;      // módulo repetido uno al lado del otro: 0 una sola, 1 fila, 2 columna, 3 mosaico que cubre el vidrio
    this.guarda = null;    // ubicación de una guarda: 0 arriba, 1 abajo, 2 izquierda, 3 derecha, 4 arriba y abajo, 5 izquierda y derecha; null = libre
    this.reflejo = false;  // diseño suelto reflejado como en un espejo (izquierda <-> derecha)
    this.origen = 1;       // esquina donde está dibujado el esquinero: 0 sup. izq., 1 sup. der., 2 inf. izq., 3 inf. der.
  }

  /** Escala base: el diseño entero entra en el vidrio con 4 % de margen por lado. */
  static escalaBase(anchoDiseno, altoDiseno, anchoVidrio, altoVidrio) {
    return Math.min((anchoVidrio * 0.92) / anchoDiseno, (altoVidrio * 0.92) / altoDiseno);
  }

  mover(ddx, ddy) {
    this.dx += ddx;
    this.dy += ddy;
  }

  /** Refleja el diseño y lo lleva al lado opuesto del vidrio. */
  reflejar() {
    this.reflejo = !this.reflejo;
    this.dx = -this.dx;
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
