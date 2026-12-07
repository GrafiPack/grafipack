import { TarjetaTrabajo } from './TarjetaTrabajo.js';

/** Portfolio: botones de filtro por sector y lista de trabajos. Solo presentación. */
export class PantallaTrabajos {
  constructor({ filtros, lista, aviso, repositorio, repositorioProductos, carrito, sectorInicial = '' }) {
    this.filtros = filtros;
    this.lista = lista;
    this.aviso = aviso;
    this.repositorio = repositorio;
    this.repositorioProductos = repositorioProductos;
    this.carrito = carrito;
    this.sectorActual = sectorInicial;
  }

  async iniciar() {
    await Promise.all([this.repositorio.cargar(), this.repositorioProductos.cargar()]);
    this.aviso.hidden = !this.repositorio.esMuestra;
    this.filtros.addEventListener('click', (e) => {
      const boton = e.target.closest('button[data-sector]');
      if (!boton) return;
      this.sectorActual = boton.dataset.sector;
      this.dibujar();
    });
    this.dibujar();
  }

  dibujar() {
    for (const boton of this.filtros.querySelectorAll('button[data-sector]')) {
      boton.setAttribute('aria-pressed', String(boton.dataset.sector === this.sectorActual));
    }
    const tarjetas = this.repositorio
      .porSector(this.sectorActual)
      .map((t) => new TarjetaTrabajo(t, this.repositorioProductos.porTrabajo(t.id), this.carrito).crear());
    this.lista.replaceChildren(...tarjetas);
  }
}
