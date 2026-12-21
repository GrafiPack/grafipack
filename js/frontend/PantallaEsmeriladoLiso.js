import { ConsultaEsmeriladoLiso } from '../core/ConsultaEsmeriladoLiso.js';

/** Página del esmerilado liso: ancho del rollo, metros y fotos. Solo presentación. */
export class PantallaEsmeriladoLiso {
  constructor({ formulario, anchos, errores, carrito, destino }) {
    this.formulario = formulario;
    this.contenedorAnchos = anchos;
    this.errores = errores;
    this.carrito = carrito;
    this.destino = destino;
  }

  /** Galería: al tocar una miniatura se muestra esa foto en grande. */
  activarGaleria(galeria, visor) {
    const botones = [...galeria.querySelectorAll('.liso__mini')];
    botones.forEach((b) =>
      b.addEventListener('click', () => {
        visor.src = b.dataset.src;
        visor.alt = b.dataset.alt;
        botones.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      })
    );
  }

  iniciar(anchos) {
    this.consulta = new ConsultaEsmeriladoLiso(anchos);
    this.contenedorAnchos.replaceChildren(...anchos.map((a, i) => this.#opcion(a, i === 0)));
    this.formulario.addEventListener('submit', (e) => {
      e.preventDefault();
      this.#enviar();
    });
  }

  #opcion(ancho, marcado) {
    const etiqueta = document.createElement('label');
    etiqueta.className = 'opcion-ancho';
    const radio = document.createElement('input');
    Object.assign(radio, { type: 'radio', name: 'ancho', value: ancho, checked: marcado });
    radio.addEventListener('change', () => (this.consulta.ancho = ancho));
    const texto = document.createElement('span');
    texto.textContent = `${ancho} cm`;
    etiqueta.append(radio, texto);
    return etiqueta;
  }

  #enviar() {
    this.consulta.metros = this.formulario.elements.metros.value;
    const { valido, errores } = this.consulta.validar();
    this.errores.replaceChildren(...errores.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
    if (!valido) return;
    const id = ConsultaEsmeriladoLiso.ID;
    if (!this.carrito.contiene(id)) this.carrito.agregar({ id, nombre: ConsultaEsmeriladoLiso.NOMBRE, precio: null });
    this.carrito.actualizar(id, { cantidad: this.consulta.cantidad, medidas: this.consulta.medidas });
    location.href = this.destino;
  }
}
