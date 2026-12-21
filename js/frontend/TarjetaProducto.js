import { BotonAgregar } from './BotonAgregar.js';

/** Tarjeta de un producto: dibujo, nombre, descripción y botón. Solo presentación. */
export class TarjetaProducto {
  constructor(producto, carrito) {
    this.producto = producto;
    this.carrito = carrito;
  }

  crear() {
    const p = this.producto;
    const tarjeta = document.createElement('article');
    tarjeta.className = 'tarjeta-producto';

    const dibujo = document.createElement('img');
    dibujo.src = p.icono;
    dibujo.alt = '';
    dibujo.loading = 'lazy';

    const nombre = document.createElement('h3');
    nombre.textContent = p.nombre;

    tarjeta.append(dibujo, nombre);
    // Si la descripción todavía dice [COMPLETAR], no se muestra en el sitio.
    if (p.descripcion && !p.descripcion.includes('[COMPLETAR')) {
      const descripcion = document.createElement('p');
      descripcion.textContent = p.descripcion;
      tarjeta.append(descripcion);
    }
    // Con catalogo.solo el catálogo es el único botón (el pedido se arma ahí, eligiendo el diseño).
    const solo = Boolean(p.catalogo?.archivo && p.catalogo.solo);
    if (p.catalogo?.archivo) tarjeta.append(this.#botonCatalogo(solo));
    if (!solo) tarjeta.append(this.#boton());
    return tarjeta;
  }

  /** Si el producto tiene catálogo de diseños (PDF), un botón lo abre en otra pestaña. Si es el único botón, se ve como botón principal. */
  #botonCatalogo(principal) {
    const enlace = document.createElement('a');
    enlace.className = principal ? 'boton' : 'boton boton--borde';
    enlace.href = this.producto.catalogo.archivo;
    enlace.target = '_blank';
    enlace.rel = 'noopener';
    enlace.textContent = this.producto.catalogo.texto || 'Ver catálogo de diseños';
    return enlace;
  }

  /** Productos con página propia (Vendo auto) llevan a esa página; el resto se suma al carrito. */
  #boton() {
    const p = this.producto;
    if (p.tienePaginaPropia) {
      const enlace = document.createElement('a');
      enlace.className = 'boton';
      enlace.href = p.enlace;
      enlace.textContent = p.textoBoton || 'Ver más';
      return enlace;
    }
    return new BotonAgregar(p, this.carrito).crear();
  }
}
