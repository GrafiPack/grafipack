/** Un material o soporte. Los datos vienen de data/materiales.json. */
export class Material {
  constructor({ grupo, nombre, foto = '', uso = [], impresion = [], descripcion = '' }) {
    this.grupo = grupo;
    this.nombre = nombre;
    this.foto = foto;
    this.uso = uso;
    this.impresion = impresion;
    this.descripcion = descripcion;
  }

  /** ¿Sirve para ese uso ("Interior" o "Exterior")? Sin uso pedido, sirven todos. */
  sirvePara(uso) {
    return !uso || this.uso.includes(uso);
  }
}
