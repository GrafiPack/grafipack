function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

const POR_TANDA = 48;

/** Catálogo de diseños de esmerilado: búsqueda, filtro por categoría y rejilla. Solo presentación. */
export class PantallaCatalogoEsmerilados {
  /** @param {{raiz:HTMLElement, repositorio:object, ventana:object}} partes */
  constructor({ raiz, repositorio, ventana }) {
    this.buscador = raiz.querySelector('[data-buscador]');
    this.filtros = raiz.querySelector('[data-filtros]');
    this.rejilla = raiz.querySelector('[data-rejilla]');
    this.contador = raiz.querySelector('[data-contador]');
    this.versionEl = raiz.querySelector('[data-version]');
    this.masBoton = raiz.querySelector('[data-mas]');
    this.vacio = raiz.querySelector('[data-vacio]');
    this.repositorio = repositorio;
    this.ventana = ventana;
    this.categoria = '';
    this.texto = '';
    this.visibles = [];
    this.mostrados = 0;
  }

  async iniciar() {
    this.disenos = await this.repositorio.disenos();
    const version = await this.repositorio.version();
    if (this.versionEl && version) this.versionEl.textContent = `Catálogo actualizado el ${version}`;
    const categorias = await this.repositorio.categorias();
    this.filtros.replaceChildren(
      this.#chip('', `Todos (${this.disenos.length})`),
      ...categorias.map((c) => this.#chip(c, `${c} (${this.disenos.filter((d) => this.#pertenece(d, c)).length})`))
    );
    this.buscador.addEventListener('input', () => { this.texto = this.buscador.value; this.#aplicar(); });
    this.masBoton.addEventListener('click', () => this.#mostrarMas());
    this.#aplicar();
    this.#abrirDesdeEnlace();
  }

  /** Un diseño entra en su categoría; esquineros y guardas también entran en "Esquineros y guardas". */
  #pertenece(diseno, categoria) {
    if (diseno.categorias.includes(categoria)) return true;
    return categoria === 'Esquineros y guardas' && (diseno.esquinero || diseno.guarda);
  }

  #chip(categoria, texto) {
    const boton = crear('button', '', texto);
    boton.type = 'button';
    boton.dataset.categoria = categoria;
    boton.addEventListener('click', () => { this.categoria = categoria; this.#aplicar(); });
    return boton;
  }

  #aplicar() {
    for (const b of this.filtros.children) b.setAttribute('aria-pressed', String(b.dataset.categoria === this.categoria));
    this.visibles = this.disenos.filter((d) => (!this.categoria || this.#pertenece(d, this.categoria)) && d.coincide(this.texto));
    this.rejilla.replaceChildren();
    this.mostrados = 0;
    this.vacio.hidden = this.visibles.length > 0;
    this.#mostrarMas();
  }

  #mostrarMas() {
    const tanda = this.visibles.slice(this.mostrados, this.mostrados + POR_TANDA);
    this.rejilla.append(...tanda.map((d) => this.#tarjeta(d)));
    this.mostrados += tanda.length;
    this.masBoton.hidden = this.mostrados >= this.visibles.length;
    this.contador.textContent = `${this.visibles.length} ${this.visibles.length === 1 ? 'diseño' : 'diseños'}`;
  }

  #tarjeta(diseno) {
    const boton = crear('button', 'tarjeta-diseno');
    boton.type = 'button';
    boton.setAttribute('aria-label', `Ver el diseño ${diseno.id} y probarlo sobre un vidrio`);
    const imagen = crear('img');
    imagen.src = diseno.imagen;
    imagen.alt = '';
    imagen.loading = 'lazy';
    imagen.width = diseno.ancho;
    imagen.height = diseno.alto;
    const codigo = crear('span', 'tarjeta-diseno-codigo', diseno.id);
    boton.append(imagen, codigo);
    boton.addEventListener('click', () => {
      history.replaceState(null, '', `#${diseno.id}`);
      this.ventana.abrir(diseno);
    });
    return boton;
  }

  /** Permite compartir el enlace de un diseño: catalogo-esmerilados.html#ESM-123 */
  #abrirDesdeEnlace() {
    const codigo = decodeURIComponent(location.hash.slice(1));
    const diseno = this.disenos.find((d) => d.id === codigo);
    if (diseno) this.ventana.abrir(diseno);
  }
}
