const LADO_MAXIMO = 1400;   // la foto se achica a este largo máximo para que no pese ni trabe el celular
const MINIMO = 40;          // tamaño mínimo del marco, en píxeles de la foto

function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

/**
 * Ventana para usar la foto propia: explica cómo sacarla, la achica y deja marcar el vidrio
 * arrastrando las 4 esquinas de un marco. Devuelve { dataUrl, x, y, ancho, alto, anchoVidrioCm, altoVidrioCm } o null. Solo presentación.
 */
export class MarcadorVidrio {
  constructor() {
    this.dialogo = crear('dialog', 'simulador marcador');
    this.dialogo.setAttribute('aria-label', 'Probar en mi ventana');
    document.body.append(this.dialogo);
    this.dialogo.addEventListener('close', () => this.#terminar(null));
    this.resolver = null;
    this.marco = null;
    this.foto = null;
    this.arrastre = null;
  }

  pedir() {
    return new Promise((resolver) => {
      this.resolver = resolver;
      this.#pasoFoto();
      this.dialogo.showModal();
    });
  }

  #terminar(resultado) {
    const resolver = this.resolver;
    this.resolver = null;
    if (this.dialogo.open) this.dialogo.close();
    resolver?.(resultado);
  }

  #cerrar() {
    const cerrar = crear('button', 'simulador-cerrar', '×');
    cerrar.type = 'button';
    cerrar.setAttribute('aria-label', 'Cerrar');
    cerrar.addEventListener('click', () => this.#terminar(null));
    return cerrar;
  }

  #pasoFoto() {
    const cuerpo = crear('div', 'marcador-cuerpo');
    const consejos = crear('ul', 'marcador-consejos');
    for (const t of [
      'Parate justo enfrente del vidrio, en el centro, y sostené el celular derecho, sin inclinarlo.',
      'Poné el celular a la altura de la mitad del vidrio.',
      'Que se vea el vidrio entero, con un poco de marco alrededor.',
      'Mejor con luz de día y sin cortinas tapando.'
    ]) consejos.append(crear('li', '', t));

    const entrada = crear('input');
    entrada.type = 'file';
    entrada.accept = 'image/*';
    entrada.hidden = true;
    entrada.addEventListener('change', () => { if (entrada.files[0]) this.#cargar(entrada.files[0]); });
    const elegir = crear('button', 'boton', 'Sacar o elegir una foto');
    elegir.type = 'button';
    elegir.addEventListener('click', () => entrada.click());

    cuerpo.append(
      crear('h2', '', 'Probá el diseño en tu ventana'),
      crear('p', 'marcador-aviso', 'Sacá la foto lo más de frente que puedas. Si la foto sale de costado o torcida, el diseño se va a ver deformado.'),
      consejos, elegir, entrada,
      crear('p', 'simulador-ayuda', 'La foto queda en tu celular o computadora: no se sube a ningún lado. La vas a poder mandar por WhatsApp junto con tu presupuesto.')
    );
    this.dialogo.replaceChildren(this.#cerrar(), cuerpo);
  }

  async #cargar(archivo) {
    const url = URL.createObjectURL(archivo);
    try {
      const imagen = await new Promise((ok, mal) => {
        const i = new Image();
        i.onload = () => ok(i);
        i.onerror = () => mal(new Error('No se pudo leer la foto'));
        i.src = url;
      });
      const k = Math.min(1, LADO_MAXIMO / Math.max(imagen.naturalWidth, imagen.naturalHeight));
      this.foto = document.createElement('canvas');
      this.foto.width = Math.round(imagen.naturalWidth * k);
      this.foto.height = Math.round(imagen.naturalHeight * k);
      this.foto.getContext('2d').drawImage(imagen, 0, 0, this.foto.width, this.foto.height);
    } catch {
      this.#pasoFoto();
      this.dialogo.querySelector('.marcador-cuerpo').append(crear('p', 'marcador-error', 'No pudimos abrir esa foto. Probá con otra.'));
      return;
    } finally {
      URL.revokeObjectURL(url);
    }
    const { width: w, height: h } = this.foto;
    this.marco = { x0: w * 0.2, y0: h * 0.12, x1: w * 0.8, y1: h * 0.88 };
    this.#pasoMarco();
  }

  #pasoMarco() {
    this.lienzo = crear('canvas', 'marcador-lienzo');
    this.lienzo.width = this.foto.width;
    this.lienzo.height = this.foto.height;
    this.lienzo.addEventListener('pointerdown', (e) => this.#empezar(e));
    this.lienzo.addEventListener('pointermove', (e) => this.#mover(e));
    this.lienzo.addEventListener('pointerup', () => { this.arrastre = null; });
    this.lienzo.addEventListener('pointercancel', () => { this.arrastre = null; });

    // Medidas escritas sobre las líneas del marco: ancho arriba, alto al costado.
    this.inAncho = this.#casillaMedida('Ancho del vidrio en centímetros', 'ancho');
    this.inAlto = this.#casillaMedida('Alto del vidrio en centímetros', 'alto');
    for (const { entrada } of [this.inAncho, this.inAlto]) {
      entrada.addEventListener('input', () => { this.error.textContent = ''; this.avisado = false; });
    }
    this.avisado = false;
    this.caja = crear('div', 'marcador-caja');
    this.caja.append(this.lienzo, this.inAncho.etiqueta, this.inAlto.etiqueta);

    const usar = crear('button', 'boton', 'Usar esta foto');
    usar.type = 'button';
    usar.addEventListener('click', () => this.#confirmar());
    const otra = crear('button', 'boton boton--borde', 'Elegir otra foto');
    otra.type = 'button';
    otra.addEventListener('click', () => this.#pasoFoto());
    this.error = crear('p', 'marcador-error');

    const acciones = crear('div', 'simulador-acciones');
    acciones.append(usar, otra);
    const cuerpo = crear('div', 'marcador-cuerpo');
    cuerpo.append(
      crear('h2', '', 'Marcá tu vidrio'),
      crear('p', 'simulador-ayuda', '1) Arrastrá las 4 esquinas del marco naranja hasta que quede justo sobre el vidrio (sin el marco de la ventana).'),
      crear('p', 'simulador-ayuda', '2) Escribí el ancho (arriba) y el alto (al costado) del vidrio en centímetros, sobre las líneas del marco. Medilo con una cinta.'),
      this.caja, this.error, acciones
    );
    this.dialogo.replaceChildren(this.#cerrar(), cuerpo);
    this.#pintar();
  }

  #casillaMedida(nombre, clase) {
    const etiqueta = crear('label', `marcador-medida marcador-medida--${clase}`);
    const entrada = crear('input');
    entrada.type = 'number';
    entrada.inputMode = 'decimal';
    entrada.min = '20';
    entrada.max = '500';
    entrada.setAttribute('aria-label', nombre);
    etiqueta.title = nombre;
    etiqueta.append(entrada, 'cm');
    return { etiqueta, entrada };
  }

  /** Pone las casillas de medida sobre la línea de arriba y la del costado del marco. */
  #ubicarMedidas() {
    const { x0, y0, x1, y1 } = this.marco;
    const { width: W, height: H } = this.foto;
    const entre = (v, a, b) => Math.min(Math.max(v, a), b);
    Object.assign(this.inAncho.etiqueta.style, { left: `${entre(((x0 + x1) / 2 / W) * 100, 12, 88)}%`, top: `${entre((y0 / H) * 100, 3, 97)}%` });
    Object.assign(this.inAlto.etiqueta.style, { left: `${entre((x0 / W) * 100, 9, 91)}%`, top: `${entre(((y0 + y1) / 2 / H) * 100, 6, 94)}%` });
  }

  #pintar() {
    this.#ubicarMedidas();
    const c = this.lienzo.getContext('2d');
    const { x0, y0, x1, y1 } = this.marco;
    const k = this.lienzo.width / (this.lienzo.clientWidth || this.lienzo.width);
    c.clearRect(0, 0, this.lienzo.width, this.lienzo.height);
    c.drawImage(this.foto, 0, 0);
    c.fillStyle = 'rgba(0,0,0,.45)';
    c.fillRect(0, 0, this.lienzo.width, this.lienzo.height);
    c.save();
    c.beginPath();
    c.rect(x0, y0, x1 - x0, y1 - y0);
    c.clip();
    c.drawImage(this.foto, 0, 0);
    c.restore();
    c.lineWidth = 2 * k;
    c.strokeStyle = '#f97316';
    c.strokeRect(x0, y0, x1 - x0, y1 - y0);
    for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) {
      c.beginPath();
      c.arc(x, y, 7 * k, 0, Math.PI * 2);
      c.fillStyle = '#fff';
      c.fill();
      c.stroke();
    }
  }

  /** Posición del puntero en píxeles de la foto. */
  #punto(e) {
    const r = this.lienzo.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * this.lienzo.width) / r.width, y: ((e.clientY - r.top) * this.lienzo.height) / r.height, k: this.lienzo.width / r.width };
  }

  #empezar(e) {
    const p = this.#punto(e);
    const { x0, y0, x1, y1 } = this.marco;
    const esquinas = [[x0, y0, 'x0', 'y0'], [x1, y0, 'x1', 'y0'], [x0, y1, 'x0', 'y1'], [x1, y1, 'x1', 'y1']];
    const cerca = esquinas
      .map(([x, y, ex, ey]) => ({ ex, ey, d: Math.hypot(p.x - x, p.y - y) }))
      .filter((c) => c.d <= 26 * p.k)
      .sort((a, b) => a.d - b.d)[0];
    if (cerca) this.arrastre = { tipo: 'esquina', ex: cerca.ex, ey: cerca.ey };
    else if (p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1) this.arrastre = { tipo: 'marco', dx: p.x - x0, dy: p.y - y0 };
    else return;
    this.lienzo.setPointerCapture(e.pointerId);
    e.preventDefault();
  }

  #mover(e) {
    if (!this.arrastre) return;
    const p = this.#punto(e);
    const m = this.marco;
    this.avisado = false;
    const { width: W, height: H } = this.foto;
    const limitar = (v, a, b) => Math.min(Math.max(v, a), b);
    if (this.arrastre.tipo === 'marco') {
      const w = m.x1 - m.x0;
      const h = m.y1 - m.y0;
      m.x0 = limitar(p.x - this.arrastre.dx, 0, W - w);
      m.y0 = limitar(p.y - this.arrastre.dy, 0, H - h);
      m.x1 = m.x0 + w;
      m.y1 = m.y0 + h;
    } else {
      const { ex, ey } = this.arrastre;
      m[ex] = ex === 'x0' ? limitar(p.x, 0, m.x1 - MINIMO) : limitar(p.x, m.x0 + MINIMO, W);
      m[ey] = ey === 'y0' ? limitar(p.y, 0, m.y1 - MINIMO) : limitar(p.y, m.y0 + MINIMO, H);
    }
    this.#pintar();
  }

  #confirmar() {
    const anchoVidrioCm = Number(this.inAncho.entrada.value);
    const altoVidrioCm = Number(this.inAlto.entrada.value);
    const bien = (n) => n >= 20 && n <= 500;
    if (!bien(anchoVidrioCm) || !bien(altoVidrioCm)) {
      this.error.textContent = 'Escribí el ancho y el alto del vidrio en centímetros (entre 20 y 500), sobre las líneas del marco.';
      return;
    }
    const { x0, y0, x1, y1 } = this.marco;
    // Si la forma del marco no se parece a las medidas (por ejemplo ancho y alto invertidos), avisa una vez.
    const forma = (x1 - x0) / (y1 - y0);
    const medidas = anchoVidrioCm / altoVidrioCm;
    if (!this.avisado && Math.max(forma, medidas) / Math.min(forma, medidas) > 1.35) {
      this.avisado = true;
      const marco = forma < 1 ? 'más alto que ancho' : 'más ancho que alto';
      const dicen = medidas < 1 ? 'más alto que ancho' : 'más ancho que alto';
      this.error.textContent = `Revisá las medidas: el marco que dibujaste es ${marco}, pero los centímetros que escribiste dan un vidrio ${dicen}. ¿Cambiaste ancho y alto? Si están bien, tocá “Usar esta foto” otra vez.`;
      return;
    }
    this.#terminar({
      dataUrl: this.foto.toDataURL('image/jpeg', 0.82),
      x: Math.round(x0), y: Math.round(y0), ancho: Math.round(x1 - x0), alto: Math.round(y1 - y0),
      anchoVidrioCm, altoVidrioCm
    });
  }
}
