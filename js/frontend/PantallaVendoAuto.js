import { RegistroPedidosPlanilla } from '../core/RegistroPedidosPlanilla.js';
import { PedidoVendoAuto } from '../core/PedidoVendoAuto.js';
import { MensajeVendoAuto } from '../core/MensajeVendoAuto.js';
import { AlmacenLocal } from '../core/AlmacenLocal.js';

/** Clave con la que se guarda el pedido en el navegador (la usa también la página de «gracias»). */
export const CLAVE_PEDIDO_VENDO_AUTO = 'grafipack.vendo-auto';

/** Crea un elemento con clase y texto. */
function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

/**
 * Página "Vendo auto" del cliente: elige modelo y tamaño, escribe los datos,
 * ve la vista previa en vivo, paga con Mercado Pago y manda el pedido por WhatsApp.
 * Solo maneja la pantalla; las reglas están en las clases de js/core.
 */
export class PantallaVendoAuto {
  /**
   * @param {{contenedor:HTMLElement, catalogo:object, taller:object, numeroWhatsApp:string}} partes
   */
  constructor({ contenedor, catalogo, taller, numeroWhatsApp }) {
    this.contenedor = contenedor;
    this.catalogo = catalogo;
    this.taller = taller;
    this.mensaje = new MensajeVendoAuto(numeroWhatsApp);
    this.registro = new RegistroPedidosPlanilla(catalogo.planilla);
    this.pedidoActual = null;
    this.almacen = new AlmacenLocal(CLAVE_PEDIDO_VENDO_AUTO);
    this.pedidoParaGuardar = null;
    this.pagoTocado = false;
    this.modeloId = catalogo.modelos[0].id;
    this.opcionId = catalogo.opciones[0].id;
    this.campos = {};
    this.pendiente = false;
  }

  async iniciar() {
    this.contenedor.replaceChildren(this.#armarPagina());
    this.#alCambiar();
    await this.#dibujarMiniaturas();
  }

  // ---------- armado de la página ----------

  #armarPagina() {
    const pagina = crear('div', 'va-pagina');
    const formulario = crear('div', 'va-formulario');
    formulario.append(this.#pasoModelo(), this.#pasoTamano(), this.#pasoDatos(), this.#pasoPago());

    const lateral = crear('aside', 'va-lateral');
    this.vista = crear('div', 'va-vista');
    this.vista.setAttribute('aria-live', 'polite');
    this.notaVista = crear('p', 'va-nota');
    lateral.append(this.vista, this.notaVista);

    pagina.append(formulario, lateral);
    return pagina;
  }

  #paso(numero, titulo) {
    const paso = crear('section', 'va-paso');
    const cabecera = crear('h2', 'va-paso-titulo');
    cabecera.append(crear('span', 'va-numero', String(numero)), ` ${titulo}`);
    paso.append(cabecera);
    return paso;
  }

  #pasoModelo() {
    const paso = this.#paso(1, 'Elegí el modelo');
    const lista = crear('div', 'va-opciones va-opciones--modelos');
    this.miniaturas = {};
    for (const modelo of this.catalogo.modelos) {
      const etiqueta = crear('label', 'va-opcion');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'modelo';
      radio.value = modelo.id;
      radio.checked = modelo.id === this.modeloId;
      radio.addEventListener('change', () => {
        this.modeloId = modelo.id;
        this.#alCambiar();
      });
      this.miniaturas[modelo.id] = crear('span', 'va-miniatura');
      etiqueta.append(radio, this.miniaturas[modelo.id], crear('span', 'va-oculto', modelo.nombre));
      lista.append(etiqueta);
    }
    paso.append(lista);
    return paso;
  }

  #pasoTamano() {
    const paso = this.#paso(2, 'Elegí el tamaño');
    const lista = crear('div', 'va-opciones va-opciones--tamanos');
    this.etiquetasPrecio = {};
    for (const opcion of this.catalogo.opciones) {
      const etiqueta = crear('label', 'va-opcion va-opcion--texto');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'tamano';
      radio.value = opcion.id;
      radio.checked = opcion.id === this.opcionId;
      radio.addEventListener('change', () => {
        this.opcionId = opcion.id;
        this.#alCambiar();
      });
      this.etiquetasPrecio[opcion.id] = crear('span', 'va-precio');
      etiqueta.append(
        radio,
        crear('span', 'va-opcion-nombre', opcion.nombre),
        crear('span', 'va-opcion-detalle', opcion.detalle),
        this.etiquetasPrecio[opcion.id]
      );
      lista.append(etiqueta);
    }
    paso.append(lista);
    return paso;
  }

  #pasoDatos() {
    const paso = this.#paso(3, 'Escribí tus datos');
    const { limites } = this.catalogo;
    paso.append(
      crear('p', 'va-ayuda', 'Escribí lo que va en el cartel. Sale en mayúsculas y sin acentos. Abajo ves cómo queda.')
    );
    const filas = crear('div', 'va-campos');

    this.campos.linea = this.#campo('Texto (opcional)', 'Ej.: FULL FULL MOD. 2020', limites.linea, 'text');
    this.campos.codigo = this.#campo('Código de área', 'Ej.: 299', limites.codigo, 'tel');
    this.campos.telefono = this.#campo('Teléfono', 'Ej.: 4224621', limites.telefono, 'tel');
    this.campos.nombre = this.#campo('Tu nombre', 'Para identificar tu pedido', 60, 'text');
    this.campos.nombre.entrada.autocomplete = 'name';
    this.campos.nombre.entrada.dataset.libre = '1'; // el nombre no se pasa a mayúsculas
    this.campos.nombre.entrada.style.textTransform = 'none';

    filas.append(
      this.campos.linea.caja,
      this.campos.codigo.caja,
      this.campos.telefono.caja,
      this.campos.nombre.caja
    );
    paso.append(filas);
    return paso;
  }

  #campo(rotulo, ejemplo, maximo, tipo) {
    const caja = crear('label', 'campo');
    const texto = crear('span', '', rotulo);
    const entrada = document.createElement('input');
    entrada.type = tipo === 'tel' ? 'text' : tipo;
    if (tipo === 'tel') entrada.inputMode = 'numeric';
    entrada.maxLength = maximo;
    entrada.placeholder = ejemplo;
    entrada.autocomplete = 'off';
    entrada.addEventListener('input', () => {
      // Se escribe siempre en mayúsculas, sin mover el cursor.
      const { selectionStart, selectionEnd } = entrada;
      if (entrada.dataset.libre) { this.#alCambiar(); return; }
      entrada.value = entrada.value.toUpperCase();
      entrada.setSelectionRange(selectionStart, selectionEnd);
      this.#alCambiar();
    });
    entrada.style.textTransform = 'uppercase';
    caja.append(texto, entrada);
    return { caja, entrada, texto };
  }

  #pasoPago() {
    const paso = this.#paso(4, 'Pagá y mandanos el pedido');
    this.resumen = crear('p', 'va-resumen');
    this.errores = crear('ul', 'va-errores');
    this.errores.hidden = true;

    this.botonPago = crear('a', 'boton va-boton-pago', 'Pagar con Mercado Pago');
    // Antes de ir a pagar se guarda el pedido en este navegador, para mostrarlo al volver.
    this.botonPago.addEventListener('click', () => {
      if (!this.botonPago.href) return;
      if (this.pedidoParaGuardar) this.almacen.guardar([this.pedidoParaGuardar]);
      this.#registrar();
      this.pagoTocado = true;
      this.#alCambiar();
    });
    this.avisoPago = crear('p', 'va-ayuda');
    this.avisoWhatsApp = crear('p', 'va-ayuda');
    this.botonWhatsApp = crear('a', 'boton boton--whatsapp', 'Enviar mi pedido por WhatsApp');
    this.botonWhatsApp.target = '_blank';
    this.botonWhatsApp.rel = 'noopener';
    this.botonWhatsApp.addEventListener('click', () => { if (this.botonWhatsApp.href) this.#registrar(); });

    // Importe grande con botón para copiarlo (por si Mercado Pago pide escribir el monto).
    const importe = crear('div', 'va-importe');
    importe.append(crear('span', 'va-importe-etiqueta', 'Importe a pagar'));
    this.importeTexto = crear('span', 'va-importe-monto');
    importe.append(this.importeTexto);
    this.botonCopiar = crear('button', 'boton boton--borde boton--chico va-copiar', 'Copiar importe');
    this.botonCopiar.type = 'button';
    this.botonCopiar.addEventListener('click', () => this.#copiarImporte());
    this.avisoCopiado = crear('span', 'va-ayuda va-copiado');
    this.avisoCopiado.setAttribute('aria-live', 'polite');
    importe.append(this.botonCopiar, this.avisoCopiado);
    importe.append(crear('span', 'va-ayuda va-importe-nota', 'En Mercado Pago escribí este importe exacto y tocá pagar.'));

    // Se muestra al tocar «Pagar»: recuerda volver a mandar el comprobante.
    this.avisoVolver = crear('p', 'va-aviso-volver', 'Después de pagar, volvé a esta pantalla y mandanos el comprobante por WhatsApp.');
    this.avisoVolver.hidden = true;

    const botones = crear('div', 'botones-form');
    botones.append(this.botonPago, this.botonWhatsApp);
    const avisoColor = crear('p', 'va-ayuda', 'El cartel se corta en vinilo blanco. ¿Lo querés en otro color? ');
    const consultaColor = crear('a', '', 'Consultanos');
    consultaColor.href = this.mensaje.enlaceConsultaColor();
    consultaColor.target = '_blank';
    consultaColor.rel = 'noopener';
    avisoColor.append(consultaColor);

    const avisoRetiro = crear('p', 'va-ayuda', 'Se entrega entre 24 y 48 horas hábiles después de confirmado el pago. Cuando esté listo te avisamos por WhatsApp, para que pases a retirarlo en horario comercial.');

    paso.append(avisoColor, avisoRetiro, this.resumen, importe, this.errores, botones, this.avisoPago, this.avisoVolver, this.avisoWhatsApp);
    return paso;
  }

  /** Anota el pedido en la planilla del taller Si falla, el cliente ni se entera. */
  async #registrar() {
    if (!this.pedidoActual || !this.registro.activo) return;
    const { pedido, modelo, opcion } = this.pedidoActual;
    try {
      await this.registro.enviar({ pedido, modelo, opcion });
    } catch (error) {
      console.error(error);
    }
  }

  async #copiarImporte() {
    const importe = this.catalogo.importeParaCopiar(this.opcionId);
    if (!importe) return;
    try {
      await navigator.clipboard.writeText(importe);
      this.avisoCopiado.textContent = 'Copiado';
    } catch (error) {
      this.avisoCopiado.textContent = `Importe: ${importe}`;
    }
    setTimeout(() => { this.avisoCopiado.textContent = ''; }, 2500);
  }

  // ---------- actualización ----------

  /** Junta los cambios en un solo dibujado por cuadro de pantalla. */
  #alCambiar() {
    if (this.pendiente) return;
    this.pendiente = true;
    requestAnimationFrame(() => {
      this.pendiente = false;
      this.#actualizar().catch((error) => this.#mostrarFalla(error));
    });
  }

  #pedido() {
    return new PedidoVendoAuto({
      modeloId: this.modeloId,
      opcionId: this.opcionId,
      linea: this.campos.linea.entrada.value,
      codigo: this.campos.codigo.entrada.value,
      telefono: this.campos.telefono.entrada.value,
      nombre: this.campos.nombre.entrada.value
    });
  }

  async #actualizar() {
    const modelo = this.catalogo.modelo(this.modeloId);
    const opcion = this.catalogo.opcion(this.opcionId);
    const pedido = this.#pedido();

    // El código de área solo existe en los modelos que lo llevan en vertical.
    this.campos.codigo.caja.hidden = !modelo.codigo;
    this.campos.telefono.texto.textContent = modelo.codigo ? 'Teléfono (sin el código de área)' : 'Teléfono (con código de área)';
    this.campos.telefono.entrada.placeholder = modelo.codigo ? 'Ej.: 4224621' : 'Ej.: 299 4224621';

    // Mientras el cliente no escribe, se muestra el ejemplo para que vea cómo queda.
    const ejemplo = modelo.ejemplo;
    // Cuando ya empezó a escribir, se muestra lo que escribió (el texto puede quedar vacío).
    const datos = this.#hayEscrito()
      ? pedido.datosCartel
      : { linea: ejemplo.linea, codigo: ejemplo.codigo, telefono: ejemplo.telefono };
    const generador = await this.taller.generador(this.modeloId);
    if (this.modeloId !== modelo.id) return; // cambió mientras cargaba
    this.vista.innerHTML = generador.vistaPrevia(datos, { color: this.catalogo.colorVinilo.valor, escena: this.catalogo.escena });

    const medidas = this.catalogo.piezasDe(this.opcionId).map((m) => `${m.nombre} ${m.texto}`);
    this.notaVista.textContent =
      `Se pega del lado de afuera del vidrio. Medidas: ${medidas.join(' + ')}.`;
    this.#actualizarPrecios(opcion);
    this.#actualizarPago(pedido, modelo, opcion);
  }

  #actualizarPrecios(opcion) {
    for (const o of this.catalogo.opciones) {
      this.etiquetasPrecio[o.id].textContent = this.catalogo.precioTexto(o.id) ?? 'Precio a confirmar';
    }
    this.resumen.textContent = `${this.catalogo.modelo(this.modeloId).nombre} · ${opcion.nombre} (${opcion.detalle})`;
    this.importeTexto.textContent = this.catalogo.precioTexto(opcion.id) ?? 'A confirmar';
    this.botonCopiar.hidden = !this.catalogo.importeParaCopiar(opcion.id);
  }

  #actualizarPago(pedido, modelo, opcion) {
    const enlace = this.catalogo.enlacePago(opcion.id);
    const { valido, errores } = pedido.validar(modelo, this.catalogo.limites);

    // Para ir a pagar hay que tener completos todos los datos (el texto puede quedar vacío).
    const puedePagar = Boolean(enlace) && valido;
    if (puedePagar) {
      this.botonPago.href = enlace;
      this.botonPago.target = '_blank';
      this.botonPago.rel = 'noopener';
      this.botonPago.removeAttribute('aria-disabled');
      this.avisoPago.textContent = '';
    } else {
      this.botonPago.removeAttribute('href');
      this.botonPago.setAttribute('aria-disabled', 'true');
      this.avisoPago.textContent = enlace
        ? 'Completá tus datos para poder pagar. El texto del cartel es opcional.'
        : 'El botón de pago de este tamaño todavía no está disponible. Mandá el pedido por WhatsApp y te pasamos cómo pagar.';
    }
    this.botonPago.classList.toggle('va-boton-pago--apagado', !puedePagar);

    this.pedidoActual = valido ? { pedido, modelo, opcion } : null;
    const datosMensaje = { modelo, opcion, precio: this.catalogo.precioTexto(opcion.id) };
    this.pedidoParaGuardar = valido ? { codigo: pedido.codificar(), nombre: pedido.nombre, guardadoEn: Date.now() } : null;
    // WhatsApp se habilita después de tocar «Pagar». Si ese tamaño todavía no tiene link de pago,
    // se puede mandar el pedido directo y se le explica cómo pagar.
    const puedeEnviar = valido && (this.pagoTocado || !enlace);
    if (puedeEnviar) {
      this.botonWhatsApp.href = this.mensaje.armarEnlace(pedido, datosMensaje);
      this.botonWhatsApp.removeAttribute('aria-disabled');
    } else {
      this.botonWhatsApp.removeAttribute('href');
      this.botonWhatsApp.setAttribute('aria-disabled', 'true');
    }
    this.avisoVolver.hidden = !(this.pagoTocado && valido);
    this.avisoWhatsApp.textContent =
      valido && !puedeEnviar ? 'Primero pagá con Mercado Pago. Después se habilita el envío por WhatsApp.' : '';
    if (valido) {
      this.errores.hidden = true;
    } else {
      this.errores.replaceChildren(...errores.map((e) => crear('li', '', e)));
      this.errores.hidden = !this.#hayEscrito();
    }
    this.botonWhatsApp.classList.toggle('va-boton-pago--apagado', !puedeEnviar);
  }

  /** Los avisos de lo que falta aparecen recién cuando la persona empezó a escribir. */
  #hayEscrito() {
    return Object.values(this.campos).some((c) => c.entrada.value.trim() !== '');
  }

  async #dibujarMiniaturas() {
    for (const modelo of this.catalogo.modelos) {
      try {
        const generador = await this.taller.generador(modelo.id);
        this.miniaturas[modelo.id].innerHTML = generador.vistaPrevia(modelo.ejemplo, {
          color: this.catalogo.colorVinilo.valor
        });
      } catch (error) {
        console.error(error);
      }
    }
  }

  #mostrarFalla(error) {
    console.error(error);
    this.vista.textContent = 'No se pudo armar la vista previa. Probá recargar la página.';
  }
}
