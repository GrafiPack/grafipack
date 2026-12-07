/**
 * Un pliego predefinido para un tipo de impresión o material.
 * Trae la medida del pliego y, si hace falta, sus propios márgenes y medianiles;
 * lo que no traiga se toma de los valores generales de config.json.
 */
export class PerfilPliego {
  constructor({ nombre, ancho, alto, margenes, medianiles }) {
    this.nombre = nombre;
    this.pliego = { ancho, alto };
    this.margenes = margenes;       // { arriba, derecha, abajo, izquierda }
    this.medianiles = medianiles;   // { horizontal, vertical }
  }

  /** Arma la lista de perfiles a partir de config.json (calculadoraPliego). */
  static desdeConfiguracion(cfg) {
    return (cfg.pliegos ?? []).map(
      (p) =>
        new PerfilPliego({
          nombre: p.nombre,
          ancho: p.ancho,
          alto: p.alto,
          margenes: p.margenes ?? cfg.margenes,
          medianiles: p.medianiles ?? cfg.medianiles,
        }),
    );
  }

  tieneMedida(ancho, alto) {
    return this.pliego.ancho === ancho && this.pliego.alto === alto;
  }
}
