/**
 * Averigua cuántos píxeles mide una imagen leyendo solo su encabezado,
 * sin decodificarla. Así una imagen enorme (cientos de megapíxeles) responde
 * al instante en vez de colgar la página. No toca el DOM.
 *
 * Formatos: JPG, PNG, GIF, WebP y BMP. Si el formato no se reconoce devuelve null
 * (y quien lo use puede abrir la imagen de la forma normal).
 * En los JPG se respeta la orientación EXIF, como hace el navegador al mostrarlos.
 */
export class LectorMedidaImagen {
  /** @param {Blob} archivo  @returns {Promise<{ancho:number, alto:number}|null>} */
  static async leer(archivo) {
    try {
      const inicio = await LectorMedidaImagen.bytes(archivo, 0, 32);
      if (LectorMedidaImagen.es(inicio, 0, [0xff, 0xd8])) return await LectorMedidaImagen.jpg(archivo);
      if (LectorMedidaImagen.es(inicio, 0, [0x89, 0x50, 0x4e, 0x47])) return LectorMedidaImagen.png(inicio);
      if (LectorMedidaImagen.es(inicio, 0, [0x47, 0x49, 0x46, 0x38])) return LectorMedidaImagen.gif(inicio);
      if (LectorMedidaImagen.es(inicio, 0, [0x42, 0x4d])) return LectorMedidaImagen.bmp(inicio);
      if (LectorMedidaImagen.es(inicio, 0, [0x52, 0x49, 0x46, 0x46]) && LectorMedidaImagen.es(inicio, 8, [0x57, 0x45, 0x42, 0x50])) {
        return LectorMedidaImagen.webp(inicio);
      }
    } catch {
      // cae al null de abajo
    }
    return null;
  }

  /** true si el archivo es vectorial (AI, EPS, SVG o PDF): no tiene píxeles propios para medir. */
  static esVectorial(archivo) {
    const extension = (archivo.name ?? '').toLowerCase().split('.').pop();
    const tipos = ['application/pdf', 'application/postscript', 'application/illustrator', 'image/svg+xml'];
    return ['ai', 'eps', 'svg', 'svgz', 'pdf'].includes(extension) || tipos.includes(archivo.type);
  }

  static async bytes(archivo, desde, largo) {
    return new Uint8Array(await archivo.slice(desde, desde + largo).arrayBuffer());
  }

  static es(b, desde, firma) {
    return firma.every((v, i) => b[desde + i] === v);
  }

  static valida(ancho, alto) {
    return ancho > 0 && alto > 0 ? { ancho, alto } : null;
  }

  static png(b) {
    const v = new DataView(b.buffer);
    return LectorMedidaImagen.valida(v.getUint32(16), v.getUint32(20));
  }

  static gif(b) {
    const v = new DataView(b.buffer);
    return LectorMedidaImagen.valida(v.getUint16(6, true), v.getUint16(8, true));
  }

  static bmp(b) {
    const v = new DataView(b.buffer);
    return LectorMedidaImagen.valida(Math.abs(v.getInt32(18, true)), Math.abs(v.getInt32(22, true)));
  }

  static webp(b) {
    const tipo = String.fromCharCode(b[12], b[13], b[14], b[15]);
    if (tipo === 'VP8 ') return LectorMedidaImagen.valida((b[26] | (b[27] << 8)) & 0x3fff, (b[28] | (b[29] << 8)) & 0x3fff);
    if (tipo === 'VP8L') {
      const ancho = 1 + (b[21] | ((b[22] & 0x3f) << 8));
      const alto = 1 + ((b[22] >> 6) | (b[23] << 2) | ((b[24] & 0x0f) << 10));
      return LectorMedidaImagen.valida(ancho, alto);
    }
    if (tipo === 'VP8X') {
      const ancho = 1 + (b[24] | (b[25] << 8) | (b[26] << 16));
      const alto = 1 + (b[27] | (b[28] << 8) | (b[29] << 16));
      return LectorMedidaImagen.valida(ancho, alto);
    }
    return null;
  }

  /** Recorre los bloques del JPG hasta el que trae la medida (SOF). */
  static async jpg(archivo) {
    let pos = 2;
    let orientacion = 1;
    for (let vueltas = 0; vueltas < 200; vueltas++) {
      const cab = await LectorMedidaImagen.bytes(archivo, pos, 4);
      if (cab.length < 4 || cab[0] !== 0xff) return null;
      const marcador = cab[1];
      if (marcador === 0xff) { pos += 1; continue; } // relleno
      if (marcador === 0xd8 || (marcador >= 0xd0 && marcador <= 0xd7) || marcador === 0x01) { pos += 2; continue; }
      const largo = (cab[2] << 8) | cab[3];
      const esSOF = marcador >= 0xc0 && marcador <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marcador);
      if (esSOF) {
        const d = await LectorMedidaImagen.bytes(archivo, pos + 4, 5);
        const alto = (d[1] << 8) | d[2];
        const ancho = (d[3] << 8) | d[4];
        return orientacion >= 5 ? LectorMedidaImagen.valida(alto, ancho) : LectorMedidaImagen.valida(ancho, alto);
      }
      if (marcador === 0xe1 && largo > 14) {
        const exif = await LectorMedidaImagen.bytes(archivo, pos + 4, Math.min(largo - 2, 4096));
        orientacion = LectorMedidaImagen.orientacionExif(exif) ?? orientacion;
      }
      if (marcador === 0xda) return null; // empieza la imagen sin haber visto la medida
      pos += 2 + largo;
    }
    return null;
  }

  /** Lee la etiqueta "Orientation" (0x0112) del bloque EXIF, o null si no está. */
  static orientacionExif(b) {
    if (!LectorMedidaImagen.es(b, 0, [0x45, 0x78, 0x69, 0x66, 0, 0])) return null;
    const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
    const chico = v.getUint16(6) === 0x4949; // "II" = little endian
    const ifd = 6 + v.getUint32(10, chico);
    if (ifd + 2 > b.length) return null;
    const cantidad = v.getUint16(ifd, chico);
    for (let i = 0; i < cantidad; i++) {
      const e = ifd + 2 + i * 12;
      if (e + 12 > b.length) return null;
      if (v.getUint16(e, chico) === 0x0112) return v.getUint16(e + 8, chico);
    }
    return null;
  }
}
