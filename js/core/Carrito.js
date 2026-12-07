import { ItemPedido } from './ItemPedido.js';

/**
 * Carrito de presupuesto: la lista de lo que la persona quiere pedir.
 * No toca la pantalla: avisa los cambios a quien se suscriba con alCambiar().
 */
export class Carrito {
  constructor(almacen) {
    this.almacen = almacen;
    this.oyentes = [];
    this.recargar();
  }

  /** Vuelve a leer lo guardado (por ejemplo, si cambió desde otra pestaña). */
  recargar() {
    this.items = this.almacen.leer().map((d) => new ItemPedido(d));
    this.#avisar();
  }

  alCambiar(funcion) {
    this.oyentes.push(funcion);
  }

  get cantidadDeProductos() {
    return this.items.length;
  }

  contiene(id) {
    return this.items.some((i) => i.id === id);
  }

  agregar(producto) {
    if (!this.contiene(producto.id)) {
      this.items.push(new ItemPedido({ id: producto.id, nombre: producto.nombre, precioUnitario: producto.precio }));
      this.#cambio();
    }
  }

  quitar(id) {
    this.items = this.items.filter((i) => i.id !== id);
    this.#cambio();
  }

  /** Cambia cantidad, medidas o notas de una línea. */
  actualizar(id, cambios) {
    const item = this.items.find((i) => i.id === id);
    if (!item) return;
    for (const campo of ['cantidad', 'medidas', 'notas']) {
      if (campo in cambios) item[campo] = String(cambios[campo]);
    }
    this.#cambio();
  }

  vaciar() {
    this.items = [];
    this.#cambio();
  }

  #cambio() {
    this.almacen.guardar(this.items);
    this.#avisar();
  }

  #avisar() {
    for (const funcion of this.oyentes) funcion(this);
  }
}
