import { Categoria } from './Categoria.js';

/**
 * Arma las categorías con sus productos. No toca la pantalla.
 * Solo existen las que tienen al menos un producto, en el orden de data/categorias.json.
 * Si un producto trae una categoría que no está en el archivo, se agrega al final solo con su nombre.
 */
export class RepositorioCategorias {
  /** @param repositorioProductos RepositorioProductos (ya cargado o no: se carga si hace falta) */
  constructor(repositorioProductos, ruta = 'data/categorias.json') {
    this.repositorioProductos = repositorioProductos;
    this.ruta = ruta;
    this.categorias = [];
  }

  async cargar() {
    const respuesta = await fetch(this.ruta);
    if (!respuesta.ok) throw new Error(`No se pudo leer ${this.ruta} (${respuesta.status})`);
    const definidas = await respuesta.json();
    if (this.repositorioProductos.productos.length === 0) await this.repositorioProductos.cargar();

    const conocidos = new Set(definidas.map((d) => d.nombre));
    const sueltas = this.repositorioProductos
      .categorias()
      .filter((nombre) => !conocidos.has(nombre))
      .map((nombre) => ({ id: nombre.toLowerCase().replace(/[^a-z0-9]+/g, '-'), nombre }));

    this.categorias = [...definidas, ...sueltas]
      .map((d) => new Categoria(d, this.repositorioProductos.porCategoria(d.nombre)))
      .filter((c) => c.productos.length > 0);
    return this;
  }

  todas() {
    return this.categorias;
  }

  buscar(id) {
    return this.categorias.find((c) => c.id === id) ?? null;
  }
}
