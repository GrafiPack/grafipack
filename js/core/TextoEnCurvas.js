const redondear = (n) => Math.round(n * 10) / 10;

/**
 * Convierte un texto en curvas (una ruta SVG) que entra justo en una caja.
 * - La altura de las mayúsculas llena el alto de la caja.
 * - Si el texto es muy ancho, se lo "condensa" (se angosta) hasta una proporción mínima;
 *   si aun así no entra, se achica todo.
 * - Si el texto es corto, no se estira: queda centrado.
 * No toca la pantalla.
 */
export class TextoEnCurvas {
  /**
   * @param {import('./FuenteTTF.js').FuenteTTF} fuente
   * @param {{condensacionMinima?: number}} opciones 0.5 = las letras pueden quedar a la mitad de su ancho
   */
  constructor(fuente, opciones = {}) {
    this.fuente = fuente;
    this.condensacionMinima = opciones.condensacionMinima ?? 0.5;
  }

  /** Deja solo mayúsculas, números y signos simples; sin acentos (se conserva la Ñ). */
  static limpiar(texto) {
    return String(texto ?? '')
      .toUpperCase()
      .replace(/Ñ/g, '\u0001')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/\u0001/g, 'Ñ')
      .replace(/[^A-ZÑ0-9 .,\-/&+()%]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * @param {string} texto
   * @param {{x:number,y:number,ancho:number,alto:number}} caja en unidades del dibujo
   * @param {'horizontal'|'vertical'} orientacion vertical = se lee de abajo hacia arriba
   * @returns {{ruta:string, ancho:number, alto:number}}
   */
  armar(texto, caja, orientacion = 'horizontal') {
    const limpio = TextoEnCurvas.limpiar(texto);
    const { contornos, xMin, xMax } = this.#disponer(limpio);
    if (contornos.length === 0) return { ruta: '', ancho: 0, alto: 0 };

    const vertical = orientacion === 'vertical';
    const virtual = vertical ? { ancho: caja.alto, alto: caja.ancho } : { ancho: caja.ancho, alto: caja.alto };
    const cap = this.fuente.alturaMayuscula;
    const tinta = xMax - xMin;

    let sy = virtual.alto / cap;
    let sx = sy;
    if (tinta * sx > virtual.ancho) {
      sx = virtual.ancho / tinta;
      if (sx < sy * this.condensacionMinima) sy = sx / this.condensacionMinima;
    }
    const ancho = tinta * sx;
    const alto = cap * sy;
    const u0 = (virtual.ancho - ancho) / 2 - xMin * sx;
    const v0 = (virtual.alto - alto) / 2;

    const mapa = vertical
      ? (fx, fy) => [caja.x + v0 + (cap - fy) * sy, caja.y + caja.alto - (u0 + fx * sx)]
      : (fx, fy) => [caja.x + u0 + fx * sx, caja.y + v0 + (cap - fy) * sy];

    const ruta = contornos.map((c) => TextoEnCurvas.#contornoARuta(c, mapa)).join('');
    return vertical ? { ruta, ancho: alto, alto: ancho } : { ruta, ancho, alto };
  }

  #disponer(texto) {
    const contornos = [];
    let pluma = 0;
    let xMin = Infinity;
    let xMax = -Infinity;
    for (const caracter of texto) {
      const glifo = this.fuente.glifo(this.fuente.tiene(caracter) ? caracter : ' ');
      for (const contorno of glifo.contornos) {
        const movido = contorno.map((p) => ({ x: p.x + pluma, y: p.y, en: p.en }));
        for (const p of movido) {
          xMin = Math.min(xMin, p.x);
          xMax = Math.max(xMax, p.x);
        }
        contornos.push(movido);
      }
      pluma += glifo.avance;
    }
    return { contornos, xMin, xMax };
  }

  static #contornoARuta(puntos, mapa) {
    if (puntos.length < 2) return '';
    const todos = puntos.map((p) => {
      const [x, y] = mapa(p.x, p.y);
      return { x, y, en: p.en };
    });
    const primero = todos.findIndex((p) => p.en);
    let arranque;
    let resto;
    if (primero >= 0) {
      const girados = todos.slice(primero).concat(todos.slice(0, primero));
      arranque = girados[0];
      resto = girados.slice(1);
    } else {
      const ultimo = todos[todos.length - 1];
      arranque = { x: (todos[0].x + ultimo.x) / 2, y: (todos[0].y + ultimo.y) / 2 };
      resto = todos;
    }
    const f = (p) => `${redondear(p.x)} ${redondear(p.y)}`;
    let d = `M${f(arranque)}`;
    let control = null;
    for (const p of resto) {
      if (p.en) {
        d += control ? `Q${f(control)} ${f(p)}` : `L${f(p)}`;
        control = null;
      } else {
        if (control) d += `Q${f(control)} ${f({ x: (control.x + p.x) / 2, y: (control.y + p.y) / 2 })}`;
        control = p;
      }
    }
    if (control) d += `Q${f(control)} ${f(arranque)}`;
    return `${d}Z`;
  }
}
