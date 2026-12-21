import { DisenoEsmerilado } from './DisenoEsmerilado.js';

/** Lee data/disenos-esmerilados.json (lo genera Grafipack desde su catálogo de trabajo). No toca la pantalla. */
export class RepositorioDisenos {
  constructor(ruta = 'data/disenos-esmerilados.json') {
    this.ruta = ruta;
    this.datos = null;
  }

  async #cargar() {
    if (!this.datos) {
      // Siempre se piden los datos al día (con un número distinto cada vez): así se ven al instante los diseños recién publicados.
      const respuesta = await fetch(`${this.ruta}?v=${Date.now()}`, { cache: 'no-store' });
      if (!respuesta.ok) throw new Error(`No se pudo leer ${this.ruta} (${respuesta.status})`);
      this.datos = await respuesta.json();
    }
    return this.datos;
  }

  async disenos() {
    return (await this.#cargar()).disenos.map((d) => new DisenoEsmerilado(d));
  }

  /** Fecha en que se generó el catálogo publicado (texto corto) o ''. */
  async version() {
    const generado = (await this.#cargar()).generado;
    return generado ? new Date(generado).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) : '';
  }

  async categorias() {
    return (await this.#cargar()).categorias;
  }

  /** Fotos de puertas y ventanas para simular, con la zona de vidrio (en px de la foto). */
  async fondos() {
    return (await this.#cargar()).fondos;
  }
}
