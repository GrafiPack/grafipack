import { CalculadoraTamanoImpresion } from '../core/CalculadoraTamanoImpresion.js';

const TEXTO_NIVEL = {
  excelente: 'Calidad excelente: se va a ver nítida.',
  buena: 'Buena calidad: se ve bien, ideal si se mira desde cierta distancia.',
  regular: 'Calidad justa: de cerca se puede notar que está pixelada. Mejor si se mira de lejos.',
  baja: 'Calidad baja: se va a ver pixelada. Conviene una imagen más grande o una medida menor.'
};

function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

const fmt = (n) => n.toLocaleString('es-AR', { maximumFractionDigits: 1 });

/**
 * Pantalla de "tamaño de impresión". La imagen se abre solo en el navegador
 * (URL temporal local): no se envía a ningún servidor.
 */
export class PantallaTamanoImpresion {
  constructor(raiz, configuracion) {
    this.raiz = raiz;
    this.calidades = configuracion.calidades;
    this.entrada = raiz.querySelector('input[type="file"]');
    this.nombre = raiz.querySelector('[data-nombre]');
    this.error = raiz.querySelector('[data-error]');
    this.contenido = raiz.querySelector('[data-contenido]');
    this.vista = raiz.querySelector('img');
    this.datos = raiz.querySelector('[data-datos]');
    this.tarjetas = raiz.querySelector('[data-calidades]');
    this.medida = raiz.querySelector('input[name="ancho-deseado"]');
    this.respuestaMedida = raiz.querySelector('[data-respuesta-medida]');
    this.calculadora = null;
  }

  iniciar() {
    this.entrada.addEventListener('change', () => this.alElegirArchivo());
    this.medida.addEventListener('input', () => this.mostrarMedidaDeseada());
  }

  async alElegirArchivo() {
    const archivo = this.entrada.files[0];
    this.limpiar();
    if (!archivo) return;
    if (!archivo.type.startsWith('image/')) {
      this.error.textContent = 'El archivo no es una imagen que el navegador pueda leer (probá con JPG o PNG).';
      return;
    }

    const url = URL.createObjectURL(archivo);
    try {
      const imagen = await this.cargar(url);
      this.calculadora = new CalculadoraTamanoImpresion({ anchoPx: imagen.naturalWidth, altoPx: imagen.naturalHeight });
      this.vista.src = url;
      this.nombre.textContent = archivo.name;
      this.contenido.hidden = false;
      this.mostrar(imagen);
    } catch {
      URL.revokeObjectURL(url);
      this.error.textContent = 'No se pudo leer la imagen. Probá con un JPG o PNG.';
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

  mostrar(imagen) {
    const ancho = imagen.naturalWidth;
    const alto = imagen.naturalHeight;
    const forma = ancho > alto ? 'horizontal' : ancho < alto ? 'vertical' : 'cuadrada';
    this.datos.replaceChildren(
      crear('p', 'ti-dato', `Tu imagen mide ${ancho.toLocaleString('es-AR')} × ${alto.toLocaleString('es-AR')} píxeles (${forma}).`),
      crear('p', 'va-ayuda', 'Cuantos más píxeles tiene, más grande se puede imprimir sin que se pixele.')
    );

    this.tarjetas.replaceChildren(
      ...this.calidades.map((calidad) => {
        const m = this.calculadora.medidaMaxima(calidad.dpi);
        const tarjeta = crear('div', 'ti-tarjeta');
        tarjeta.append(
          crear('h3', '', `${calidad.nombre} · ${calidad.dpi} dpi`),
          crear('p', 'ti-uso', calidad.uso),
          crear('p', 'ti-medida', `${fmt(m.ancho)} × ${fmt(m.alto)} cm`),
          crear('p', 'ti-detalle', `Ancho máximo: ${fmt(m.ancho)} cm · Alto máximo: ${fmt(m.alto)} cm`)
        );
        return tarjeta;
      })
    );
    this.mostrarMedidaDeseada();
  }

  /** "¿Y si la quiero de tal ancho?": dice cuánto mide de alto y qué calidad queda. */
  mostrarMedidaDeseada() {
    const texto = this.medida.value.replace(',', '.').trim();
    const anchoCm = Number(texto);
    const r = texto && this.calculadora ? this.calculadora.paraAncho(anchoCm) : null;
    if (!r) {
      this.respuestaMedida.replaceChildren(
        crear('p', 'va-ayuda', texto ? 'Escribí un ancho en centímetros, con números.' : 'Escribí un ancho y te decimos cómo se vería.')
      );
      return;
    }
    const nivel = CalculadoraTamanoImpresion.valorar(r.dpi);
    this.respuestaMedida.replaceChildren(
      crear('p', 'ti-dato', `A ${fmt(r.ancho)} cm de ancho, el alto es de ${fmt(r.alto)} cm.`),
      crear('p', `ti-nivel ti-nivel--${nivel}`, `${TEXTO_NIVEL[nivel]} (${Math.round(r.dpi)} dpi)`)
    );
  }

  limpiar() {
    if (this.vista.src) URL.revokeObjectURL(this.vista.src);
    this.vista.removeAttribute('src');
    this.contenido.hidden = true;
    this.error.textContent = '';
    this.nombre.textContent = 'Todavía no elegiste ninguna imagen';
    this.medida.value = '';
    this.calculadora = null;
  }
}
