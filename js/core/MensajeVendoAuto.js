/** Arma el mensaje de WhatsApp de un pedido de "Vendo auto". No toca la pantalla. */
export class MensajeVendoAuto {
  /** @param {string} numero Solo dígitos, con código de país. */
  constructor(numero) {
    this.numero = numero;
  }

  /**
   * @param {import('./PedidoVendoAuto.js').PedidoVendoAuto} pedido
   * @param {{modelo:object, opcion:object, precio:string|null}} datos
   */
  armarTexto(pedido, { modelo, opcion, precio }) {
    const telefono = modelo.codigo ? `${pedido.codigo} ${pedido.telefono}` : pedido.telefono;
    const lineas = [
      'Hola Grafipack, hice el pedido de un cartel «Vendo auto».',
      `Nombre: ${pedido.nombre}`,
      `Modelo: ${modelo.nombre}`,
      `Tamaño: ${opcion.nombre} (${opcion.detalle})`
    ];
    if (precio) lineas.push(`Precio: ${precio}`);
    lineas.push(
      '',
      'Texto del cartel:',
      ...(pedido.linea ? [`• ${pedido.linea}`] : []),
      `• ${telefono}`,
      '',
      `Código de pedido: ${pedido.codificar()}`,
      '',
      'Te mando acá el comprobante de pago.'
    );
    return lineas.join('\n');
  }

  /** Enlace para consultar por vinilo de otro color. */
  enlaceConsultaColor() {
    const texto = 'Hola Grafipack, quiero consultar por un cartel «Vendo auto» en vinilo de color.';
    return `https://wa.me/${this.numero}?text=${encodeURIComponent(texto)}`;
  }

  armarEnlace(pedido, datos) {
    return `https://wa.me/${this.numero}?text=${encodeURIComponent(this.armarTexto(pedido, datos))}`;
  }
}
