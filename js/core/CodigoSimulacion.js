/**
 * Código corto que describe lo que vio el cliente en el simulador: diseño, foto de fondo,
 * posición, tamaño, si está invertido y alto del vidrio. Sirve para recrear la simulación.
 * Ejemplo: ESM-053_F3_X12_Y-8_E135_I1_H220
 *   Q + 4 cifras (opcional) = esquinas donde se ve el esquinero (sup. izq., sup. der., inf. izq., inf. der.; 1 = se ve) y O = esquina donde está dibujado
 *   G0..G5 (opcional) = guarda pegada al borde: 0 arriba, 1 abajo, 2 izquierda, 3 derecha, 4 arriba y abajo, 5 izquierda y derecha
 *   R1..R3 (opcional) = módulo repetido: 1 en fila, 2 en columna, 3 mosaico
 *   M1 (opcional) = diseño suelto reflejado como en un espejo
 *   F = número de foto (1 a 5; F0 = la foto propia del cliente, que no viaja en el código)      X, Y = corrimiento en milésimas del ancho / alto del vidrio
 *   E = tamaño en % (100 = entra justo)   I = 1 invertido, 0 no   H = alto del vidrio en cm
 * No toca la pantalla.
 */
export class CodigoSimulacion {
  static #formato = /^(ESM-\d{3})_F(\d+)_X(-?\d+)_Y(-?\d+)_E(\d+)_I([01])_H(\d+)(?:_Q(4|[01]{4}))?(?:_O([0-3]))?(?:_G([0-5]))?(?:_R([123]))?(?:_M(1))?(?:_T([123]))?$/;

  /** @param {{id:string, fondo:number, dx:number, dy:number, escala:number, invertido:boolean, altoVidrioCm:number, ancho:number, alto:number}} d */
  static armar({ id, fondo, dx, dy, escala, invertido, altoVidrioCm, ancho, alto, esquinas = null, origen = 1, guarda = null, repetir = 0, reflejo = false, giro = 0 }) {
    const mil = (valor, total) => Math.round((valor / total) * 1000);
    return `${id}_F${fondo + 1}_X${mil(dx, ancho)}_Y${mil(dy, alto)}_E${Math.round(escala * 100)}_I${invertido ? 1 : 0}_H${Math.round(altoVidrioCm)}${esquinas ? `_Q${esquinas.map((x) => (x ? 1 : 0)).join('')}_O${origen}` : ''}${guarda !== null ? `_G${guarda}` : ''}${repetir ? `_R${repetir}` : ''}${reflejo ? '_M1' : ''}${giro ? `_T${giro}` : ''}`;
  }

  /** Devuelve los datos del código o null si no es válido. dx y dy vuelven en milésimas. */
  static leer(texto) {
    const m = CodigoSimulacion.#formato.exec(String(texto ?? '').trim());
    if (!m) return null;
    return {
      id: m[1], fondo: Number(m[2]) - 1, dxMil: Number(m[3]), dyMil: Number(m[4]),
      escala: Number(m[5]) / 100, invertido: m[6] === '1', altoVidrioCm: Number(m[7]), esquinas: m[8] ? (m[8] === '4' ? [true, true, true, true] : [...m[8]].map((x) => x === '1')) : null, origen: m[9] ? Number(m[9]) : 1, guarda: m[10] ? Number(m[10]) : null, repetir: m[11] ? Number(m[11]) : 0, reflejo: m[12] === '1', giro: m[13] ? Number(m[13]) : 0
    };
  }

  /** Busca un código dentro de un texto (por ejemplo, la nota de un presupuesto). */
  static buscarEn(texto) {
    const m = /ESM-\d{3}_F\d+_X-?\d+_Y-?\d+_E\d+_I[01]_H\d+(?:_Q(?:4|[01]{4}))?(?:_O[0-3])?(?:_G[0-5])?(?:_R[123])?(?:_M1)?(?:_T[123])?/.exec(String(texto ?? ''));
    return m ? m[0] : null;
  }
}
