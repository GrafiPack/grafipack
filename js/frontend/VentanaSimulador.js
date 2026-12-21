import { LienzoSimulacion } from './LienzoSimulacion.js';

function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

/**
 * Ventana con el simulador: foto de fondo a elegir, mover y escalar el diseño, y botones para
 * descargar la muestra, consultar por WhatsApp y sumar el diseño al presupuesto. Solo presentación.
 */
export class VentanaSimulador {
  /** @param {{dialogo:HTMLDialogElement, fondos:object[], carrito:object, mensajes:object}} partes */
  constructor({ dialogo, fondos, carrito, mensajes }) {
    this.dialogo = dialogo;
    this.fondos = fondos;
    this.carrito = carrito;
    this.mensajes = mensajes;
    this.fondoActual = 0;
    this.diseno = null;
    this.#armar();
    this.dialogo.addEventListener('click', (e) => { if (e.target === this.dialogo) this.dialogo.close(); });
  }

  #armar() {
    const lienzo = crear('canvas', 'simulador-lienzo');
    lienzo.setAttribute('role', 'img');
    this.lienzo = new LienzoSimulacion(lienzo);

    this.titulo = crear('h2');
    this.detalle = crear('p', 'simulador-detalle');
    this.fondosEl = crear('div', 'simulador-fondos');
    this.fondoBotones = this.fondos.map((fondo, n) => {
      const boton = crear('button');
      boton.type = 'button';
      boton.title = fondo.nombre;
      boton.setAttribute('aria-label', `Probar sobre: ${fondo.nombre}`);
      const foto = crear('img');
      foto.src = fondo.archivo;
      foto.alt = '';
      foto.loading = 'lazy';
      boton.append(foto);
      boton.addEventListener('click', () => this.#elegirFondo(n));
      return boton;
    });
    this.fondosEl.append(...this.fondoBotones);

    this.tamano = crear('input');
    this.tamano.type = 'range';
    this.tamano.min = '10';
    this.tamano.max = '300';
    this.tamano.value = '100';
    this.tamano.id = 'sim-tamano';
    this.tamano.addEventListener('input', () => {
      this.lienzo.ubicacion.escala = this.tamano.value / 100;
      this.lienzo.dibujar();
    });
    const etiquetaTamano = crear('label', 'campo-chico', 'Tamaño');
    etiquetaTamano.htmlFor = 'sim-tamano';

    this.altoVidrio = crear('input');
    this.altoVidrio.type = 'number';
    this.altoVidrio.min = '30';
    this.altoVidrio.max = '500';
    this.altoVidrio.id = 'sim-alto-vidrio';
    const etiquetaAlto = crear('label', 'campo-chico', 'Alto del vidrio (cm)');
    etiquetaAlto.htmlFor = 'sim-alto-vidrio';
    this.botonReal = this.#boton('Medida real', () => {
      this.lienzo.aplicarTamanoReal(Number(this.altoVidrio.value));
      this.tamano.value = Math.round(this.lienzo.ubicacion.escala * 100);
    });
    this.botonReal.title = 'Pone el diseño con su medida verdadera según el alto del vidrio';

    const ajustes = crear('div', 'simulador-ajustes');
    ajustes.append(
      this.#grupo(etiquetaTamano, this.tamano),
      this.#grupo(etiquetaAlto, this.altoVidrio, this.botonReal),
      this.#grupo(
        this.#boton('Centrar', () => { this.lienzo.ubicacion.centrar(); this.lienzo.dibujar(); }),
        this.#boton('Invertir', () => this.lienzo.alternarInversion())
      )
    );
    this.ayuda = crear('p', 'simulador-ayuda', 'Arrastrá el diseño para moverlo y usá “Tamaño” para agrandarlo o achicarlo.');

    this.botonDescargar = this.#boton('Descargar muestra', () => this.#descargar(), 'boton');
    this.botonPresupuesto = crear('button', 'boton boton--borde');
    this.botonPresupuesto.type = 'button';
    this.botonPresupuesto.addEventListener('click', () => this.#alternarPresupuesto());
    this.enlaceWhatsApp = crear('a', 'boton boton--whatsapp', 'Consultar por WhatsApp');
    this.enlaceWhatsApp.target = '_blank';
    this.enlaceWhatsApp.rel = 'noopener';
    const acciones = crear('div', 'simulador-acciones');
    acciones.append(this.botonDescargar, this.botonPresupuesto, this.enlaceWhatsApp);

    const cerrar = crear('button', 'simulador-cerrar', '×');
    cerrar.type = 'button';
    cerrar.setAttribute('aria-label', 'Cerrar');
    cerrar.addEventListener('click', () => this.dialogo.close());

    const izquierda = crear('div', 'simulador-izquierda');
    izquierda.append(lienzo);
    const derecha = crear('div', 'simulador-derecha');
    derecha.append(this.titulo, this.detalle, crear('h3', '', 'Probalo sobre'), this.fondosEl, ajustes, this.ayuda, acciones);
    const cuerpo = crear('div', 'simulador-cuerpo');
    cuerpo.append(izquierda, derecha);
    this.dialogo.replaceChildren(cerrar, cuerpo);
  }

  #grupo(...hijos) {
    const grupo = crear('div', 'simulador-grupo');
    grupo.append(...hijos);
    return grupo;
  }

  #boton(texto, accion, clase = 'boton boton--borde boton--chico') {
    const boton = crear('button', clase, texto);
    boton.type = 'button';
    boton.addEventListener('click', accion);
    return boton;
  }

  async abrir(diseno) {
    this.diseno = diseno;
    this.titulo.textContent = `Diseño ${diseno.id}`;
    this.detalle.textContent = [diseno.categoria, diseno.medidaTexto].filter(Boolean).join(' · ');
    this.lienzo.lienzo.setAttribute('aria-label', `Simulación del diseño ${diseno.id} sobre un vidrio`);
    this.botonReal.hidden = !diseno.escalaReal;
    this.enlaceWhatsApp.href = this.mensajes.armarConsultaDiseno(diseno.id);
    this.#pintarBotonPresupuesto();
    this.tamano.value = '100';
    if (!this.dialogo.open) this.dialogo.showModal();
    await this.#elegirFondo(this.fondoActual, false);
  }

  async #elegirFondo(n, conservar = true) {
    this.fondoActual = n;
    const fondo = this.fondos[n];
    this.fondoBotones.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
    this.altoVidrio.value = fondo.altoVidrioCm;
    if (!conservar) this.tamano.value = '100';
    await this.lienzo.mostrar(fondo, this.diseno, { conservarUbicacion: conservar });
  }

  #descargar() {
    const copia = this.lienzo.descargable('Simulación · Grafipack');
    copia.toBlob((blob) => {
      const enlace = document.createElement('a');
      enlace.href = URL.createObjectURL(blob);
      enlace.download = `Muestra-${this.diseno.id}.png`;
      enlace.click();
      setTimeout(() => URL.revokeObjectURL(enlace.href), 2000);
    }, 'image/png');
  }

  #idPresupuesto() {
    return `esmerilado-${this.diseno.id}`;
  }

  #pintarBotonPresupuesto() {
    const esta = this.carrito.contiene(this.#idPresupuesto());
    this.botonPresupuesto.textContent = esta ? 'Agregado al presupuesto ✓ (quitar)' : 'Agregar al presupuesto';
  }

  #alternarPresupuesto() {
    const id = this.#idPresupuesto();
    if (this.carrito.contiene(id)) {
      this.carrito.quitar(id);
    } else {
      this.carrito.agregar({ id, nombre: `Vinilo esmerilado – diseño ${this.diseno.id}`, precio: null });
      this.carrito.actualizar(id, { notas: `Diseño ${this.diseno.id} del catálogo de esmerilados` });
    }
    this.#pintarBotonPresupuesto();
  }
}
