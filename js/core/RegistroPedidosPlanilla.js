/**
 * Manda cada pedido de "Vendo auto" a la planilla de Google de Grafipack (y los SVG de corte
 * a una carpeta de Drive). El que recibe es el programa de herramientas/vendo-auto-planilla.gs.
 * Si falta la dirección, no hace nada. Un fallo nunca debe frenar al cliente. No toca la pantalla.
 */
export class RegistroPedidosPlanilla {
  /** @param {{url?:string, clave?:string}|null} config  sección "planilla" de data/vendo-auto.json */
  constructor(config) {
    this.url = config?.url ?? '';
    this.clave = config?.clave ?? '';
  }

  get activo() {
    return Boolean(this.url && this.clave);
  }

  /**
   * @param {{pedido:object, modelo:object, opcion:object, archivos:Array<{nombre:string,svg:string}>}} datos
   * @returns {Promise<boolean>} true si se pudo mandar
   */
  async enviar({ pedido, modelo, opcion, archivos }) {
    if (!this.activo) return false;
    const cuerpo = {
      clave: this.clave,
      codigo: pedido.codificar(),
      nombre: pedido.nombre,
      telefono: [pedido.codigo, pedido.telefono].filter(Boolean).join(' '),
      modelo: modelo.nombre,
      opcion: `${opcion.nombre} (${opcion.detalle})`,
      texto: pedido.linea,
      archivos
    };
    try {
      // text/plain evita la consulta previa que Google no acepta; la respuesta no se puede leer (no-cors).
      await fetch(this.url, { method: 'POST', mode: 'no-cors', keepalive: false, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(cuerpo) });
      return true;
    } catch (error) {
      console.error('No se pudo registrar el pedido en la planilla', error);
      return false;
    }
  }
}
