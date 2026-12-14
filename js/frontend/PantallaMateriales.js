function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

/** Muestra los materiales (objetos Material) en tarjetas, por grupo, con filtro interior/exterior. */
export class PantallaMateriales {
  constructor(raiz, repositorio) {
    this.raiz = raiz;
    this.filtros = raiz.querySelector('.filtros');
    this.lista = raiz.querySelector('[data-lista]');
    this.repositorio = repositorio;
    this.materiales = [];
    this.uso = '';
  }

  async iniciar() {
    this.materiales = await this.repositorio.listar();
    this.filtros.replaceChildren(
      ...[['', 'Todos'], ['Interior', 'Para interior'], ['Exterior', 'Para exterior']].map(([uso, rotulo]) => {
        const boton = crear('button', '', rotulo);
        boton.type = 'button';
        boton.dataset.uso = uso;
        boton.addEventListener('click', () => this.#elegir(uso));
        return boton;
      })
    );
    this.#elegir('');
  }

  #elegir(uso) {
    this.uso = uso;
    for (const boton of this.filtros.children) boton.setAttribute('aria-pressed', String(boton.dataset.uso === uso));
    const visibles = this.materiales.filter((m) => m.sirvePara(uso));
    const grupos = [...new Set(visibles.map((m) => m.grupo))];
    this.lista.replaceChildren(
      ...grupos.flatMap((grupo) => {
        const rejilla = crear('div', 'fichas');
        rejilla.append(...visibles.filter((m) => m.grupo === grupo).map((m) => this.#ficha(m)));
        return [crear('h2', '', grupo), rejilla];
      })
    );
  }

  #ficha(material) {
    const ficha = crear('article', 'ficha');
    if (material.foto) {
      const img = crear('img');
      img.src = material.foto;
      img.alt = material.nombre;
      img.loading = 'lazy';
      ficha.append(img);
    }
    const cuerpo = crear('div', 'ficha-cuerpo');
    const etiquetas = crear('p', 'chips');
    etiquetas.append(...material.uso.map((u) => crear('span', 'chip chip--uso', u)));
    etiquetas.append(...material.impresion.map((i) => crear('span', 'chip', i)));
    cuerpo.append(crear('h3', '', material.nombre), crear('p', '', material.descripcion), etiquetas);
    ficha.append(cuerpo);
    return ficha;
  }
}
