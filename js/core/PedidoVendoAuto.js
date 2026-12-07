import { TextoEnCurvas } from './TextoEnCurvas.js';

const PREFIJO = 'GP';

/**
 * Un pedido de "Vendo auto": modelo, opción (tamaño o pack) y el texto del cartel.
 * Sabe validarse y convertirse en un "código de pedido" corto que viaja en el WhatsApp;
 * con ese código, el taller reconstruye el SVG de corte. No toca la pantalla.
 */
export class PedidoVendoAuto {
  constructor({ modeloId = '', opcionId = '', linea = '', codigo = '', telefono = '', nombre = '' } = {}) {
    this.modeloId = modeloId;
    this.opcionId = opcionId;
    this.linea = TextoEnCurvas.limpiar(linea);
    this.codigo = String(codigo).replace(/\D/g, '');
    this.telefono = TextoEnCurvas.limpiar(telefono);
    this.nombre = String(nombre).trim();
  }

  /** @param {object} modelo del catálogo @param {{linea:number,codigo:number,telefono:number}} limites */
  validar(modelo, limites) {
    const errores = [];
    if (!modelo) errores.push('Elegí un modelo de cartel.');
    if (!this.opcionId) errores.push('Elegí el tamaño o el pack.');
    if (this.linea.length > limites.linea) errores.push(`El texto puede tener hasta ${limites.linea} caracteres.`);
    if (modelo?.codigo && !this.codigo) errores.push('Escribí el código de área.');
    if (this.codigo.length > limites.codigo) errores.push(`El código de área puede tener hasta ${limites.codigo} números.`);
    if (!/\d/.test(this.telefono)) errores.push('Escribí el teléfono.');
    if (this.telefono.length > limites.telefono) errores.push(`El teléfono puede tener hasta ${limites.telefono} caracteres.`);
    if (!this.nombre) errores.push('Escribí tu nombre.');
    return { valido: errores.length === 0, errores };
  }

  /** Datos que dibuja el cartel. */
  get datosCartel() {
    return { linea: this.linea, codigo: this.codigo, telefono: this.telefono };
  }

  /** Código de pedido: texto sin espacios (letras, números, punto, guion bajo y guion). */
  codificar() {
    const cuerpo = PedidoVendoAuto.#aBase64([this.modeloId, this.opcionId, this.linea, this.codigo, this.telefono]);
    return `${PREFIJO}-${cuerpo}-${PedidoVendoAuto.#control(cuerpo)}`;
  }

  /** @returns {PedidoVendoAuto|null} null si el código está incompleto o alterado */
  static decodificar(texto) {
    const limpio = String(texto ?? '').replace(/\s+/g, '');
    const partes = limpio.split('-');
    if (partes.length !== 3 || partes[0] !== PREFIJO) return null;
    const [, cuerpo, control] = partes;
    if (PedidoVendoAuto.#control(cuerpo) !== control) return null;
    try {
      const [modeloId, opcionId, linea, codigo, telefono] = PedidoVendoAuto.#desdeBase64(cuerpo);
      return new PedidoVendoAuto({ modeloId, opcionId, linea, codigo, telefono });
    } catch {
      return null;
    }
  }

  static #aBase64(lista) {
    const bytes = new TextEncoder().encode(JSON.stringify(lista));
    let binario = '';
    bytes.forEach((b) => { binario += String.fromCharCode(b); });
    return btoa(binario).replace(/\+/g, '.').replace(/\//g, '_').replace(/=+$/, '');
  }

  static #desdeBase64(texto) {
    const base = texto.replace(/\./g, '+').replace(/_/g, '/');
    const binario = atob(base + '='.repeat((4 - (base.length % 4)) % 4));
    const bytes = Uint8Array.from(binario, (c) => c.charCodeAt(0));
    const lista = JSON.parse(new TextDecoder().decode(bytes));
    if (!Array.isArray(lista) || lista.length !== 5) throw new Error('Código inválido');
    return lista;
  }

  /** Dos letras/números que detectan si el código se cortó o se cambió al copiarlo. */
  static #control(texto) {
    let suma = 7;
    for (let i = 0; i < texto.length; i++) suma = (suma * 31 + texto.charCodeAt(i)) % 1296;
    return suma.toString(36).toUpperCase().padStart(2, '0');
  }
}
