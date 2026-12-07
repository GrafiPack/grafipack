import { TarjetaProducto } from './TarjetaProducto.js';

/** Catálogo: tira de categorías (filtro) y cuadrícula de productos. Solo presentación. */
export class PantallaProductos {
  constructor({ filtros, lista, repositorio, carrito, categoriaInicial = '' }) {
    this.filtros = filtros;
    this.lista = lista;
    this.repositorio = repositorio;
    this.carrito = carrito;
    this.categoriaActual = categoriaInicial;
  }

  async iniciar() {
    await this.repositorio.cargar();
    const categorias = ['', ...this.repositorio.categorias()];
    this.filtros.replaceChildren(
      ...categorias.map((c) => {
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.dataset.categoria = c;
        boton.textContent = c || 'Todos';
        return boton;
      })
    );
    this.filtros.addEventListener('click', (e) => {
      const boton = e.target.closest('button[data-categoria]');
      if (!boton) return;
      this.categoriaActual = boton.dataset.categoria;
      this.dibujar();
    });
    this.dibujar();
  }

  dibujar() {
    for (const boton of this.filtros.querySelectorAll('button')) {
      boton.setAttribute('aria-pressed', String(boton.dataset.categoria === this.categoriaActual));
    }
    this.lista.replaceChildren(
      ...this.repositorio.porCategoria(this.categoriaActual).map((p) => new TarjetaProducto(p, this.carrito).crear())
    );
  }
}
