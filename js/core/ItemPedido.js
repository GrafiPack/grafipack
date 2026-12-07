/** Una línea del presupuesto: un producto con su cantidad, medidas y notas. No toca la pantalla. */
export class ItemPedido {
  constructor({ id, nombre, cantidad = '', medidas = '', notas = '', precioUnitario = null }) {
    this.id = id;
    this.nombre = nombre;
    this.cantidad = String(cantidad);
    this.medidas = medidas;
    this.notas = notas;
    this.precioUnitario = precioUnitario; // para cuando haya tienda
  }
}
