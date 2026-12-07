/** Muestra las preguntas frecuentes como desplegables. */
export class PantallaPreguntas {
  constructor(contenedor, preguntas) {
    this.contenedor = contenedor;
    this.preguntas = preguntas;
  }

  iniciar() {
    const items = this.preguntas.map(({ pregunta, respuesta }) => {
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
