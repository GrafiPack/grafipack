/**
 * Lee el SVG base de un modelo de cartel (el que exporta CorelDRAW) y separa sus partes.
 * No toca la pantalla. El primer dibujo es el marco (con el panel como hueco);
 * todos los demás son las letras del título.
 */
export class PlantillaCartel {
  /**
   * @param {{ancho:number, alto:number, marco:string, titulo:string[]}} partes
   */
  constructor({ ancho, alto, marco, titulo }) {
    this.ancho = ancho;
    this.alto = alto;
    this.marco = marco;
    this.titulo = titulo;
  }

  static desdeTexto(svg) {
    const caja = /viewBox="\s*([\d.\-]+)[\s,]+([\d.\-]+)[\s,]+([\d.\-]+)[\s,]+([\d.\-]+)\s*"/.exec(svg);
    if (!caja) throw new Error('El SVG del cartel no tiene viewBox');
    const rutas = [];
    for (const etiqueta of svg.matchAll(/<(path|polygon)\b[^>]*>/g)) {
      const d = /\sd="([^"]+)"/.exec(etiqueta[0]);
      const puntos = /\spoints="([^"]+)"/.exec(etiqueta[0]);
      if (d) rutas.push(d[1]);
      else if (puntos) rutas.push(PlantillaCartel.#poligonoARuta(puntos[1]));
    }
    if (rutas.length < 2) throw new Error('El SVG del cartel debería tener un marco y un título');
    return new PlantillaCartel({
      ancho: Number(caja[3]),
      alto: Number(caja[4]),
      marco: rutas[0],
      titulo: rutas.slice(1)
    });
  }

  static async cargar(ruta) {
    const respuesta = await fetch(ruta);
    if (!respuesta.ok) throw new Error(`No se pudo leer ${ruta} (${respuesta.status})`);
    return PlantillaCartel.desdeTexto(await respuesta.text());
  }

  static #poligonoARuta(puntos) {
    const pares = puntos.trim().split(/\s+/);
    return `M${pares[0].replace(',', ' ')}${pares.slice(1).map((p) => `L${p.replace(',', ' ')}`).join('')}Z`;
  }
}
