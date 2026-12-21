/**
 * Código corto que describe lo que vio el cliente en el simulador: diseño, foto de fondo,
 * posición, tamaño, si está invertido y alto del vidrio. Sirve para recrear la simulación.
 * Ejemplo: ESM-053_F3_X12_Y-8_E135_I1_H220
 *   F = número de foto (1 a 5)      X, Y = corrimiento en milésimas del ancho / alto del vidrio
 *   E = tamaño en % (100 = entra justo)   I = 1 invertido, 0 no   H = alto del vidrio en cm
 * No toca la pantalla.
 */
export class CodigoSimulacion {
  static #formato = /^(ESM-\d{3})_F(\d+)_X(-?\d+)_Y(-?\d+)_E(\d+)_I([01])_H(\d+)$/;

  /** @param {{id:string, fondo:number, dx:number, dy:number, escala:number, invertido:boolean, altoVidrioCm:number, ancho:number, alto:number}} d */
  static armar({ id, fondo, dx, dy, escala, invertido, altoVidrioCm, ancho, alto }) {
    const mil = (valor, total) => Math.round((valor / total) * 1000);
    return `${id}_F${fondo + 1}_X${mil(dx, ancho)}_Y${mil(dy, alto)}_E${Math.round(escala * 100)}_I${invertido ? 1 : 0}_H${Math.round(altoVidrioCm)}`;
  }

  /** Devuelve los datos del código o null si no es válido. dx y dy vuelven en milésimas. */
  static leer(texto) {
    const m = CodigoSimulacion.#formato.exec(String(texto ?? '').trim());
    if (!m) return null;
    return {
      id: m[1], fondo: Number(m[2]) - 1, dxMil: Number(m[3]), dyMil: Number(m[4]),
      escala: Number(m[5]) / 100, invertido: m[6] === '1', altoVidrioCm: Number(m[7])
    };
  }

  /** Busca un código dentro de un texto (por ejemplo, la nota de un presupuesto). */
  static buscarEn(texto) {
    const m = /ESM-\d{3}_F\d+_X-?\d+_Y-?\d+_E\d+_I[01]_H\d+/.exec(String(texto ?? ''));
    return m ? m[0] : null;
  }
}
