/** Un trabajo del portfolio. No toca la pantalla. */
export class Trabajo {
  static SECTORES = { industria: 'Industria', particulares: 'Particulares' };

  constructor({ id, titulo, sector, categoria = '', queEs = '', comoSeHizo = '', portada = null, fotos = [], esMuestra = false }) {
    this.id = id;
    this.titulo = titulo;
    this.sector = sector;
    this.categoria = categoria;
    this.queEs = queEs;
    this.comoSeHizo = comoSeHizo;
    this.portada = portada;
    this.fotos = fotos;
    this.esMuestra = esMuestra;
  }

  get etiquetaSector() {
    return Trabajo.SECTORES[this.sector] ?? this.sector;
  }
}
