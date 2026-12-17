import { PedidoVendoAuto } from '../core/PedidoVendoAuto.js';

function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

/** Una línea de datos: "Modelo: Vendo". */
function linea(rotulo, valor) {
  const p = crear('p', 'taller-linea');
  p.append(crear('strong', '', `${rotulo}: `), document.createTextNode(valor));
  return p;
}

/**
 * Página del taller (no está en el menú): se pega el código de pedido del WhatsApp
 * (o se entra desde el enlace de la planilla) y se descargan los SVG listos para cortar.
 * Solo maneja la pantalla.
 */
export class PantallaTaller {
  /** @param {{contenedor:HTMLElement, catalogo:object, taller:object}} partes */
  constructor({ contenedor, catalogo, taller }) {
    this.contenedor = contenedor;
    this.catalogo = catalogo;
    this.taller = taller;
  }

  iniciar() {
    const caja = crear('div', 'taller-caja');

    // Código en una sola línea, con el botón al lado.
    const fila = crear('div', 'taller-fila');
    const etiqueta = crear('label', 'campo taller-codigo');
    etiqueta.append(crear('span', '', 'Código de pedido'));
    this.entrada = document.createElement('input');
    this.entrada.type = 'text';
    this.entrada.placeholder = 'Pegá acá el código (GP-…)';
    this.entrada.spellcheck = false;
    this.entrada.autocomplete = 'off';
    this.entrada.addEventListener('keydown', (e) => { if (e.key === 'Enter') this.#armar(); });
    // Al pegar, se arma solo.
    this.entrada.addEventListener('paste', () => setTimeout(() => this.#armar(), 0));
    etiqueta.append(this.entrada);

    const boton = crear('button', 'boton taller-boton', 'Armar archivos');
    boton.type = 'button';
    boton.addEventListener('click', () => this.#armar());
    fila.append(etiqueta, boton);

    this.resultado = crear('div', 'taller-resultado');
    this.resultado.setAttribute('aria-live', 'polite');

    caja.append(fila, this.resultado);
    this.contenedor.replaceChildren(caja);

    // Si se entra desde el enlace de la planilla (taller-vendo-auto.html?codigo=GP-...), se arma solo.
    const codigo = new URLSearchParams(location.search).get('codigo');
    if (codigo) {
      this.entrada.value = codigo;
      this.#armar();
    }
  }

  async #armar() {
    if (!this.entrada.value.trim()) return;
    const pedido = PedidoVendoAuto.decodificar(this.entrada.value);
    const modelo = pedido && this.catalogo.modelo(pedido.modeloId);
    const opcion = pedido && this.catalogo.opcion(pedido.opcionId);
    if (!pedido || !modelo || !opcion) {
      this.resultado.replaceChildren(
        crear('p', 'aviso', 'Ese código no es válido. Revisá que esté completo, tal como llegó por WhatsApp.')
      );
      return;
    }
    try {
      const generador = await this.taller.generador(pedido.modeloId);
      const archivos = await this.taller.archivosDeCorte(pedido);

      const telefono = modelo.codigo ? `${pedido.codigo} ${pedido.telefono}` : pedido.telefono;
      const datos = crear('div', 'taller-datos');
      datos.append(
        linea('Modelo', modelo.nombre),
        linea(opcion.id === 'pack' ? 'Pack' : 'Tamaño', opcion.detalle),
        linea('Texto', pedido.linea || '(sin texto)'),
        linea('Teléfono', telefono)
      );

      const descargas = crear('div', 'taller-archivos');
      for (const archivo of archivos) {
        const enlace = crear('a', 'boton boton--chico', archivos.length > 1 ? `Descargar ${archivo.nombre}` : 'Descargar SVG');
        enlace.href = URL.createObjectURL(new Blob([archivo.svg], { type: 'image/svg+xml' }));
        enlace.download = archivo.nombre;
        enlace.title = archivo.nombre;
        descargas.append(enlace);
      }

      // Pack (varias piezas en un archivo): se muestra el archivo tal cual saldrá. Si no, el cartel solo.
      const conjunto = this.catalogo.piezasDe(pedido.opcionId).length > 1;
      const vista = crear('div', 'va-vista');
      vista.innerHTML = conjunto
        ? archivos[0].svg.replace(/^<\?xml[^>]*\?>\s*/, '').replace(/ (width|height)="[^"]*mm"/g, '')
        : generador.vistaPrevia(pedido.datosCartel, { color: this.catalogo.colorVinilo.valor });


      const izquierda = crear('div', 'taller-izquierda');
      izquierda.append(datos, descargas);
      const ficha = crear('div', 'taller-ficha');
      ficha.append(izquierda, vista);
      ficha.classList.toggle('taller-ficha--ancha', conjunto);
      this.resultado.replaceChildren(ficha);
    } catch (error) {
      console.error(error);
      this.resultado.replaceChildren(crear('p', 'aviso', 'No se pudieron armar los archivos. Probá recargar la página.'));
    }
  }
}
