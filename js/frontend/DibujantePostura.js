const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Dibuja una Postura en un elemento <svg>: el pliego, la zona de márgenes
 * y cada pieza. Solo dibuja lo que la Postura ya trae calculado.
 * Los colores salen de variables CSS (ver css/herramientas.css).
 */
export class DibujantePostura {
  constructor(svg) {
    this.svg = svg;
  }

  dibujar(postura) {
    this.limpiar();
    const { pliego, margenes } = postura;
    if (!(pliego?.ancho > 0) || !(pliego?.alto > 0)) return;

    this.svg.setAttribute('viewBox', `0 0 ${pliego.ancho} ${pliego.alto}`);

    // Pliego completo
    this.agregar('rect', { x: 0, y: 0, width: pliego.ancho, height: pliego.alto, class: 'pliego' });

    // Zona de márgenes: el pliego menos el área útil
    const util = {
      x: margenes.izquierda,
      y: margenes.arriba,
      ancho: Math.max(0, pliego.ancho - margenes.izquierda - margenes.derecha),
      alto: Math.max(0, pliego.alto - margenes.arriba - margenes.abajo),
    };
    const exterior = `M0 0H${pliego.ancho}V${pliego.alto}H0Z`;
    const interior = `M${util.x} ${util.y}h${util.ancho}v${util.alto}h${-util.ancho}Z`;
    this.agregar('path', { d: `${exterior}${interior}`, 'fill-rule': 'evenodd', class: 'margen' });

    // Piezas
    for (const p of postura.piezas) {
      this.agregar('rect', {
        x: p.x,
        y: p.y,
        width: p.ancho,
        height: p.alto,
        class: p.girada ? 'pieza pieza-girada' : 'pieza',
      });
    }
  }

  limpiar() {
    this.svg.replaceChildren();
  }

  agregar(etiqueta, atributos) {
    const el = document.createElementNS(SVG_NS, etiqueta);
    for (const [clave, valor] of Object.entries(atributos)) el.setAttribute(clave, valor);
    this.svg.appendChild(el);
    return el;
  }
}
