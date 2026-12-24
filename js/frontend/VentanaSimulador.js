import { CodigoSimulacion } from '../core/CodigoSimulacion.js';
import { FotoPropia } from '../core/FotoPropia.js';
import { LienzoSimulacion } from './LienzoSimulacion.js';
import { MarcadorVidrio } from './MarcadorVidrio.js';

function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

/**
 * Ventana con el simulador: foto de fondo a elegir, mover y escalar el diseño, y botón para
 * sumarlo al presupuesto con un código que permite recrear lo que vio la persona. Solo presentación.
 */
export class VentanaSimulador {
  /** @param {{dialogo:HTMLDialogElement, fondos:object[], carrito:object, mensajes:object}} partes */
  constructor({ dialogo, fondos, carrito, mensajes }) {
    this.dialogo = dialogo;
    this.fondos = fondos;
    this.carrito = carrito;
    this.mensajes = mensajes;
    this.fondoActual = 0;   // 0 a 4: fotos del sitio; -1: la foto propia del cliente
    this.almacenFoto = new FotoPropia();
    this.marcador = null;
    this.fondoPropio = this.#fondoDeFoto(this.almacenFoto.leer());
    this.diseno = null;
    this.#armar();
  }

  #armar() {
    const lienzo = crear('canvas', 'simulador-lienzo');
    lienzo.setAttribute('role', 'img');
    this.lienzo = new LienzoSimulacion(lienzo);
    this.lienzo.alCambiar(() => this.#actualizarCodigo());

    this.titulo = crear('h2');
    this.detalle = crear('p', 'simulador-detalle');
    this.fondosEl = crear('div', 'simulador-fondos');
    this.fondoBotones = this.fondos.map((fondo, n) => {
      const boton = crear('button');
      boton.type = 'button';
      boton.title = fondo.nombre;
      boton.setAttribute('aria-label', `Probar sobre: ${fondo.nombre}`);
      const foto = crear('img');
      foto.src = fondo.archivo;
      foto.alt = '';
      foto.loading = 'lazy';
      boton.append(foto);
      boton.addEventListener('click', () => this.#elegirFondo(n));
      return boton;
    });
    // Foto propia: miniatura (si ya hay una) y botón para sacar o elegir otra.
    this.botonPropio = crear('button');
    this.botonPropio.type = 'button';
    this.botonPropio.title = 'Mi ventana';
    this.botonPropio.setAttribute('aria-label', 'Probar sobre: mi ventana');
    this.miniaturaPropia = crear('img');
    this.miniaturaPropia.alt = '';
    this.botonPropio.append(this.miniaturaPropia);
    this.botonPropio.addEventListener('click', () => this.#elegirFondo(-1));
    this.botonSubir = crear('button', 'simulador-subir', '📷 Probar en mi ventana');
    this.botonSubir.type = 'button';
    this.botonSubir.addEventListener('click', () => this.#subirFoto());
    this.botonQuitar = crear('button', 'simulador-quitar', '✕ Quitar mi foto');
    this.botonQuitar.type = 'button';
    this.botonQuitar.addEventListener('click', () => this.#quitarFoto());
    this.#pintarFotoPropia();
    this.fondosEl.append(...this.fondoBotones, this.botonPropio, this.botonSubir, this.botonQuitar);

    this.tamano = crear('input');
    this.tamano.type = 'range';
    this.tamano.min = '10';
    this.tamano.max = '300';
    this.tamano.value = '100';
    this.tamano.id = 'sim-tamano';
    this.tamano.addEventListener('input', () => {
      this.lienzo.ubicacion.escala = this.tamano.value / 100;
      this.lienzo.dibujar();
    });
    const etiquetaTamano = crear('label', 'campo-chico', 'Tamaño');
    etiquetaTamano.htmlFor = 'sim-tamano';

    this.altoVidrio = crear('input');
    this.altoVidrio.type = 'number';
    this.altoVidrio.min = '30';
    this.altoVidrio.max = '500';
    this.altoVidrio.id = 'sim-alto-vidrio';
    const etiquetaAlto = crear('label', 'campo-chico', 'Alto del vidrio (cm)');
    etiquetaAlto.htmlFor = 'sim-alto-vidrio';

    // Esquinas donde se ve el esquinero: cuatro casillas en cuadrícula de 2 × 2 (se puede elegir de 1 a 4).
    this.casillasEsquinas = [0, 1, 2, 3].map((n) => {
      const casilla = crear('input');
      casilla.type = 'checkbox';
      casilla.value = String(n);
      casilla.setAttribute('aria-label', ['arriba a la izquierda', 'arriba a la derecha', 'abajo a la izquierda', 'abajo a la derecha'][n]);
      casilla.addEventListener('change', () => {
        const u = this.lienzo.ubicacion;
        u.esquinas = this.casillasEsquinas.map((c) => c.checked);
        u.dx = 0;
        u.dy = 0;
        this.lienzo.dibujar();
      });
      return casilla;
    });
    this.cuadroEsquinas = crear('fieldset', 'simulador-origen');
    this.cuadroEsquinas.append(crear('legend', '', 'Esquinas'), ...this.casillasEsquinas);
    this.grupoEsquinas = this.#grupo(this.cuadroEsquinas);

    // Módulos: se repiten uno al lado del otro.
    this.repeticion = crear('select');
    this.repeticion.id = 'sim-repetir';
    for (const [valor, texto] of [['0', 'Uno solo'], ['1', 'En fila'], ['2', 'En columna'], ['3', 'Mosaico (cubre el vidrio)']]) {
      const opcion = crear('option', '', texto);
      opcion.value = valor;
      this.repeticion.append(opcion);
    }
    this.repeticion.addEventListener('change', () => {
      const u = this.lienzo.ubicacion;
      u.repetir = Number(this.repeticion.value);
      u.dx = 0;
      u.dy = 0;
      this.lienzo.dibujar();
    });
    const etiquetaRepetir = crear('label', 'campo-chico', 'Repetir');
    etiquetaRepetir.htmlFor = 'sim-repetir';
    this.grupoRepetir = this.#grupo(etiquetaRepetir, this.repeticion);

    // Guardas: se pegan a un borde del vidrio.
    this.ubicacionGuarda = crear('select');
    this.ubicacionGuarda.id = 'sim-guarda';
    for (const [valor, texto] of [['', 'Libre (la muevo yo)'], ['0', 'Arriba'], ['1', 'Abajo'], ['2', 'Izquierda'], ['3', 'Derecha'], ['4', 'Arriba y abajo'], ['5', 'Izquierda y derecha']]) {
      const opcion = crear('option', '', texto);
      opcion.value = valor;
      this.ubicacionGuarda.append(opcion);
    }
    this.ubicacionGuarda.addEventListener('change', () => {
      const u = this.lienzo.ubicacion;
      u.guarda = this.ubicacionGuarda.value === '' ? null : Number(this.ubicacionGuarda.value);
      u.dx = 0;
      u.dy = 0;
      this.lienzo.dibujar();
    });
    const etiquetaGuarda = crear('label', 'campo-chico', 'Ubicación');
    etiquetaGuarda.htmlFor = 'sim-guarda';
    this.grupoGuarda = this.#grupo(etiquetaGuarda, this.ubicacionGuarda);

    // El alto ya no se pregunta: las fotos de ejemplo traen el suyo y en la foto propia el cliente lo escribió al marcar el vidrio.
    this.grupoAlto = this.#grupo(etiquetaAlto, this.altoVidrio);
    this.grupoAlto.hidden = true;

    const ajustes = crear('div', 'simulador-ajustes');
    ajustes.append(
      this.#grupo(etiquetaTamano, this.tamano),
      this.grupoAlto,
      this.grupoEsquinas,
      this.grupoGuarda,
      this.grupoRepetir,
      this.#grupo(
        this.#boton('Centrar', () => { this.lienzo.ubicacion.centrar(); this.lienzo.dibujar(); }),
        this.botonReflejar = this.#boton('Reflejar', () => { this.lienzo.ubicacion.reflejar(); this.lienzo.dibujar(); }),
        this.#boton('Girar 90°', () => { this.lienzo.ubicacion.girar(); this.lienzo.dibujar(); }),
        this.#boton('Invertir', () => this.lienzo.alternarInversion())
      )
    );
    this.ayuda = crear('p', 'simulador-ayuda', 'Arrastrá el diseño para moverlo y usá “Tamaño” para agrandarlo o achicarlo.');

    this.botonPresupuesto = crear('button', 'boton boton--borde');
    this.botonPresupuesto.type = 'button';
    this.botonPresupuesto.addEventListener('click', () => this.#alternarPresupuesto());
    const acciones = crear('div', 'simulador-acciones');
    acciones.append(this.botonPresupuesto);

    const cerrar = crear('button', 'simulador-cerrar', '×');
    cerrar.type = 'button';
    cerrar.setAttribute('aria-label', 'Cerrar');
    cerrar.addEventListener('click', () => this.dialogo.close());

    const izquierda = crear('div', 'simulador-izquierda');
    izquierda.append(lienzo);
    const derecha = crear('div', 'simulador-derecha');
    derecha.append(this.titulo, this.detalle, crear('h3', '', 'Probalo sobre'), this.fondosEl, ajustes, this.ayuda, acciones);
    const cuerpo = crear('div', 'simulador-cuerpo');
    cuerpo.append(izquierda, derecha);
    this.dialogo.replaceChildren(cerrar, cuerpo);
  }

  /** Arma el fondo (con su zona de vidrio) a partir de la foto guardada, o null. */
  #fondoDeFoto(foto) {
    return foto ? { id: `propio-${foto.id}`, nombre: 'Mi ventana', archivo: foto.dataUrl, x: foto.x, y: foto.y, ancho: foto.ancho, alto: foto.alto, anchoVidrioCm: foto.anchoVidrioCm, altoVidrioCm: foto.altoVidrioCm, medidasDudosas: !!foto.medidasDudosas, propio: true } : null;
  }

  #fondoDe(n) {
    return n === -1 ? this.fondoPropio : this.fondos[n];
  }

  #pintarFotoPropia() {
    this.botonPropio.hidden = !this.fondoPropio;
    this.botonQuitar.hidden = !this.fondoPropio;
    if (this.fondoPropio) this.miniaturaPropia.src = this.fondoPropio.archivo;
    this.botonSubir.textContent = this.fondoPropio ? '📷 Cambiar mi foto' : '📷 Probar en mi ventana';
  }

  /** Descarta la foto propia: se borra del navegador y el diseño vuelve a verse sobre una foto del sitio. */
  async #quitarFoto() {
    this.almacenFoto.borrar();
    this.fondoPropio = null;
    this.#pintarFotoPropia();
    if (this.fondoActual === -1) await this.#elegirFondo(0, false);
    this.ayuda.textContent = 'Arrastrá el diseño para moverlo y usá “Tamaño” para agrandarlo o achicarlo.';
  }

  async #subirFoto() {
    this.marcador ??= new MarcadorVidrio();
    const marcada = await this.marcador.pedir();
    if (!marcada) return;
    const foto = { ...marcada, id: Date.now() };
    const guardada = this.almacenFoto.guardar(foto);
    this.fondoPropio = this.#fondoDeFoto(foto);
    this.#pintarFotoPropia();
    this.altoVidrio.value = foto.altoVidrioCm;
    await this.#elegirFondo(-1, false);
    this.ayuda.textContent = guardada
      ? 'Arrastrá el diseño para moverlo y usá “Tamaño” para agrandarlo o achicarlo.'
      : 'Tu navegador no pudo guardar la foto para el presupuesto: mandala directo por WhatsApp.';
  }

  #grupo(...hijos) {
    const grupo = crear('div', 'simulador-grupo');
    grupo.append(...hijos);
    return grupo;
  }

  #boton(texto, accion, clase = 'boton boton--borde boton--chico') {
    const boton = crear('button', clase, texto);
    boton.type = 'button';
    boton.addEventListener('click', accion);
    return boton;
  }

  async abrir(diseno, codigo = null) {
    this.diseno = diseno;
    if (!codigo) {   // si ya lo había agregado al presupuesto, vuelve a verlo como lo dejó
      const item = this.carrito.items.find((i) => i.id === this.#idPresupuesto());
      codigo = CodigoSimulacion.leer(CodigoSimulacion.buscarEn(item?.notas));
    }
    this.titulo.textContent = `Diseño ${diseno.id}`;
    this.detalle.textContent = [diseno.categorias.join(', '), diseno.medidaTexto].filter(Boolean).join(' · ');
    this.lienzo.lienzo.setAttribute('aria-label', `Simulación del diseño ${diseno.id} sobre un vidrio`);
    this.grupoEsquinas.hidden = !diseno.esquinero;
    this.grupoGuarda.hidden = !diseno.guarda;
    this.grupoRepetir.hidden = !diseno.mosaico;
    this.botonReflejar.hidden = !!diseno.tipo || diseno.categorias.includes('Texto y frases');   // un texto reflejado se lee al revés
    this.#pintarBotonPresupuesto();
    this.tamano.value = '100';
    if (!this.dialogo.open) this.dialogo.showModal();
    if (codigo) {
      this.fondoActual = codigo.fondo === -1 && this.fondoPropio ? -1 : Math.min(Math.max(codigo.fondo, 0), this.fondos.length - 1);
      await this.#elegirFondo(this.fondoActual, false, codigo.invertido);
      const fondo = this.#fondoDe(this.fondoActual);
      this.lienzo.ubicacion.dx = (codigo.dxMil / 1000) * fondo.ancho;
      this.lienzo.ubicacion.dy = (codigo.dyMil / 1000) * fondo.alto;
      this.lienzo.ubicacion.escala = codigo.escala;
      this.lienzo.ubicacion.esquinas = codigo.esquinas;
      this.lienzo.ubicacion.origen = codigo.origen;
      this.lienzo.ubicacion.guarda = codigo.guarda;
      this.lienzo.ubicacion.repetir = codigo.repetir;
      this.lienzo.ubicacion.reflejo = codigo.reflejo;
      this.lienzo.ubicacion.giro = codigo.giro;
      this.tamano.value = Math.round(codigo.escala * 100);
      this.altoVidrio.value = codigo.altoVidrioCm;
      this.lienzo.dibujar();
    } else {
      await this.#elegirFondo(this.fondoActual, false);
      if (diseno.esquinero) {   // empieza en su propia esquina; la persona suma las que quiera
        const u = this.lienzo.ubicacion;
        u.origen = diseno.origen;
        u.esquinas = [0, 1, 2, 3].map((n) => n === diseno.origen);
        this.lienzo.dibujar();
      }
    }
    this.#pintarEsquinas();
  }

  #pintarEsquinas() {
    const u = this.lienzo.ubicacion;
    this.repeticion.value = String(u.repetir);
    this.ubicacionGuarda.value = u.guarda === null ? '' : String(u.guarda);
    this.casillasEsquinas.forEach((c, n) => { c.checked = !!u.esquinas?.[n]; });
  }

  /** Abre el simulador tal como lo dejó alguien, a partir de su código (ver CodigoSimulacion). */
  async abrirDesdeCodigo(texto, disenos) {
    const codigo = CodigoSimulacion.leer(texto);
    const diseno = codigo && disenos.find((d) => d.id === codigo.id);
    if (!diseno) return false;
    await this.abrir(diseno, codigo);
    return true;
  }

  async #elegirFondo(n, conservar = true, invertido = null) {
    this.fondoActual = n;
    const fondo = this.#fondoDe(n);
    this.fondoBotones.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
    this.botonPropio.setAttribute('aria-pressed', String(n === -1));
    this.altoVidrio.value = fondo.altoVidrioCm;
    if (!conservar) this.tamano.value = '100';
    await this.lienzo.mostrar(fondo, this.diseno, { conservarUbicacion: conservar, invertido });
  }

  #idPresupuesto() {
    return `esmerilado-${this.diseno.id}`;
  }

  #pintarBotonPresupuesto() {
    const esta = this.carrito.contiene(this.#idPresupuesto());
    this.botonPresupuesto.textContent = esta ? 'Agregado al presupuesto ✓ (quitar)' : 'Agregar al presupuesto';
  }

  /** Código de lo que se ve ahora en el simulador. */
  #codigoActual() {
    const fondo = this.#fondoDe(this.fondoActual);
    const u = this.lienzo.ubicacion;
    return CodigoSimulacion.armar({
      id: this.diseno.id, fondo: this.fondoActual, dx: u.dx, dy: u.dy, escala: u.escala,
      invertido: this.lienzo.invertido, esquinas: u.esquinas, origen: u.origen, guarda: u.guarda, repetir: u.repetir, reflejo: u.reflejo, giro: u.giro, altoVidrioCm: Number(this.altoVidrio.value) || fondo.altoVidrioCm,
      ancho: fondo.ancho, alto: fondo.alto
    });
  }

  #notaPresupuesto() {
    const codigo = this.#codigoActual();
    const enlace = `${location.origin}${location.pathname}?sim=${codigo}`;
    const vidrio = this.fondoPropio?.anchoVidrioCm ? ` (vidrio de ${this.fondoPropio.anchoVidrioCm} × ${Number(this.altoVidrio.value) || this.fondoPropio.altoVidrioCm} cm${this.fondoPropio.medidasDudosas ? ', medidas a confirmar' : ''})` : '';
    const foto = this.fondoActual === -1 ? ` Foto propia del cliente${vidrio}: la manda por WhatsApp.` : '';
    return `Diseño ${this.diseno.id} del catálogo de esmerilados. Simulación: ${codigo} (${enlace})${foto}`;
  }

  /** Si el diseño ya está en el presupuesto, mantiene el código al día con lo que ve la persona. */
  #actualizarCodigo() {
    if (!this.diseno) return;
    const id = this.#idPresupuesto();
    const item = this.carrito.items.find((i) => i.id === id);
    if (!item || !CodigoSimulacion.buscarEn(item.notas)) return;   // si editó la nota a mano, no la pisamos
    const nueva = this.#notaPresupuesto();
    if (item.notas !== nueva) this.carrito.actualizar(id, { notas: nueva });
  }

  #alternarPresupuesto() {
    const id = this.#idPresupuesto();
    if (this.carrito.contiene(id)) {
      this.carrito.quitar(id);
    } else {
      this.carrito.agregar({ id, nombre: `Vinilo esmerilado – diseño ${this.diseno.id}`, precio: null });
      this.carrito.actualizar(id, { notas: this.#notaPresupuesto() });
    }
    this.#pintarBotonPresupuesto();
  }
}
