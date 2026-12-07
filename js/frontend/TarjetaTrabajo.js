import { BotonAgregar } from './BotonAgregar.js';

/** Arma la tarjeta de un trabajo (foto, sector, qué es). Solo presentación. */
export class TarjetaTrabajo {
  /** @param producto Producto del catálogo al que pertenece el trabajo (opcional) */
  constructor(trabajo, producto = null, carrito = null) {
    this.trabajo = trabajo;
    this.producto = producto;
    this.carrito = carrito;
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
    if (this.producto && this.carrito) {
      cuerpo.append(new BotonAgregar(this.producto, this.carrito, 'boton boton--chico').crear('Pedir algo así'));
    }
    tarjeta.append(foto, cuerpo);
    return tarjeta;
  }
}
