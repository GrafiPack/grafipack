import { PerfilPliego } from './PerfilPliego.js';

/**
 * Lee data/config.json. No toca la pantalla.
 * La ruta es relativa a la página que la usa (todas las páginas están en la raíz).
 */
export class Configuracion {
  constructor(datos) {
    this.datos = datos;
  }

  static async cargar(ruta = 'data/config.json') {
    const respuesta = await fetch(ruta);
    if (!respuesta.ok) throw new Error(`No se pudo leer ${ruta} (${respuesta.status})`);
    return new Configuracion(await respuesta.json());
  }

  get sitio() {
    return this.datos.sitio;
  }

  get contacto() {
    return this.datos.contacto;
  }

  get calculadoraPliego() {
    return this.datos.calculadoraPliego;
  }

  /** Lista de PerfilPliego (un pliego por tipo de impresión o material). */
  get perfilesPliego() {
    return PerfilPliego.desdeConfiguracion(this.datos.calculadoraPliego);
  }

  /** Medidas de calco más comunes, agrupadas por forma (botones de la calculadora de pliego). */
  get medidasComunes() {
    return this.datos.calculadoraPliego.medidasComunes ?? [];
  }

  /** Tipos de trabajo para filtrar en Trabajos: texto y carpetas (categorías) que agrupa. */
  get tiposDeTrabajo() {
    return this.datos.trabajos?.tipos ?? [];
  }

  /** Anchos de rollo del esmerilado liso, en cm. */
  get anchosEsmeriladoLiso() {
    return this.datos.esmeriladoLiso?.anchos ?? [60, 120];
  }

  get tamanoImpresion() {
    return this.datos.tamanoImpresion;
  }

  get preguntasFrecuentes() {
    return this.datos.preguntasFrecuentes ?? [];
  }
}
