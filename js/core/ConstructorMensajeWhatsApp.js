/** Arma el mensaje y el enlace de WhatsApp para un pedido de presupuesto. No toca la pantalla. */
export class ConstructorMensajeWhatsApp {
  /** @param {string} numero Solo dígitos, con código de país (ej. 549...). */
  constructor(numero) {
    this.numero = numero;
  }

  /** @param pedido PedidoPresupuesto  @param items lista de ItemPedido (del carrito) */
  armarTexto(pedido, items = []) {
    const lineas = [
      'Hola Grafipack, quiero pedir un presupuesto.',
      `Nombre: ${pedido.nombre}`
    ];
    if (pedido.sector) lineas.push(`Para: ${pedido.sector === 'industria' ? 'Industria' : 'Particulares'}`);
    if (items.length > 0) {
      lineas.push('', 'Quiero presupuesto de:');
      items.forEach((item, i) => {
        const partes = [`${i + 1}. ${item.nombre}`];
        if (item.cantidad) partes.push(`cantidad: ${item.cantidad}`);
        if (item.medidas) partes.push(`medidas: ${item.medidas}`);
        if (item.notas) partes.push(`nota: ${item.notas}`);
        lineas.push(partes.join(' – '));
      });
    }
    if (pedido.queNecesita) lineas.push('', `Comentarios: ${pedido.queNecesita}`);
    if (pedido.medidas) lineas.push(`Medidas: ${pedido.medidas}`);
    if (pedido.cantidad) lineas.push(`Cantidad: ${pedido.cantidad}`);
    return lineas.join('\n');
  }

  armarEnlace(pedido, items = []) {
    return `https://wa.me/${this.numero}?text=${encodeURIComponent(this.armarTexto(pedido, items))}`;
  }

  /** Enlace sin mensaje armado (para botones de "escribinos"). */
  enlaceDirecto() {
    return `https://wa.me/${this.numero}`;
  }

  /** Enlace para consultar por un diseño del catálogo de esmerilados (código, ej. ESM-123). */
  armarConsultaDiseno(codigo) {
    const texto = `Hola Grafipack, me interesa el diseño ${codigo} en vinilo esmerilado. ¿Me pasan un presupuesto?`;
    return `https://wa.me/${this.numero}?text=${encodeURIComponent(texto)}`;
  }
}
