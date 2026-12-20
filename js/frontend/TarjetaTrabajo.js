/** Arma la tarjeta de un trabajo (foto, sector, qué es). Solo presentación. */
export class TarjetaTrabajo {
  constructor(trabajo) {
    this.trabajo = trabajo;
  }

  crear() {
    const t = this.trabajo;
    const tarjeta = document.createElement('article');
    tarjeta.className = 'tarjeta-trabajo';

    const foto = document.createElement('img');
    foto.src = t.portada?.miniatura ?? '';
    foto.alt = t.esMuestra ? 'Imagen de muestra' : t.titulo;
    foto.loading = 'lazy';

    const cuerpo = document.createElement('div');
    cuerpo.className = 'cuerpo';

    const etiqueta = document.createElement('span');
    etiqueta.className = `etiqueta etiqueta--${t.sector}`;
    etiqueta.textContent = t.etiquetaSector;

    const titulo = document.createElement('h3');
    titulo.textContent = t.titulo;

    const queEs = document.createElement('p');
    queEs.textContent = t.queEs;

    cuerpo.append(etiqueta, titulo, queEs);
    tarjeta.append(foto, cuerpo);
    return tarjeta;
  }
}
