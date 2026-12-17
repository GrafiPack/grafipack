import { FuenteTTF } from './FuenteTTF.js';
import { TextoEnCurvas } from './TextoEnCurvas.js';
import { PlantillaCartel } from './PlantillaCartel.js';
import { GeneradorCartel } from './GeneradorCartel.js';

/**
 * Carga la fuente y los SVG base una sola vez y entrega un GeneradorCartel por modelo.
 * Lo usan la página del cliente (vista previa) y la del taller (SVG de corte). No toca la pantalla.
 */
export class TallerCarteles {
  /** @param {import('./CatalogoVendoAuto.js').CatalogoVendoAuto} catalogo */
  constructor(catalogo) {
    this.catalogo = catalogo;
    this.textoEnCurvas = null;
    this.generadores = new Map();
  }

  async generador(modeloId) {
    const modelo = this.catalogo.modelo(modeloId);
    if (!modelo) throw new Error(`No existe el modelo "${modeloId}"`);
    if (!this.textoEnCurvas) {
      this.textoEnCurvas = new TextoEnCurvas(await FuenteTTF.cargar(this.catalogo.rutaFuente));
    }
    if (!this.generadores.has(modeloId)) {
      const plantilla = await PlantillaCartel.cargar(modelo.archivo);
      this.generadores.set(modeloId, new GeneradorCartel(plantilla, modelo, this.textoEnCurvas));
    }
    return this.generadores.get(modeloId);
  }

  /**
   * Un archivo SVG de corte por opción: una pieza sola, o todas las piezas de un pack juntas en un único archivo.
   * @param {import('./PedidoVendoAuto.js').PedidoVendoAuto} pedido
   * @returns {Promise<Array<{nombre:string, svg:string}>>}
   */
  async archivosDeCorte(pedido) {
    const generador = await this.generador(pedido.modeloId);
    const piezas = this.catalogo.piezasDe(pedido.opcionId);
    // Un pack va todo junto en UN solo archivo.
    if (piezas.length > 1) {
      return [{
        nombre: `vendo-auto_${pedido.modeloId}_${pedido.opcionId}.svg`,
        svg: generador.svgConjunto(pedido.datosCartel, piezas)
      }];
    }
    return piezas.map((medida, i) => ({
      nombre: `vendo-auto_${pedido.modeloId}_${medida.id}_${i + 1}-de-${piezas.length}.svg`,
      svg: generador.svgCorte(pedido.datosCartel, medida)
    }));
  }
}
