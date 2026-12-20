import { TarjetaTrabajo } from './TarjetaTrabajo.js';

/**
 * Portfolio: una sola fila de filtros (sector y tipo de trabajo) que se pueden combinar, y la lista de trabajos.
 * Solo presentación. Los tipos salen de data/config.json (trabajos.tipos).
 */
export class PantallaTrabajos {
  constructor({ filtros, lista, vacio, aviso, repositorio, tipos = [], sectorInicial = '' }) {
    this.filtros = filtros;
    this.lista = lista;
    this.vacio = vacio;
    this.aviso = aviso;
    this.repositorio = repositorio;
    this.tipos = tipos;
    this.sectores = [
      { clave: 'industria', texto: 'Industria' },
      { clave: 'particulares', texto: 'Particulares' }
    ];
    this.sectoresElegidos = new Set(this.sectores.some((s) => s.clave === sectorInicial) ? [sectorInicial] : []);
    this.tiposElegidos = new Set(); // posiciones dentro de this.tipos
  }

  async iniciar() {
    await this.repositorio.cargar();
    this.aviso.hidden = !this.repositorio.esMuestra;
    this.#armarBotones();
    this.filtros.addEventListener('click', (e) => {
      const boton = e.target.closest('button[data-filtro]');
      if (!boton) return;
      this.#alternar(boton.dataset.filtro);
      this.dibujar();
    });
    this.dibujar();
  }

  /** "Todos" + sectores + los tipos que tienen al menos un trabajo. */
  #armarBotones() {
    const botones = [this.#boton('Todos', 'todos')];
    for (const s of this.sectores) botones.push(this.#boton(s.texto, `sector:${s.clave}`));
    this.tipos.forEach((tipo, i) => {
      if (this.repositorio.filtrar({ categorias: tipo.categorias }).length > 0) botones.push(this.#boton(tipo.texto, `tipo:${i}`));
    });
    this.filtros.replaceChildren(...botones);
  }

  #boton(texto, filtro) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.dataset.filtro = filtro;
    boton.textContent = texto;
    return boton;
  }

  /** "Todos" limpia todo; los demás se prenden y se apagan. */
  #alternar(filtro) {
    if (filtro === 'todos') {
      this.sectoresElegidos.clear();
      this.tiposElegidos.clear();
      return;
    }
    const [grupo, valor] = filtro.split(':');
    const conjunto = grupo === 'sector' ? this.sectoresElegidos : this.tiposElegidos;
    const clave = grupo === 'sector' ? valor : Number(valor);
    if (conjunto.has(clave)) conjunto.delete(clave);
    else conjunto.add(clave);
  }

  #estaPrendido(filtro) {
    if (filtro === 'todos') return this.sectoresElegidos.size === 0 && this.tiposElegidos.size === 0;
    const [grupo, valor] = filtro.split(':');
    return grupo === 'sector' ? this.sectoresElegidos.has(valor) : this.tiposElegidos.has(Number(valor));
  }

  dibujar() {
    for (const boton of this.filtros.querySelectorAll('button[data-filtro]')) {
      boton.setAttribute('aria-pressed', String(this.#estaPrendido(boton.dataset.filtro)));
    }
    const categorias = [...this.tiposElegidos].flatMap((i) => this.tipos[i]?.categorias ?? []);
    const trabajos = this.repositorio.filtrar({ sectores: [...this.sectoresElegidos], categorias });
    this.vacio.hidden = trabajos.length > 0;
    this.lista.replaceChildren(...trabajos.map((t) => new TarjetaTrabajo(t).crear()));
  }
}
