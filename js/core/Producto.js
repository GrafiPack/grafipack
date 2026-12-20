/** Un producto del catálogo (data/productos.json). No toca la pantalla. */
export class Producto {
  constructor({ id, nombre, categoria, descripcion = '', icono = '', precio = null, trabajos = [], enlace = null, textoBoton = '', catalogo = null }) {
    this.id = id;
    this.nombre = nombre;
    this.categoria = categoria;
    this.descripcion = descripcion;
    this.icono = icono;
    this.precio = precio; // vacío (null) mientras no se venda online
    this.trabajos = trabajos; // ids de trabajos del portfolio que son de este producto
    this.enlace = enlace; // si tiene página propia (ej. Vendo auto), no se agrega al carrito: se entra a esa página
    this.textoBoton = textoBoton;
    this.catalogo = catalogo; // opcional: { archivo: 'catalogos/esmerilados.pdf', texto: 'Ver catálogo de diseños' }
  }

  get tienePaginaPropia() {
    return Boolean(this.enlace);
  }
}
