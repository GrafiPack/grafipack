import { PreciosVendoAuto } from './PreciosVendoAuto.js';

/**
 * Lee data/vendo-auto.json: modelos, medidas, opciones de compra (tamaños y packs),
 * y (desde data/precios-vendo-auto.txt) precios y links de Mercado Pago. No toca la pantalla.
 */
export class CatalogoVendoAuto {
  constructor(datos, precios = new PreciosVendoAuto()) {
    this.precios = precios;
    this.datos = datos;
  }

  static async cargar(ruta = 'data/vendo-auto.json') {
    const respuesta = await fetch(ruta);
    if (!respuesta.ok) throw new Error(`No se pudo leer ${ruta} (${respuesta.status})`);
    return new CatalogoVendoAuto(await respuesta.json(), await PreciosVendoAuto.cargar());
  }

  get rutaFuente() { return this.datos.fuente; }
  get colorVinilo() { return this.datos.colorVinilo; }
  get limites() { return this.datos.limites; }
  /** Foto de fondo de la vista previa (luneta) y dónde va el calco. */
  get escena() { return this.datos.escena ?? null; }
  get modelos() { return this.datos.modelos; }
  get medidas() { return this.datos.medidas; }
  get opciones() { return this.datos.opciones; }
  /** Dónde se anotan los pedidos (url y clave); null si no está configurado. */
  get planilla() { return this.datos.planilla ?? null; }

  modelo(id) { return this.modelos.find((m) => m.id === id) ?? null; }
  medida(id) { return this.medidas.find((m) => m.id === id) ?? null; }
  opcion(id) { return this.opciones.find((o) => o.id === id) ?? null; }

  /**
   * Medidas (objetos) de cada pieza de una opción. Un pack devuelve varias.
   * Una pieza puede venir como "id" o como { id, giro }: giro = grados que se gira en el conjunto (90 = de pie).
   */
  piezasDe(opcionId) {
    const opcion = this.opcion(opcionId);
    if (!opcion) return [];
    return opcion.piezas.map((p) => {
      const { id, giro = 0 } = typeof p === 'string' ? { id: p } : p;
      return { ...this.medida(id), giro };
    });
  }

  /** Precio como texto ("$ 12.000") o null si todavía no está cargado. */
  precioTexto(opcionId) {
    const precio = this.precios.precio(opcionId);
    if (typeof precio !== 'number') return null;
    return `$ ${precio.toLocaleString('es-AR')}`;
  }

  /** Importe solo con números ("12000"), para copiarlo y pegarlo; null si no está cargado. */
  importeParaCopiar(opcionId) {
    const precio = this.precios.precio(opcionId);
    return typeof precio === 'number' ? String(precio) : null;
  }

  /** Link de pago de Mercado Pago de la opción, o null si todavía no está cargado. */
  enlacePago(opcionId) {
    return this.precios.enlace(opcionId);
  }
}
