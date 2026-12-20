import { TarjetaTrabajo } from './TarjetaTrabajo.js';

/**
 * Portfolio: filtros por sector y por tipo de trabajo, y lista de trabajos.
 * Solo presentación. Los tipos salen de data/config.json (trabajos.tipos).
 */
export class PantallaTrabajos {
  constructor({ filtros, filtrosTipo, lista, vacio, aviso, repositorio, tipos = [], sectorInicial = '' }) {
    this.filtros = filtros;
    this.filtrosTipo = filtrosTipo;
    this.lista = lista;
    this.vacio = vacio;
    this.aviso = aviso;
    this.repositorio = repositorio;
    this.tipos = tipos;
    this.sectorActual = sectorInicial;
    this.tipoActual = -1; // posición en this.tipos; -1 = todos
  }

  async iniciar() {
    await this.repositorio.cargar();
    this.aviso.hidden = !this.repositorio.esMuestra;
    this.#armarTipos();
    this.filtros.addEventListener('click', (e) => {
      const boton = e.target.closest('button[data-sector]');
      if (!boton) return;
      this.sectorActual = boton.dataset.sector;
      this.dibujar();
    });
    this.filtrosTipo.addEventListener('click', (e) => {
      const boton = e.target.closest('button[data-tipo]');
      if (!boton) return;
      this.tipoActual = Number(boton.dataset.tipo);
      this.dibujar();
    });
    this.dibujar();
  }

  /** Solo muestra los tipos que tienen al menos un trabajo. */
  #armarTipos() {
    const botones = [this.#boton('Todos', -1)];
    this.tipos.forEach((tipo, i) => {
      if (this.repositorio.filtrar({ categorias: tipo.categorias }).length > 0) botones.push(this.#boton(tipo.texto, i));
    });
    this.filtrosTipo.hidden = botones.length <= 2;
    this.filtrosTipo.replaceChildren(...botones);
  }

  #boton(texto, indice) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.dataset.tipo = String(indice);
    boton.textContent = texto;
    return boton;
  }

  dibujar() {
    for (const boton of this.filtros.querySelectorAll('button[data-sector]')) {
      boton.setAttribute('aria-pressed', String(boton.dataset.sector === this.sectorActual));
    }
    for (const boton of this.filtrosTipo.querySelectorAll('button[data-tipo]')) {
      boton.setAttribute('aria-pressed', String(Number(boton.dataset.tipo) === this.tipoActual));
    }
    const categorias = this.tipos[this.tipoActual]?.categorias ?? [];
    const trabajos = this.repositorio.filtrar({ sector: this.sectorActual, categorias });
    this.vacio.hidden = trabajos.length > 0;
    this.lista.replaceChildren(...trabajos.map((t) => new TarjetaTrabajo(t).crear()));
  }
}
