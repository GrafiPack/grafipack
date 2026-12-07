import { Material } from './Material.js';

/** Lee data/materiales.json y devuelve objetos Material. */
export class RepositorioMateriales {
  constructor(ruta = 'data/materiales.json') {
    this.ruta = ruta;
  }

  async listar() {
    const respuesta = await fetch(this.ruta);
    if (!respuesta.ok) throw new Error(`No se pudo leer ${this.ruta} (${respuesta.status})`);
    const datos = await respuesta.json();
    return datos.map((d) => new Material(d));
  }
}
