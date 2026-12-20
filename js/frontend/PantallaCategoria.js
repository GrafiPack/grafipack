import { TarjetaProducto } from './TarjetaProducto.js';
import { TarjetaTrabajo } from './TarjetaTrabajo.js';

/**
 * Página de una categoría: su descripción, sus productos y los trabajos realizados.
 * Solo presentación.
 */
export class PantallaCategoria {
  constructor({ titulo, frase, productos, seccionTrabajos, trabajos, noExiste, contenido, repositorio, repositorioTrabajos, carrito, idCategoria }) {
    this.titulo = titulo;
    this.frase = frase;
    this.productos = productos;
    this.seccionTrabajos = seccionTrabajos;
    this.trabajos = trabajos;
    this.noExiste = noExiste;
    this.contenido = contenido;
    this.repositorio = repositorio; // RepositorioCategorias
    this.repositorioTrabajos = repositorioTrabajos;
    this.carrito = carrito;
    this.idCategoria = idCategoria;
  }

  async iniciar() {
    await Promise.all([this.repositorio.cargar(), this.repositorioTrabajos.cargar()]);
    const categoria = this.repositorio.buscar(this.idCategoria);
    if (!categoria) {
      this.contenido.hidden = true;
      this.noExiste.hidden = false;
      return;
    }
    document.title = `${categoria.nombre} – Grafipack`;
    this.titulo.textContent = categoria.nombre;
    this.frase.textContent = categoria.frase;
    this.productos.replaceChildren(...categoria.productos.map((p) => new TarjetaProducto(p, this.carrito).crear()));

    const trabajos = this.repositorioTrabajos.esMuestra ? [] : this.repositorioTrabajos.porIds(categoria.idsDeTrabajos);
    this.seccionTrabajos.hidden = trabajos.length === 0;
    this.trabajos.replaceChildren(...trabajos.map((t) => new TarjetaTrabajo(t).crear()));
  }
}
