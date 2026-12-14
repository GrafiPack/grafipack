import { PedidoVendoAuto } from '../core/PedidoVendoAuto.js';
import { MensajeVendoAuto } from '../core/MensajeVendoAuto.js';
import { AlmacenLocal } from '../core/AlmacenLocal.js';

/** Horas que se conserva el pedido guardado en el navegador antes de borrarlo. */
const HORAS_VIGENCIA = 3;

function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

/**
 * Página a la que Mercado Pago devuelve al cliente después de pagar.
 * Muestra el pedido que quedó guardado en su navegador y le da el botón de WhatsApp
 * para mandarlo junto con el comprobante. No comprueba el pago: eso lo revisa Grafipack.
 */
export class PantallaGracias {
  /**
   * @param {{contenedor:HTMLElement, catalogo:object, numeroWhatsApp:string, clave:string}} partes
   */
  constructor({ contenedor, catalogo, numeroWhatsApp, clave }) {
    this.contenedor = contenedor;
    this.catalogo = catalogo;
    this.mensaje = new MensajeVendoAuto(numeroWhatsApp);
    this.numeroWhatsApp = numeroWhatsApp;
    this.almacen = new AlmacenLocal(clave);
  }

  iniciar() {
    let guardado = this.almacen.leer()[0];
    // El pedido guardado vale pocas horas: pasado ese tiempo se borra, para no mostrar uno viejo.
    if (guardado && !(Date.now() - Number(guardado.guardadoEn) < HORAS_VIGENCIA * 3600 * 1000)) {
      this.almacen.guardar([]);
      guardado = null;
    }
    const pedido = guardado ? PedidoVendoAuto.decodificar(guardado.codigo) : null;
    if (pedido) pedido.nombre = String(guardado.nombre ?? '').trim();
    const modelo = pedido && this.catalogo.modelo(pedido.modeloId);
    const opcion = pedido && this.catalogo.opcion(pedido.opcionId);
    this.contenedor.replaceChildren(pedido && modelo && opcion ? this.#conPedido(pedido, modelo, opcion) : this.#sinPedido());
  }

  #conPedido(pedido, modelo, opcion) {
    const caja = crear('div', 'taller-caja');
    const telefono = modelo.codigo ? `${pedido.codigo} ${pedido.telefono}` : pedido.telefono;
    const datos = crear('dl', 'taller-datos');
    for (const [rotulo, valor] of [
      ['Modelo', modelo.nombre],
      ['Tamaño', `${opcion.nombre} (${opcion.detalle})`],
      ['Texto', pedido.linea || '(sin texto)'],
      ['Teléfono', telefono]
    ]) {
      datos.append(crear('dt', '', rotulo), crear('dd', '', valor));
    }

    const pasos = crear('ol', 'pasos');
    pasos.append(
      crear('li', '', 'Guardá el comprobante del pago (captura o PDF).'),
      crear('li', '', 'Tocá el botón de abajo: se abre WhatsApp con tu pedido ya escrito.'),
      crear('li', '', 'Adjuntá el comprobante en la conversación y enviá.')
    );

    const boton = crear('a', 'boton boton--whatsapp', 'Enviar mi pedido por WhatsApp');
    boton.target = '_blank';
    boton.rel = 'noopener';
    boton.href = this.mensaje.armarEnlace(pedido, {
      modelo,
      opcion,
      precio: this.catalogo.precioTexto(opcion.id)
    });
    const aviso = crear('p', 'va-aviso-volver', 'Falta un paso: mandanos el comprobante de pago por WhatsApp para que empecemos a preparar tu cartel.');
    caja.append(aviso, crear('p', '', 'Estos son los datos de tu cartel:'), datos, pasos, boton);
    return caja;
  }

  #sinPedido() {
    const caja = crear('div', 'taller-caja');
    const boton = crear('a', 'boton boton--whatsapp', 'Escribirnos por WhatsApp');
    boton.href = `https://wa.me/${this.numeroWhatsApp}`;
    boton.target = '_blank';
    boton.rel = 'noopener';
    const volver = crear('a', 'boton boton--borde', 'Volver a armar mi cartel');
    volver.href = 'vendo-auto.html';
    const botones = crear('div', 'botones-form');
    botones.append(boton, volver);
    caja.append(
      crear('p', 'va-aviso-volver', 'Falta un paso: mandanos el comprobante de pago por WhatsApp.'),
      crear('p', '', 'Escribinos por WhatsApp con el comprobante y contanos qué pagaste (si es un cartel de Vendo auto, con los datos del cartel), y lo preparamos.'),
      botones
    );
    return caja;
  }
}
