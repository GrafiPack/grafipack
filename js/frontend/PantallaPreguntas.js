/** Muestra las preguntas frecuentes como desplegables. */
export class PantallaPreguntas {
  constructor(contenedor, preguntas) {
    this.contenedor = contenedor;
    this.preguntas = preguntas;
  }

  iniciar() {
    // Las preguntas cuya respuesta todavía dice [COMPLETAR] no se muestran en el sitio.
    const items = this.preguntas.filter(({ respuesta }) => !respuesta.includes('[COMPLETAR')).map(({ pregunta, respuesta }) => {
      const detalle = document.createElement('details');
      const titulo = document.createElement('summary');
      titulo.textContent = pregunta;
      const cuerpo = document.createElement('p');
      cuerpo.textContent = respuesta;
      detalle.append(titulo, cuerpo);
      return detalle;
    });
    this.contenedor.replaceChildren(...items);
  }
}
