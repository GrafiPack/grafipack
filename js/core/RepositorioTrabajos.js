import { Trabajo } from './Trabajo.js';

/**
 * Lee los trabajos. No toca la pantalla.
 * Usa data/trabajos.json (lo genera herramientas/generar-trabajos.bat).
 * Si todavía está vacío, usa data/trabajos-muestra.json y marca los trabajos como "de muestra".
 */
export class RepositorioTrabajos {
  constructor(rutaReal = 'data/trabajos.json', rutaMuestra = 'data/trabajos-muestra.json') {
    this.rutaReal = rutaReal;
    this.rutaMuestra = rutaMuestra;
    this.trabajos = [];
    this.esMuestra = false;
  }

  async cargar() {
    const reales = await this.#leer(this.rutaReal);
    if (reales.length > 0) {
      this.trabajos = reales.map((d) => new Trabajo(d));
      this.esMuestra = false;
    } else {
      const muestra = await this.#leer(this.rutaMuestra);
      this.trabajos = muestra.map((d) => new Trabajo({ ...d, esMuestra: true }));
      this.esMuestra = true;
    }
    return this;
  }

  todos() {
    return this.trabajos;
  }

  /** Sector vacío o desconocido = todos. */
  porSector(sector) {
    return Trabajo.SECTORES[sector] ? this.trabajos.filter((t) => t.sector === sector) : this.trabajos;
  }

  /**
   * Filtra por sectores y/o por categorías. Lista vacía = sin filtro en ese grupo.
   * Dentro de un grupo se suman (industria o particulares); entre grupos se combinan (sector y categoría).
   */
  filtrar({ sectores = [], categorias = [] } = {}) {
    const buscadas = categorias.map((c) => c.toLowerCase());
    return this.trabajos.filter(
      (t) =>
        (sectores.length === 0 || sectores.includes(t.sector)) &&
        (buscadas.length === 0 || buscadas.includes(t.categoria.toLowerCase()))
    );
  }

  /** Trabajos de una o varias categorías (sin distinguir mayúsculas). Sirve para armar secciones destacadas. */
  porCategorias(categorias) {
    const buscadas = categorias.map((c) => c.toLowerCase());
    const lugar = (t) => buscadas.indexOf(t.categoria.toLowerCase());
    // Salen en el orden en que se pidieron las categorías.
    return this.trabajos.filter((t) => lugar(t) >= 0).sort((a, b) => lugar(a) - lugar(b));
  }

  /** Los trabajos con esos ids, en el orden pedido (los que no existen se ignoran). */
  porIds(ids) {
    return ids.map((id) => this.trabajos.find((t) => t.id === id)).filter(Boolean);
  }

  /** Alterna industria y particulares, para que el inicio muestre los dos sectores. */
  destacados(cantidad = 4) {
    const industria = this.porSector('industria');
    const particulares = this.porSector('particulares');
    const mezcla = [];
    for (let i = 0; mezcla.length < this.trabajos.length && i < this.trabajos.length; i++) {
      if (industria[i]) mezcla.push(industria[i]);
      if (particulares[i]) mezcla.push(particulares[i]);
    }
    return mezcla.slice(0, cantidad);
  }

  async #leer(ruta) {
    const respuesta = await fetch(ruta);
    if (!respuesta.ok) throw new Error(`No se pudo leer ${ruta} (${respuesta.status})`);
    const datos = await respuesta.json();
    return Array.isArray(datos) ? datos : [];
  }
}
