/**
 * Lo que la persona elige para el esmerilado liso: ancho del rollo y metros a consultar.
 * Valida y arma el texto que va al presupuesto. No toca la pantalla.
 */
export class ConsultaEsmeriladoLiso {
  static ID = 'esmerilado-liso';
  static NOMBRE = 'Esmerilado liso';
  static MAXIMO_METROS = 500;

  /** @param {number[]} anchos Anchos de rollo disponibles, en cm. */
  constructor(anchos) {
    this.anchos = anchos;
    this.ancho = anchos[0];
    this.metros = '';
  }

  /** Acepta coma o punto decimal. Devuelve NaN si no es un número. */
  static leerMetros(texto) {
    return Number(String(texto).trim().replace(',', '.'));
  }

  validar() {
    const errores = [];
    if (!this.anchos.includes(this.ancho)) errores.push('Elegí el ancho del rollo.');
    const m = ConsultaEsmeriladoLiso.leerMetros(this.metros);
    if (!Number.isFinite(m) || m <= 0) errores.push('Poné cuántos metros querés consultar.');
    else if (m > ConsultaEsmeriladoLiso.MAXIMO_METROS) errores.push(`Para más de ${ConsultaEsmeriladoLiso.MAXIMO_METROS} metros escribinos por WhatsApp.`);
    return { valido: errores.length === 0, errores };
  }

  get medidas() {
    return `Rollo de ${this.ancho} cm de ancho`;
  }

  get cantidad() {
    const m = ConsultaEsmeriladoLiso.leerMetros(this.metros);
    return `${String(m).replace('.', ',')} m`;
  }
}
