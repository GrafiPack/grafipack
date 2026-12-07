import { Producto } from './Producto.js';

/** Lee data/productos.json. No toca la pantalla. */
export class RepositorioProductos {
  constructor(ruta = 'data/productos.json') {
    this.ruta = ruta;
    this.productos = [];
  }

  async cargar() {
    const respuesta = await fetch(this.ruta);
    if (!respuesta.ok) throw new Error(`No se pudo leer ${this.ruta} (${respuesta.status})`);
    this.productos = (await respuesta.json()).map((d) => new Producto(d));
    return this;
  }

  todos() {
    return this.productos;
  }

  buscar(id) {
    return this.productos.find((p) => p.id === id) ?? null;
  }

  /** Categorías sin repetir, en el orden del catálogo. */
  categorias() {
    return [...new Set(this.productos.map((p) => p.categoria))];
  }

  porCategoria(categoria) {
    return categoria ? this.productos.filter((p) => p.categoria === categoria) : this.productos;
  }

  /** Producto al que pertenece un trabajo del portfolio (o null). */
  porTrabajo(idTrabajo) {
    return this.productos.find((p) => p.trabajos.includes(idTrabajo)) ?? null;
  }
}
