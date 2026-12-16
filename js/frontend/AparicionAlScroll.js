// Efecto suave: las tarjetas y títulos de sección aparecen con un fundido corto
// cuando entran en pantalla. No hace nada si la persona pidió menos movimiento.
export class AparicionAlScroll {
  static SELECTOR = '.tarjeta, .tarjeta-trabajo, .tarjeta-producto, .seccion-cabecera';

  constructor(raiz = document.body) {
    this.raiz = raiz;
    this.vistos = new WeakSet();
    this.observador = null;
  }

  iniciar() {
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    this.observador = new IntersectionObserver((entradas) => this.alVer(entradas), {
      rootMargin: '0px 0px -8% 0px',
      threshold: 0.05,
    });
    this.preparar(this.raiz);
    // Las tarjetas de trabajos y productos se dibujan después de cargar los datos.
    new MutationObserver(() => this.preparar(this.raiz)).observe(this.raiz, { childList: true, subtree: true });
  }

  preparar(contenedor) {
    contenedor.querySelectorAll(AparicionAlScroll.SELECTOR).forEach((el) => {
      if (this.vistos.has(el)) return;
      this.vistos.add(el);
      // Escalonado: cada tarjeta de una misma fila espera un poquito más.
      const hermanas = el.parentElement ? [...el.parentElement.children] : [];
      const lugar = Math.max(0, hermanas.indexOf(el)) % 4;
      el.style.setProperty('--demora', `${lugar * 70}ms`);
      el.classList.add('aparece');
      this.observador.observe(el);
    });
  }

  alVer(entradas) {
    entradas.forEach((entrada) => {
      if (!entrada.isIntersecting) return;
      entrada.target.classList.add('aparece--visible');
      this.observador.unobserve(entrada.target);
    });
  }
}
