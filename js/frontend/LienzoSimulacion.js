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
    const d = this.#dibujoGirado();
    return UbicacionDiseno.escalaBase(d.naturalWidth, d.naturalHeight, this.fondo.ancho, this.fondo.alto);
  }

  alternarInversion() {
    this.invertido = !this.invertido;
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
    const dibujo = this.#dibujoGirado();
    this.lienzo.width = this.foto.naturalWidth;
    this.lienzo.height = this.foto.naturalHeight;
    this.contexto.drawImage(this.foto, 0, 0);

    // Calado: lo que se ve a través del vidrio (transparente).
    const calado = this.#capa();
    const cc = calado.getContext('2d');
    if (this.ubicacion.repetir > 0) this.#dibujarMosaico(cc, dibujo, ancho, alto);
    else if (this.ubicacion.guarda !== null) this.#dibujarGuardas(cc, dibujo, ancho, alto);
    else if (this.ubicacion.esquinas !== null) this.#dibujarEsquinas(cc, dibujo, ancho, alto);
    else this.#dibujarSuelto(cc, dibujo, ancho, alto);
    // Esmerilado = todo el vidrio menos lo calado (o solo el dibujo, si se pide el dibujo esmerilado).
    const mascara = this.#capa();
    const mc = mascara.getContext('2d');
    if (this.#dibujoEsmerilado()) {
      mc.drawImage(calado, 0, 0);
    } else {
      mc.fillStyle = '#000';
      mc.fillRect(0, 0, ancho, alto);
      mc.globalCompositeOperation = 'destination-out';
      mc.drawImage(calado, 0, 0);
    }

    const vidrio = this.#capa();
    const vc = vidrio.getContext('2d');
    vc.drawImage(this.#vidrioEsmerilado(), 0, 0);
    vc.globalCompositeOperation = 'destination-in';
    vc.drawImage(mascara, 0, 0);
    this.contexto.drawImage(vidrio, x, y);
    this.oyentes.forEach((f) => f());
  }

  /** El dibujo con los giros de 90° pedidos; si no hay giro, el original. */
  #dibujoGirado() {
    const giro = this.ubicacion.giro || 0;
    const origen = this.dibujoImagen;
    if (!giro) return origen;
    if (this.girado?.origen === origen && this.girado.giro === giro) return this.girado.lienzo;
    const impar = giro % 2 === 1;
    const c = document.createElement('canvas');
    c.width = impar ? origen.naturalHeight : origen.naturalWidth;
    c.height = impar ? origen.naturalWidth : origen.naturalHeight;
    const g = c.getContext('2d');
    g.translate(c.width / 2, c.height / 2);
    g.rotate((giro * Math.PI) / 2);
    g.drawImage(origen, -origen.naturalWidth / 2, -origen.naturalHeight / 2);
    c.naturalWidth = c.width;
    c.naturalHeight = c.height;
    this.girado = { origen, giro, lienzo: c };
    return c;
  }

  /** Invertido en un diseño normal: solo el dibujo queda esmerilado y el resto del vidrio, transparente. */
  #dibujoEsmerilado() {
    return !this.invertido && !this.diseno?.campo;
  }

  /** Posición y tamaño del diseño suelto, en píxeles de la foto. */
  #posicion(dibujo, ancho, alto) {
    const k = this.escalaBase * this.ubicacion.escala;
    const w = dibujo.naturalWidth * k;
    const h = dibujo.naturalHeight * k;
    return [(ancho - w) / 2 + this.ubicacion.dx, (alto - h) / 2 + this.ubicacion.dy, w, h];
  }

  /** Marca en cc la parte calada del diseño (el negro del dibujo, o el campo con huecos). */
  #dibujarCalado(cc, dibujo, ox, oy, w, h) {
    if (this.invertido || this.#dibujoEsmerilado()) {
      cc.drawImage(dibujo, ox, oy, w, h);
    } else {
      cc.save();
      cc.globalCompositeOperation = 'source-over';
      cc.fillStyle = '#000';
      cc.fillRect(ox, oy, w, h);
      cc.globalCompositeOperation = 'destination-out';
      cc.drawImage(dibujo, ox, oy, w, h);
      cc.restore();
    }
  }

  /** Módulo repetido uno al lado del otro: en fila, en columna o cubriendo todo el vidrio, centrado. */
  #dibujarMosaico(cc, dibujo, ancho, alto) {
    const nw = dibujo.naturalWidth;
    const nh = dibujo.naturalHeight;
    const k = ((Math.min(ancho, alto) * 0.3) / Math.max(nw, nh)) * this.ubicacion.escala;
    const w = nw * k;
    const h = nh * k;
    const modo = this.ubicacion.repetir;
    const ox = ancho / 2 - w / 2 + this.ubicacion.dx;
    const oy = alto / 2 - h / 2 + this.ubicacion.dy;
    const colsMax = modo === 2 ? 0 : Math.ceil(ancho / w) + 1;
    const filasMax = modo === 1 ? 0 : Math.ceil(alto / h) + 1;
    for (let f = -filasMax; f <= filasMax; f++) {
      for (let c = -colsMax; c <= colsMax; c++) {
        this.#dibujarCalado(cc, dibujo, ox + c * w, oy + f * h, w, h);
      }
    }
  }

  /** Guarda pegada a un borde del vidrio (o a dos bordes opuestos): se acomoda a lo largo del borde y gira si hace falta. */
  #dibujarGuardas(cc, dibujo, ancho, alto) {
    const g = this.ubicacion.guarda;
    const nw = dibujo.naturalWidth;
    const nh = dibujo.naturalHeight;
    const bordes = [[0], [1], [2], [3], [0, 1], [2, 3]][g];
    const margen = Math.min(ancho, alto) * 0.02;
    const { dx, dy, escala } = this.ubicacion;
    for (const [i, borde] of bordes.entries()) {
      const horizontal = borde < 2;                       // arriba / abajo
      const largoBorde = horizontal ? ancho : alto;
      const k = ((largoBorde * 0.92) / Math.max(nw, nh)) * escala;
      const w = nw * k;
      const h = nh * k;
      const rotar = horizontal !== (nw >= nh);            // la tira es larga en el otro sentido: se gira 90°
      const pantW = rotar ? h : w;
      const pantH = rotar ? w : h;
      const signo = i === 1 ? -1 : 1;                     // el segundo lado se mueve en espejo
      const cx = borde === 2 ? margen + pantW / 2 : borde === 3 ? ancho - margen - pantW / 2 : ancho / 2 + dx * signo;
      const cy = borde === 0 ? margen + pantH / 2 : borde === 1 ? alto - margen - pantH / 2 : alto / 2 + dy * signo;
      cc.save();
      cc.translate(cx + (horizontal ? 0 : dx * signo), cy + (horizontal ? dy * signo : 0));
      if (rotar) cc.rotate(Math.PI / 2);
      if (i === 1) cc.scale(horizontal ? 1 : -1, horizontal ? -1 : 1);   // el par queda reflejado
      this.#dibujarCalado(cc, dibujo, -w / 2, -h / 2, w, h);
      cc.restore();
    }
  }

  /** Diseño suelto; si está reflejado, se da vuelta sobre su propio centro. */
  #dibujarSuelto(cc, dibujo, ancho, alto) {
    const [ox, oy, w, h] = this.#posicion(dibujo, ancho, alto);
    cc.save();
    if (this.ubicacion.reflejo) {
      cc.translate(ox + w / 2, 0);
      cc.scale(-1, 1);
      cc.translate(-(ox + w / 2), 0);
    }
    this.#dibujarCalado(cc, dibujo, ox, oy, w, h);
    cc.restore();
  }

  /** Esquinero en las esquinas elegidas: el dibujo está en su esquina de origen y se refleja en las otras. */
  #dibujarEsquinas(cc, dibujo, ancho, alto) {
    const lado = Math.min(ancho, alto);
    const k = Math.min((ancho * 0.34) / dibujo.naturalWidth, (alto * 0.34) / dibujo.naturalHeight) * this.ubicacion.escala;
    const w = dibujo.naturalWidth * k;
    const h = dibujo.naturalHeight * k;
    const margen = lado * 0.02;
    const sx = this.ubicacion.origen % 2 === 0 ? -1 : 1;   // el original está a la izquierda / abajo: se lo da vuelta sobre sí mismo
    const sy = this.ubicacion.origen < 2 ? 1 : -1;
    const esquinas = [[-1, 1], [1, 1], [-1, -1], [1, -1]];   // sup. izq., sup. der., inf. izq., inf. der.
    for (const [n, [fx, fy]] of esquinas.entries()) {
      if (!this.ubicacion.esquinas[n]) continue;
      const x0 = ancho - w - margen + this.ubicacion.dx * fx;
      const y0 = margen + this.ubicacion.dy * fy;
      cc.save();
      cc.translate(ancho / 2, alto / 2);
      cc.scale(fx, fy);                                     // lleva la pieza (pensada arriba a la derecha) a la esquina n
      cc.translate(-ancho / 2, -alto / 2);
      cc.translate(x0 + w / 2, y0 + h / 2);
      cc.scale(sx, sy);                                     // endereza el original según su esquina de origen
      cc.translate(-(x0 + w / 2), -(y0 + h / 2));
      this.#dibujarCalado(cc, dibujo, x0, y0, w, h);
      cc.restore();
    }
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
