/**
 * Resultado de calcular cómo entran las piezas en un pliego.
 * Es solo un contenedor de datos: no calcula ni dibuja.
 * Todas las medidas están en la misma unidad (la de config.json, cm).
 *
 * Origen de coordenadas: esquina superior izquierda del pliego.
 */
export class Postura {
  constructor({
    entra,
    motivo = '',
    pliego,
    margenes,
    medianiles,
    pieza,
    filas = 0,
    columnas = 0,
    total = 0,
    girada = false,
    aprovechamiento = 0,
    sobrante = { area: 0, ancho: 0, alto: 0 },
    piezas = [],
  }) {
    this.entra = entra;                 // true si entra al menos una pieza
    this.motivo = motivo;               // explicación cuando no entra
    this.pliego = pliego;               // { ancho, alto }
    this.margenes = margenes;           // { arriba, derecha, abajo, izquierda }
    this.medianiles = medianiles;       // { horizontal, vertical }
    this.pieza = pieza;                 // { ancho, alto } medida de corte original
    this.filas = filas;
    this.columnas = columnas;
    this.total = total;                 // piezas por pliego
    this.girada = girada;               // true si la mejor postura usa la pieza girada
    this.aprovechamiento = aprovechamiento; // % del área total del pliego cubierto por piezas
    this.sobrante = sobrante;           // { area: pliego - piezas, ancho, alto: franjas libres dentro del área útil }
    this.piezas = piezas;               // [{ x, y, ancho, alto, girada }]
    Object.freeze(this);
  }

  static noEntra(motivo, datos = {}) {
    return new Postura({ ...datos, entra: false, motivo });
  }
}
