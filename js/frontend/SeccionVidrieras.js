import { BotonAgregar } from './BotonAgregar.js';

function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

/**
 * Sección destacada "Vidrieras y vinilos": una foto grande con su descripción
 * y una tira de fotos chicas para cambiar de trabajo. Solo presentación.
 */
export class SeccionVidrieras {
  /**
   * @param {{contenedor:HTMLElement, trabajos:object[], repositorioProductos:object, carrito:object}} partes
   */
  constructor({ contenedor, trabajos, repositorioProductos, carrito }) {
    this.contenedor = contenedor;
    this.trabajos = trabajos;
    this.repositorioProductos = repositorioProductos;
    this.carrito = carrito;
    this.actual = 0;
  }

  iniciar() {
    if (this.trabajos.length === 0) {
      this.contenedor.hidden = true;
      return;
    }
    this.contenedor.hidden = false;
    this.dibujar();
  }

  dibujar() {
    const t = this.trabajos[this.actual];
    const principal = crear('div', 'vidrieras-principal');

    const foto = document.createElement('img');
    foto.src = t.portada?.grande ?? t.portada?.miniatura ?? '';
    foto.alt = t.titulo;

    const texto = crear('div', 'vidrieras-texto');
    texto.append(crear('h3', '', t.titulo), crear('p', '', t.queEs));
    if (t.comoSeHizo && !t.comoSeHizo.includes('[COMPLETAR]')) {
      const como = crear('p', 'vidrieras-como');
      como.append(crear('strong', '', 'Cómo se hizo: '), t.comoSeHizo);
      texto.append(como);
    }
    const producto = this.repositorioProductos.porTrabajo(t.id);
    if (producto) texto.append(new BotonAgregar(producto, this.carrito, 'boton').crear('Pedir algo así'));
    principal.append(foto, texto);

    const tira = crear('div', 'vidrieras-tira');
    this.trabajos.forEach((otro, i) => {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'vidrieras-miniatura';
      boton.setAttribute('aria-label', otro.titulo);
      boton.setAttribute('aria-pressed', String(i === this.actual));
      const img = document.createElement('img');
      img.src = otro.portada?.miniatura ?? '';
      img.alt = '';
      img.loading = 'lazy';
      boton.append(img);
      boton.addEventListener('click', () => {
        this.actual = i;
        this.dibujar();
      });
      tira.append(boton);
    });

    this.contenedor.querySelector('.vidrieras-cuerpo').replaceChildren(principal, tira);
  }
}
