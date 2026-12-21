import { UbicacionDiseno } from '../core/UbicacionDiseno.js';

function cargarImagen(ruta) {
  return new Promise((ok, mal) => {
    const imagen = new Image();
    imagen.onload = () => ok(imagen);
    imagen.onerror = () => mal(new Error(`No se pudo cargar ${ruta}`));
    imagen.src = ruta;
  });
}

/**
 * Dibuja en un <canvas> el diseño sobre el vidrio de una foto: el vidrio queda esmerilado
 * (borroso y blanquecino) y el diseño queda calado, es decir transparente. Solo presentación.
 */
export class LienzoSimulacion {
  constructor(lienzo) {
    this.lienzo = lienzo;
    this.contexto = lienzo.getContext('2d');
    this.ubicacion = new UbicacionDiseno();
    this.fondo = null;       // datos del fondo (zona de vidrio)
    this.diseno = null;      // DisenoEsmerilado
    this.invertido = false;  // true: el negro del dibujo es lo calado
    this.fotos = new Map();
    this.esmerilados = new Map();
    this.pendiente = 0;
    this.oyentes = [];
    this.#activarArrastre();
  }

  /** Avisa cada vez que cambia lo que se ve (mover, escalar, invertir, cambiar de foto). */
  alCambiar(funcion) {
    this.oyentes.push(funcion);
  }

  async mostrar(fondo, diseno, { conservarUbicacion = false, invertido = null } = {}) {
    if (!conservarUbicacion) this.ubicacion.reiniciar();
    this.fondo = fondo;
    if (this.diseno?.id !== diseno.id) this.invertido = !diseno.campo;
    this.diseno = diseno;
    if (invertido !== null) this.invertido = invertido;
    this.foto = await this.#foto(fondo.archivo);
    this.dibujoImagen = await this.#foto(diseno.imagen);
    this.dibujar();
  }

  async #foto(ruta) {
    if (!this.fotos.has(ruta)) this.fotos.set(ruta, await cargarImagen(ruta));
    return this.fotos.get(ruta);
  }

  /** Alto, en píxeles de la foto, que ocupa el diseño con la ubicación actual. */
  get escalaBase() {
    return UbicacionDiseno.escalaBase(this.dibujoImagen.naturalWidth, this.dibujoImagen.naturalHeight, this.fondo.ancho, this.fondo.alto);
  }

  alternarInversion() {
    this.invertido = !this.invertido;
    this.dibujar();
  }

  aplicarTamanoReal(altoVidrioCm) {
    this.ubicacion.escalaParaTamanoReal({
      altoDisenoCm: this.diseno.altoCm,
      altoVidrioCm,
      altoVidrioPx: this.fondo.alto,
      altoDisenoPx: this.dibujoImagen.naturalHeight,
      escalaBase: this.escalaBase
    });
    this.dibujar();
  }

  #capa() {
    const capa = document.createElement('canvas');
    capa.width = this.fondo.ancho;
    capa.height = this.fondo.alto;
    return capa;
  }

  /** Vidrio esmerilado de la foto actual: borroso y blanquecino (se guarda, no cambia al mover el diseño). */
  #vidrioEsmerilado() {
    if (!this.esmerilados.has(this.fondo.id)) {
      const { x, y, ancho, alto } = this.fondo;
      const capa = this.#capa();
      const c = capa.getContext('2d');
      c.filter = 'blur(12px)';
      c.drawImage(this.foto, x - 40, y - 40, ancho + 80, alto + 80, -40, -40, ancho + 80, alto + 80);
      c.filter = 'none';
      c.fillStyle = 'rgba(255,255,255,.58)';
      c.fillRect(0, 0, ancho, alto);
      this.esmerilados.set(this.fondo.id, capa);
    }
    return this.esmerilados.get(this.fondo.id);
  }

  dibujar() {
    if (!this.fondo || !this.dibujoImagen) return;
    cancelAnimationFrame(this.pendiente);
    this.pendiente = requestAnimationFrame(() => this.#pintar());
  }

  #pintar() {
    const { x, y, ancho, alto } = this.fondo;
    const dibujo = this.dibujoImagen;
    this.lienzo.width = this.foto.naturalWidth;
    this.lienzo.height = this.foto.naturalHeight;
    this.contexto.drawImage(this.foto, 0, 0);

    const k = this.escalaBase * this.ubicacion.escala;
    const w = dibujo.naturalWidth * k;
    const h = dibujo.naturalHeight * k;
    const ox = (ancho - w) / 2 + this.ubicacion.dx;
    const oy = (alto - h) / 2 + this.ubicacion.dy;

    // Calado: lo que se ve a través del vidrio (transparente).
    const calado = this.#capa();
    const cc = calado.getContext('2d');
    if (this.invertido) {
      cc.drawImage(dibujo, ox, oy, w, h);
    } else {
      cc.fillStyle = '#000';
      cc.fillRect(ox, oy, w, h);
      cc.globalCompositeOperation = 'destination-out';
      cc.drawImage(dibujo, ox, oy, w, h);
    }
    // Esmerilado = todo el vidrio menos lo calado.
    const mascara = this.#capa();
    const mc = mascara.getContext('2d');
    mc.fillStyle = '#000';
    mc.fillRect(0, 0, ancho, alto);
    mc.globalCompositeOperation = 'destination-out';
    mc.drawImage(calado, 0, 0);

    const vidrio = this.#capa();
    const vc = vidrio.getContext('2d');
    vc.drawImage(this.#vidrioEsmerilado(), 0, 0);
    vc.globalCompositeOperation = 'destination-in';
    vc.drawImage(mascara, 0, 0);
    this.contexto.drawImage(vidrio, x, y);
    this.oyentes.forEach((f) => f());
  }

  /** Imagen final para descargar: la simulación con una marca discreta en una esquina. */
  descargable(texto) {
    const copia = document.createElement('canvas');
    copia.width = this.lienzo.width;
    copia.height = this.lienzo.height;
    const c = copia.getContext('2d');
    c.drawImage(this.lienzo, 0, 0);
    const tam = Math.max(14, Math.round(copia.width / 55));
    c.font = `600 ${tam}px system-ui, sans-serif`;
    const ancho = c.measureText(texto).width + tam;
    c.fillStyle = 'rgba(255,255,255,.8)';
    c.fillRect(0, copia.height - tam * 2, ancho, tam * 2);
    c.fillStyle = '#333';
    c.textBaseline = 'middle';
    c.fillText(texto, tam / 2, copia.height - tam);
    return copia;
  }

  /** Arrastrar con el mouse o el dedo mueve el diseño sobre el vidrio. */
  #activarArrastre() {
    let agarre = null;
    this.lienzo.addEventListener('pointerdown', (e) => {
      this.lienzo.setPointerCapture(e.pointerId);
      agarre = { x: e.clientX, y: e.clientY, dx: this.ubicacion.dx, dy: this.ubicacion.dy };
    });
    this.lienzo.addEventListener('pointermove', (e) => {
      if (!agarre) return;
      const r = this.lienzo.getBoundingClientRect();
      const escalaPantalla = r.width / this.lienzo.width;
      this.ubicacion.dx = agarre.dx + (e.clientX - agarre.x) / escalaPantalla;
      this.ubicacion.dy = agarre.dy + (e.clientY - agarre.y) / escalaPantalla;
      this.dibujar();
    });
    const soltar = () => { agarre = null; };
    this.lienzo.addEventListener('pointerup', soltar);
    this.lienzo.addEventListener('pointercancel', soltar);
  }
}
