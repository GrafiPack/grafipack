import { CalculadoraTamanoImpresion } from '../core/CalculadoraTamanoImpresion.js';
import { LectorMedidaImagen } from '../core/LectorMedidaImagen.js';

const TEXTO_NIVEL = {
  buena: 'Se va a ver bien para este uso.',
  regular: 'Calidad justa para este uso: de cerca se puede notar. Mejor si se mira de lejos.',
  baja: 'Se va a ver pixelada. Conviene una imagen más grande o una medida menor.'
};

function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

const fmt = (n) => n.toLocaleString('es-AR', { maximumFractionDigits: 1 });

/**
 * Pantalla de "tamaño de impresión". La imagen se abre solo en el navegador:
 * no se envía a ningún servidor. La medida se lee del encabezado del archivo (al instante)
 * y la vista previa se arma aparte, en tamaño chico, para que una imagen enorme no cuelgue la página.
 */
export class PantallaTamanoImpresion {
  constructor(raiz, configuracion) {
    this.raiz = raiz;
    this.calidades = configuracion.calidades;
    this.entrada = raiz.querySelector('input[type="file"]');
    this.nombre = raiz.querySelector('[data-nombre]');
    this.error = raiz.querySelector('[data-error]');
    this.contenido = raiz.querySelector('[data-contenido]');
    this.vectorial = raiz.querySelector('[data-vectorial]');
    this.vista = raiz.querySelector('canvas');
    this.textoVista = raiz.querySelector('[data-vista-texto]');
    this.numeroArchivo = 0; // para ignorar vistas previas de archivos anteriores
    this.datos = raiz.querySelector('[data-datos]');
    this.usos = raiz.querySelector('[data-usos]');
    this.resultadoUso = raiz.querySelector('[data-resultado-uso]');
    this.cajaMedida = raiz.querySelector('[data-medida-deseada]');
    this.zonaSubir = raiz.querySelector('.ti-subir');
    this.usoElegido = null;
    this.medida = raiz.querySelector('input[name="ancho-deseado"]');
    this.respuestaMedida = raiz.querySelector('[data-respuesta-medida]');
    this.calculadora = null;
  }

  iniciar() {
    this.entrada.addEventListener('change', () => this.procesar(this.entrada.files[0]));
    this.medida.addEventListener('input', () => this.mostrarMedidaDeseada());

    // Arrastrar la imagen sobre la zona de carga.
    for (const evento of ['dragenter', 'dragover']) {
      this.zonaSubir.addEventListener(evento, (e) => {
        e.preventDefault();
        this.zonaSubir.classList.add('ti-arrastrando');
      });
    }
    this.zonaSubir.addEventListener('dragleave', () => this.zonaSubir.classList.remove('ti-arrastrando'));
    this.zonaSubir.addEventListener('drop', (e) => {
      e.preventDefault();
      this.zonaSubir.classList.remove('ti-arrastrando');
      this.procesar(e.dataTransfer?.files?.[0]);
    });

    // Pegar una imagen copiada (Ctrl+V), por ejemplo una captura.
    document.addEventListener('paste', (e) => {
      const archivo = [...(e.clipboardData?.files ?? [])].find((a) => a.type.startsWith('image/'));
      if (archivo) this.procesar(archivo);
    });
  }

  async procesar(archivo) {
    this.limpiar();
    if (!archivo) return;
    if (LectorMedidaImagen.esVectorial(archivo)) {
      this.nombre.textContent = archivo.name;
      this.vectorial.hidden = false;
      return;
    }
    if (!archivo.type.startsWith('image/')) {
      this.error.textContent = 'El archivo no es una imagen que el navegador pueda leer (probá con JPG o PNG).';
      return;
    }

    const numero = ++this.numeroArchivo;
    this.nombre.textContent = archivo.name;
    const medida = (await LectorMedidaImagen.leer(archivo)) ?? (await this.medirAbriendo(archivo));
    if (numero !== this.numeroArchivo) return; // ya eligió otra imagen
    if (!medida) {
      this.nombre.textContent = 'Todavía no elegiste ninguna imagen';
      this.error.textContent = 'No se pudo leer la imagen. Probá con un JPG o PNG.';
      return;
    }

    this.calculadora = new CalculadoraTamanoImpresion({ anchoPx: medida.ancho, altoPx: medida.alto });
    this.contenido.hidden = false;
    this.mostrar(medida.ancho, medida.alto);
    this.dibujarVista(archivo, medida, numero);
  }

  /** Plan B para formatos que el lector de encabezados no conoce: abre la imagen y mide. */
  async medirAbriendo(archivo) {
    const url = URL.createObjectURL(archivo);
    try {
      const imagen = await new Promise((resolver, rechazar) => {
        const i = new Image();
        i.onload = () => resolver(i);
        i.onerror = rechazar;
        i.src = url;
      });
      return { ancho: imagen.naturalWidth, alto: imagen.naturalHeight };
    } catch {
      return null;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  /** Vista previa chica: el navegador la reduce al leerla, sin cargar la imagen entera en pantalla. */
  async dibujarVista(archivo, medida, numero) {
    const LADO = 480;
    try {
      const opciones = medida.ancho >= medida.alto ? { resizeWidth: LADO } : { resizeHeight: LADO };
      const imagen = await createImageBitmap(archivo, { ...opciones, resizeQuality: 'medium' });
      if (numero !== this.numeroArchivo) {
        imagen.close();
        return;
      }
      this.vista.width = imagen.width;
      this.vista.height = imagen.height;
      this.vista.getContext('2d').drawImage(imagen, 0, 0);
      imagen.close();
      this.vista.hidden = false;
      this.textoVista.hidden = true;
    } catch {
      if (numero === this.numeroArchivo) this.textoVista.textContent = 'No se pudo armar la vista previa, pero la medida está calculada.';
    }
  }

  mostrar(ancho, alto) {
    const datos = crear('strong', '', `Tu imagen mide ${ancho.toLocaleString('es-AR')} × ${alto.toLocaleString('es-AR')} píxeles.`);
    this.datos.replaceChildren(datos, ' Elegí qué vas a imprimir y te decimos hasta qué medida se ve bien.');

    this.usos.replaceChildren(
      ...this.calidades.map((calidad) => {
        const boton = crear('button', 'ti-uso-boton', calidad.nombre);
        boton.type = 'button';
        boton.setAttribute('aria-pressed', 'false');
        boton.addEventListener('click', () => this.elegirUso(calidad));
        return boton;
      })
    );
    this.resultadoUso.replaceChildren();
    this.cajaMedida.hidden = true;
  }

  /** Muestra la medida máxima para el tipo de impresión elegido. */
  elegirUso(calidad) {
    this.usoElegido = calidad;
    this.usos.querySelectorAll('button').forEach((b, i) => {
      b.setAttribute('aria-pressed', String(this.calidades[i] === calidad));
    });

    const m = this.calculadora.medidaMaxima(calidad.dpi);
    const tarjeta = crear('div', 'ti-tarjeta');
    tarjeta.append(
      crear('h3', '', calidad.nombre),
      crear('p', 'ti-uso', calidad.uso),
      crear('p', 'ti-medida', `${fmt(m.ancho)} × ${fmt(m.alto)} cm`),
      crear('p', 'ti-detalle', `Medida máxima recomendada, a ${calidad.dpi} dpi.`)
    );
    if (calidad.dpiMinimo) {
      const l = this.calculadora.medidaMaxima(calidad.dpiMinimo);
      tarjeta.append(crear('p', 'ti-detalle', `Si se mira de bastante lejos, hasta ${fmt(l.ancho)} × ${fmt(l.alto)} cm (a ${calidad.dpiMinimo} dpi).`));
    }
    this.resultadoUso.replaceChildren(tarjeta);
    this.cajaMedida.hidden = false;
    this.mostrarMedidaDeseada();
  }

  /** "¿Y si la quiero de tal ancho?": dice cuánto mide de alto y qué calidad queda para el uso elegido. */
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
    const nivel = CalculadoraTamanoImpresion.valorarPara(r.dpi, this.usoElegido);
    this.respuestaMedida.replaceChildren(
      crear('p', 'ti-dato', `A ${fmt(r.ancho)} cm de ancho, el alto es de ${fmt(r.alto)} cm.`),
      crear('p', `ti-nivel ti-nivel--${nivel}`, `${TEXTO_NIVEL[nivel]} (${Math.round(r.dpi)} dpi)`)
    );
  }

  limpiar() {
    this.numeroArchivo++;
    this.vectorial.hidden = true;
    this.vista.hidden = true;
    this.textoVista.hidden = false;
    this.textoVista.textContent = 'Preparando la vista previa…';
    this.contenido.hidden = true;
    this.error.textContent = '';
    this.nombre.textContent = 'Todavía no elegiste ninguna imagen';
    this.medida.value = '';
    this.calculadora = null;
    this.usoElegido = null;
  }
}
