/**
 * Una categoría del catálogo (data/categorias.json) con sus productos. No toca la pantalla.
 * El nombre es el mismo que lleva cada producto en su campo "categoria".
 */
export class Categoria {
  constructor({ id, nombre, frase = '', icono = '' }, productos = []) {
    this.id = id;
    this.nombre = nombre;
    this.frase = frase;
    this.iconoPropio = icono;
    this.productos = productos;
  }

  /** Si no tiene ícono propio usa el del primer producto. */
  get icono() {
    return this.iconoPropio || this.productos[0]?.icono || '';
  }

  /** Una categoría con un solo producto que tiene página propia (Vendo auto) lleva directo a esa página. */
  get destino() {
    const unico = this.productos.length === 1 ? this.productos[0] : null;
    return unico?.tienePaginaPropia ? unico.enlace : `categoria.html?c=${encodeURIComponent(this.id)}`;
  }

  get esAtajo() {
    return this.destino !== `categoria.html?c=${encodeURIComponent(this.id)}`;
  }

  /** Ids de los trabajos del portfolio de todos los productos de la categoría, sin repetir. */
  get idsDeTrabajos() {
    return [...new Set(this.productos.flatMap((p) => p.trabajos))];
  }
}
