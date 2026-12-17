import { PedidoVendoAuto } from '../core/PedidoVendoAuto.js';

function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

/**
 * Página del taller (no está en el menú): se pega el código de pedido del WhatsApp
 * y se descargan los SVG listos para cortar. Solo maneja la pantalla.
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
    const etiqueta = crear('label', 'campo');
    etiqueta.append(crear('span', '', 'Código de pedido (lo copiás del WhatsApp del cliente)'));
    this.entrada = document.createElement('textarea');
    this.entrada.placeholder = 'GP-…';
    this.entrada.spellcheck = false;
    etiqueta.append(this.entrada);

    const boton = crear('button', 'boton', 'Armar archivos de corte');
    boton.type = 'button';
    boton.addEventListener('click', () => this.#armar());
    this.resultado = crear('div', 'taller-resultado');
    this.resultado.setAttribute('aria-live', 'polite');

    caja.append(etiqueta, boton, this.resultado);
    this.contenedor.replaceChildren(caja);

    // Si se entra desde el enlace de la planilla (taller-vendo-auto.html?codigo=GP-...), se arma solo.
    const codigo = new URLSearchParams(location.search).get('codigo');
    if (codigo) {
      this.entrada.value = codigo;
      this.#armar();
    }
  }

  async #armar() {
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

      const datos = crear('dl', 'taller-datos');
      const telefono = modelo.codigo ? `${pedido.codigo} ${pedido.telefono}` : pedido.telefono;
      for (const [rotulo, valor] of [
        ['Modelo', modelo.nombre],
        ['Tamaño', `${opcion.nombre} (${opcion.detalle})`],
        ['Texto', pedido.linea || '(sin texto)'],
        ['Teléfono', telefono]
      ]) {
        datos.append(crear('dt', '', rotulo), crear('dd', '', valor));
      }

      const vista = crear('div', 'va-vista');
      vista.innerHTML = generador.vistaPrevia(pedido.datosCartel, { color: this.catalogo.colorVinilo.valor });

      const descargas = crear('div', 'taller-archivos');
      for (const archivo of archivos) {
        const enlace = crear('a', 'boton boton--chico', `Descargar ${archivo.nombre}`);
        enlace.href = URL.createObjectURL(new Blob([archivo.svg], { type: 'image/svg+xml' }));
        enlace.download = archivo.nombre;
        descargas.append(enlace);
      }
      this.resultado.replaceChildren(datos, vista, descargas);
    } catch (error) {
      console.error(error);
      this.resultado.replaceChildren(crear('p', 'aviso', 'No se pudieron armar los archivos. Probá recargar la página.'));
    }
  }
}
