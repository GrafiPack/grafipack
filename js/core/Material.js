/** Un material de impresión. Los datos vienen de data/materiales.json. */
export class Material {
  constructor({ nombre, tipo, anchoRollo, interiorExterior, duracionEstimada }) {
    this.nombre = nombre;
    this.tipo = tipo;
    this.anchoRollo = anchoRollo;
    this.interiorExterior = interiorExterior;
    this.duracionEstimada = duracionEstimada;
  }
}
