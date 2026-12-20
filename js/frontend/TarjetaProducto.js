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
    tarjeta.append(this.#boton());
    return tarjeta;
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
