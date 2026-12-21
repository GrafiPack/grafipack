import { PedidoPresupuesto } from '../core/PedidoPresupuesto.js';
import { ConstructorMensajeWhatsApp } from '../core/ConstructorMensajeWhatsApp.js';
import { CodigoSimulacion } from '../core/CodigoSimulacion.js';
import { FotoPropia } from '../core/FotoPropia.js';

function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto) el.textContent = texto;
  return el;
}

/**
 * Página de presupuesto: muestra la lista del carrito (con cantidad, medidas y notas),
 * lee el formulario, muestra errores y abre WhatsApp con todo junto. Sin reglas del negocio.
 */
export class PantallaPresupuesto {
  constructor({ formulario, contenedorLista, numeroWhatsApp, carrito, sectorInicial = '' }) {
    this.formulario = formulario;
    this.contenedorLista = contenedorLista;
    this.carrito = carrito;
    this.mensaje = new ConstructorMensajeWhatsApp(numeroWhatsApp);
    this.fotoPropia = new FotoPropia();
    this.errores = formulario.querySelector('[data-errores]');
    this.firmaLista = null;
    if (['industria', 'particulares'].includes(sectorInicial)) {
      formulario.elements.sector.value = sectorInicial;
    }
  }

  iniciar() {
    this.formulario.querySelector('[data-enviar-whatsapp]').addEventListener('click', () => this.enviarPorWhatsApp());
    // Solo se redibuja la lista si cambian los productos (no mientras se escribe).
    this.carrito.alCambiar(() => this.dibujarLista());
    this.dibujarLista();
  }

  dibujarLista() {
    const firma = `${this.carrito.items.map((i) => i.id).join('|')}#${this.fotoPropia.leer()?.id ?? ''}`;
    if (firma === this.firmaLista) return;
    this.firmaLista = firma;

    if (this.carrito.cantidadDeProductos === 0) {
      const vacio = crear('p', 'lista-vacia');
      vacio.append('Todavía no sumaste productos. ');
      const enlace = crear('a', '', 'Mirá el catálogo');
      enlace.href = 'productos.html';
      vacio.append(enlace, ' y agregá lo que necesites, o contanos abajo qué buscás.');
      this.contenedorLista.replaceChildren(vacio);
      return;
    }

    const filas = this.carrito.items.map((item) => this.#fila(item));
    const vaciar = crear('button', 'boton boton--borde boton--chico', 'Vaciar la lista');
    vaciar.type = 'button';
    vaciar.addEventListener('click', () => { this.carrito.vaciar(); this.fotoPropia.borrar(); });
    this.contenedorLista.replaceChildren(...filas, ...[this.#bloqueFoto()].filter(Boolean), vaciar);
  }

  /** Si algún diseño se probó en la foto propia, muestra esa foto con botones para mandarla por WhatsApp. */
  #bloqueFoto() {
    const foto = this.fotoPropia.leer();
    const usada = this.carrito.items.some((i) => CodigoSimulacion.leer(CodigoSimulacion.buscarEn(i.notas))?.fondo === -1);
    if (!foto || !usada) return null;

    const caja = crear('div', 'foto-propia');
    const imagen = crear('img');
    imagen.src = foto.dataUrl;
    imagen.alt = 'La foto de tu ventana';
    const texto = crear('div');
    texto.append(
      crear('h3', '', 'La foto de tu ventana'),
      crear('p', '', 'WhatsApp no deja adjuntar la foto junto con el presupuesto. Mandala en el mismo chat, después de enviar el pedido.')
    );
    const acciones = crear('div', 'acciones-foto');
    const puedeCompartir = typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File([''], 'a.jpg', { type: 'image/jpeg' })] });
    if (puedeCompartir) {
      const compartir = crear('button', 'boton boton--chico', 'Compartir la foto por WhatsApp');
      compartir.type = 'button';
      compartir.addEventListener('click', async () => {
        try {
          const blob = await (await fetch(foto.dataUrl)).blob();
          await navigator.share({ files: [new File([blob], 'ventana-grafipack.jpg', { type: 'image/jpeg' })], text: 'Foto de mi ventana para el presupuesto de esmerilado' });
        } catch { /* la persona canceló */ }
      });
      acciones.append(compartir);
    }
    const guardar = crear('a', 'boton boton--borde boton--chico', 'Guardar la foto');
    guardar.href = foto.dataUrl;
    guardar.download = 'ventana-grafipack.jpg';
    acciones.append(guardar);
    texto.append(acciones);
    caja.append(imagen, texto);
    return caja;
  }

  #fila(item) {
    const fila = crear('div', 'fila-pedido');
    fila.append(crear('h3', '', item.nombre));

    const campo = (etiqueta, nombre, valor, ayuda, tipo = 'text') => {
      const label = crear('label', 'campo');
      label.append(etiqueta);
      const input = document.createElement('input');
      input.type = tipo;
      input.value = valor;
      if (ayuda) input.placeholder = ayuda;
      input.addEventListener('input', () => this.carrito.actualizar(item.id, { [nombre]: input.value }));
      label.append(input);
      return label;
    };

    const quitar = crear('button', 'boton boton--borde boton--chico', 'Quitar');
    quitar.type = 'button';
    quitar.addEventListener('click', () => this.carrito.quitar(item.id));

    const campos = crear('div', 'campos-fila');
    campos.append(
      campo('Cantidad', 'cantidad', item.cantidad, 'Ej.: 100'),
      campo('Medidas', 'medidas', item.medidas, 'Ej.: 10 × 5 cm'),
      campo('Nota', 'notas', item.notas, 'Color, material, etc.')
    );
    fila.append(campos, quitar);
    return fila;
  }

  leerPedido() {
    const campo = (nombre) => this.formulario.elements[nombre].value;
    return new PedidoPresupuesto({
      nombre: campo('nombre'),
      sector: campo('sector'),
      queNecesita: campo('queNecesita'),
      contacto: campo('contacto')
    });
  }

  enviarPorWhatsApp() {
    const pedido = this.leerPedido();
    const { valido, errores } = pedido.validar({ cantidadDeProductos: this.carrito.cantidadDeProductos });
    this.mostrarErrores(Object.values(errores));
    if (!valido) return;
    window.open(this.mensaje.armarEnlace(pedido, this.carrito.items), '_blank', 'noopener');
  }

  mostrarErrores(mensajes) {
    this.errores.replaceChildren(...mensajes.map((m) => crear('li', '', m)));
  }
}
