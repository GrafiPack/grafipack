import { CalculadoraTamanoImpresion } from '../core/CalculadoraTamanoImpresion.js';

/**
 * Pantalla de "tamaño de impresión". La imagen se abre solo en el navegador
 * (URL temporal local): no se envía a ningún servidor.
 */
export class PantallaTamanoImpresion {
  constructor(raiz, configuracion) {
    this.raiz = raiz;
    this.dpis = configuracion.dpi;
    this.entrada = raiz.querySelector('input[type="file"]');
    this.vista = raiz.querySelector('img');
    this.resultado = raiz.querySelector('[data-resultado]');
  }

  iniciar() {
    this.entrada.addEventListener('change', () => this.alElegirArchivo());
  }

  async alElegirArchivo() {
    const archivo = this.entrada.files[0];
    this.limpiar();
    if (!archivo) return;
    if (!archivo.type.startsWith('image/')) {
      this.resultado.textContent = 'El archivo no es una imagen que el navegador pueda leer (probá con JPG o PNG).';
      return;
    }

    const url = URL.createObjectURL(archivo);
    try {
      const imagen = await this.cargar(url);
      const calculadora = new CalculadoraTamanoImpresion({
        anchoPx: imagen.naturalWidth,
        altoPx: imagen.naturalHeight,
      });
      this.vista.src = url;
      this.vista.hidden = false;
      this.mostrar(calculadora, imagen);
    } catch {
      URL.revokeObjectURL(url);
      this.resultado.textContent = 'No se pudo leer la imagen. Probá con un JPG o PNG.';
    }
  }

  cargar(url) {
    return new Promise((resolver, rechazar) => {
      const imagen = new Image();
      imagen.onload = () => resolver(imagen);
      imagen.onerror = rechazar;
      imagen.src = url;
    });
  }

  mostrar(calculadora, imagen) {
    const fmt = (n) => n.toLocaleString('es-AR', { maximumFractionDigits: 1 });
    const lineas = [`La imagen mide ${imagen.naturalWidth} × ${imagen.naturalHeight} píxeles.`];
    for (const dpi of this.dpis) {
      const m = calculadora.medidaMaxima(dpi);
      lineas.push(`A ${dpi} dpi: hasta ${fmt(m.ancho)} × ${fmt(m.alto)} cm.`);
    }
    this.resultado.replaceChildren(
      ...lineas.map((texto) => Object.assign(document.createElement('p'), { textContent: texto })),
    );
  }

  limpiar() {
    if (this.vista.src) URL.revokeObjectURL(this.vista.src);
    this.vista.removeAttribute('src');
    this.vista.hidden = true;
    this.resultado.textContent = '';
  }
}
