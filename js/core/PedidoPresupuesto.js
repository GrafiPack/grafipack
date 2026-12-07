/** Datos de un pedido de presupuesto y su validación. No toca la pantalla. */
export class PedidoPresupuesto {
  constructor({ nombre = '', sector = '', queNecesita = '', medidas = '', cantidad = '', contacto = '' } = {}) {
    this.nombre = nombre.trim();
    this.sector = sector.trim();
    this.queNecesita = queNecesita.trim();
    this.medidas = medidas.trim();
    this.cantidad = cantidad.trim();
    this.contacto = contacto.trim();
  }

  /**
   * Devuelve { valido, errores: { campo: mensaje } }.
   * Si el carrito tiene productos, "qué necesitás" es opcional.
   * Por mail, además, hace falta un contacto.
   */
  validar({ paraMail = false, cantidadDeProductos = 0 } = {}) {
    const errores = {};
    if (!this.nombre) errores.nombre = 'Escribí tu nombre.';
    if (!this.sector) errores.sector = 'Elegí si es para industria o particulares.';
    if (!this.queNecesita && cantidadDeProductos === 0) {
      errores.queNecesita = 'Sumá productos a tu presupuesto o contanos qué necesitás.';
    }
    if (paraMail && !this.contacto) errores.contacto = 'Escribí un mail o teléfono para responderte.';
    return { valido: Object.keys(errores).length === 0, errores };
  }
}
