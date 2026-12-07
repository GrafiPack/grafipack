/**
 * Lee data/precios-vendo-auto.txt: precios y links de Mercado Pago de cada opción.
 * Formato: una línea por dato, "nombre: valor". Las líneas con # son comentarios.
 *   chico: 10000
 *   pago chico: https://mpago.la/...
 * No toca la pantalla.
 */
export class PreciosVendoAuto {
  /** @param {{precios:Map<string,number>, enlaces:Map<string,string>}} datos */
  constructor({ precios = new Map(), enlaces = new Map() } = {}) {
    this.precios = precios;
    this.enlaces = enlaces;
  }

  static desdeTexto(texto) {
    const precios = new Map();
    const enlaces = new Map();
    for (const cruda of String(texto).split(/\r?\n/)) {
      const linea = cruda.trim();
      if (!linea || linea.startsWith('#')) continue;
      const corte = linea.indexOf(':');
      if (corte < 0) continue;
      const clave = linea.slice(0, corte).trim().toLowerCase();
      const valor = linea.slice(corte + 1).trim();
      if (!valor) continue;
      if (clave.startsWith('pago ')) {
        enlaces.set(clave.slice(5).trim(), valor);
      } else {
        const numero = Number(valor.replace(/[^\d]/g, ''));
        if (numero > 0) precios.set(clave, numero);
      }
    }
    return new PreciosVendoAuto({ precios, enlaces });
  }

  static async cargar(ruta = 'data/precios-vendo-auto.txt') {
    try {
      const respuesta = await fetch(ruta);
      if (!respuesta.ok) return new PreciosVendoAuto();
      return PreciosVendoAuto.desdeTexto(await respuesta.text());
    } catch {
      return new PreciosVendoAuto(); // sin precios: el sitio muestra "Precio a confirmar"
    }
  }

  precio(opcionId) {
    return this.precios.get(opcionId) ?? null;
  }

  enlace(opcionId) {
    return this.enlaces.get(opcionId) ?? null;
  }
}
