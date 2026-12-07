import { PedidoPresupuesto } from '../core/PedidoPresupuesto.js';
import { ConstructorMensajeWhatsApp } from '../core/ConstructorMensajeWhatsApp.js';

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
    const firma = this.carrito.items.map((i) => i.id).join('|');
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
    vaciar.addEventListener('click', () => this.carrito.vaciar());
    this.contenedorLista.replaceChildren(...filas, vaciar);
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
