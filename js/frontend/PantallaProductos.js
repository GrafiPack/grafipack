import { TarjetaCategoria } from './TarjetaCategoria.js';

/** Productos: tarjetas de categoría. Cada una lleva a su página. Solo presentación. */
export class PantallaProductos {
  constructor({ lista, repositorio }) {
    this.lista = lista;
    this.repositorio = repositorio; // RepositorioCategorias
  }

  async iniciar() {
    await this.repositorio.cargar();
    this.lista.replaceChildren(...this.repositorio.todas().map((c) => new TarjetaCategoria(c).crear()));
  }
}
