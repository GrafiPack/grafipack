/** Muestra la lista de materiales (objetos Material) en una tabla. */
export class PantallaMateriales {
  constructor(cuerpoTabla, repositorio) {
    this.cuerpo = cuerpoTabla;
    this.repositorio = repositorio;
  }

  async iniciar() {
    const materiales = await this.repositorio.listar();
    const filas = materiales.map((m) => {
      const fila = document.createElement('tr');
      for (const dato of [m.nombre, m.tipo, m.anchoRollo, m.interiorExterior, m.duracionEstimada]) {
        const celda = document.createElement('td');
        celda.textContent = dato;
        fila.appendChild(celda);
      }
      return fila;
    });
    this.cuerpo.replaceChildren(...filas);
  }
}
