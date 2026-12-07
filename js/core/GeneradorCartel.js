const XMLNS = 'xmlns="http://www.w3.org/2000/svg"';

/**
 * Arma el dibujo de un cartel "Vendo auto": la vista previa de la web y el SVG de corte.
 * Todo sale en UN solo color (vinilo único). Cómo se pasa del diseño a un solo color:
 *  - el marco queda lleno;
 *  - las letras del título quedan huecas (se ve el vidrio);
 *  - el panel queda hueco;
 *  - el texto del cliente (línea, código y teléfono) queda lleno, sobre el hueco del panel.
 * Esto funciona con la regla "par-impar" (evenodd): cada dibujo que cae dentro de otro lo agujerea.
 * No toca la pantalla.
 */
export class GeneradorCartel {
  /**
   * @param {import('./PlantillaCartel.js').PlantillaCartel} plantilla
   * @param {object} modelo datos del modelo (data/vendo-auto.json): linea, telefono, codigo (o null)
   * @param {import('./TextoEnCurvas.js').TextoEnCurvas} textoEnCurvas
   */
  constructor(plantilla, modelo, textoEnCurvas) {
    this.plantilla = plantilla;
    this.modelo = modelo;
    this.textoEnCurvas = textoEnCurvas;
  }

  /** Toda la silueta de corte como una sola ruta. @param {{linea?:string, codigo?:string, telefono?:string}} datos */
  ruta(datos) {
    const { linea, telefono, codigo } = this.modelo;
    const partes = [this.plantilla.marco, ...this.plantilla.titulo];
    partes.push(this.textoEnCurvas.armar(datos.linea, linea).ruta);
    partes.push(this.textoEnCurvas.armar(datos.telefono, telefono).ruta);
    if (codigo) partes.push(this.textoEnCurvas.armar(datos.codigo, codigo, 'vertical').ruta);
    return partes.filter(Boolean).join('');
  }

  /**
   * SVG para mostrar en la web: el vinilo sobre un fondo oscuro (como si fuera el vidrio).
   * @param {object} datos
   * @param {{color?:string, fondo?:string}} opciones
   */
  vistaPrevia(datos, { color = '#ffffff', fondo = '#2b323a', escena = null } = {}) {
    if (escena) return this.#sobreFoto(datos, color, escena);
    const { ancho, alto } = this.plantilla;
    const margen = Math.round(ancho * 0.04);
    return (
      `<svg ${XMLNS} viewBox="${-margen} ${-margen} ${ancho + margen * 2} ${alto + margen * 2}" role="img" ` +
      `aria-label="Vista previa del cartel">` +
      `<rect x="${-margen}" y="${-margen}" width="${ancho + margen * 2}" height="${alto + margen * 2}" fill="${fondo}"/>` +
      `<path fill="${color}" fill-rule="evenodd" d="${this.ruta(datos)}"/></svg>`
    );
  }

  /**
   * El calco pegado sobre una foto de luneta.
   * @param {{imagen:string, ancho:number, alto:number, centroX:number, centroY:number, anchoCalco:number, inclinacion?:number}} escena
   *   Medidas en píxeles de la foto. inclinacion = grados que se inclina el calco por la perspectiva.
   */
  #sobreFoto(datos, color, escena) {
    const { ancho, alto } = this.plantilla;
    const escala = escena.anchoCalco / ancho;
    const inclinacion = escena.inclinacion ?? 0;
    return (
      `<svg ${XMLNS} viewBox="0 0 ${escena.ancho} ${escena.alto}" role="img" aria-label="Vista previa del cartel pegado en la luneta de un auto">` +
      `<image href="${escena.imagen}" width="${escena.ancho}" height="${escena.alto}"/>` +
      `<g transform="translate(${escena.centroX} ${escena.centroY}) skewY(${inclinacion}) scale(${escala.toFixed(5)}) translate(${-ancho / 2} ${-alto / 2})">` +
      `<path fill="${color}" fill-rule="evenodd" d="${this.ruta(datos)}"/></g>` +
      `</svg>`
    );
  }

  /**
   * SVG para cortar en el plotter: medidas reales en milímetros, un solo color, sin contorno.
   * @param {object} datos
   * @param {{anchoMm:number, altoMm:number}} medida
   */
  svgCorte(datos, medida) {
    const { ancho, alto } = this.plantilla;
    const sx = medida.anchoMm / ancho;
    const sy = medida.altoMm / alto;
    return (
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<svg ${XMLNS} width="${medida.anchoMm}mm" height="${medida.altoMm}mm" viewBox="0 0 ${medida.anchoMm} ${medida.altoMm}">\n` +
      `<g transform="scale(${sx.toFixed(6)} ${sy.toFixed(6)})">\n` +
      `<path fill="#000000" stroke="none" fill-rule="evenodd" d="${this.ruta(datos)}"/>\n` +
      `</g>\n</svg>\n`
    );
  }
}
