import { CalculadoraPliego } from '../core/CalculadoraPliego.js';
import { DibujantePostura } from './DibujantePostura.js';

const LADOS = ['arriba', 'derecha', 'abajo', 'izquierda'];
const PERSONALIZADO = 'personalizado';

/**
 * Conecta el formulario de la calculadora de pliego con la lógica.
 * Lee los campos, pide el cálculo a CalculadoraPliego y le pasa la Postura
 * a DibujantePostura. No contiene reglas de cálculo.
 */
export class PantallaCalculadoraPliego {
  constructor(raiz, perfiles) {
    this.raiz = raiz;
    this.perfiles = perfiles; // lista de PerfilPliego
    this.selector = raiz.querySelector('[name="perfil"]');
    this.campo = (nombre) => raiz.querySelector(`[name="${nombre}"]`);
    this.resultado = raiz.querySelector('[data-resultado]');
    this.dibujante = new DibujantePostura(raiz.querySelector('svg'));
    this.porLado = raiz.querySelector('[name="margen-por-lado"]');
    this.cajaLados = raiz.querySelector('[data-margenes-lados]');
    this.cajaUnico = raiz.querySelector('[data-margen-unico]');
  }

  iniciar() {
    const opciones = this.perfiles.map((p, i) => new Option(p.nombre, String(i)));
    opciones.push(new Option('Otra medida (la escribo yo)', PERSONALIZADO));
    this.selector.replaceChildren(...opciones);

    if (this.perfiles.length > 0) this.aplicarPerfil(this.perfiles[0]);
    else this.selector.value = PERSONALIZADO;

    this.raiz.addEventListener('input', (evento) => {
      if (evento.target === this.selector) {
        const perfil = this.perfiles[Number(this.selector.value)];
        if (perfil) this.aplicarPerfil(perfil);
      } else if (['pliego-ancho', 'pliego-alto'].includes(evento.target.name)) {
        this.sincronizarSelector();
      }
      this.actualizar();
    });
    this.porLado.addEventListener('change', () => this.actualizar());
    this.actualizar();
  }

  /** Rellena pliego, márgenes y medianiles con los valores del perfil. */
  aplicarPerfil(perfil) {
    const { pliego, margenes, medianiles } = perfil;
    this.selector.value = String(this.perfiles.indexOf(perfil));
    this.campo('pliego-ancho').value = this.texto(pliego.ancho);
    this.campo('pliego-alto').value = this.texto(pliego.alto);
    this.campo('medianil-horizontal').value = this.texto(medianiles.horizontal);
    this.campo('medianil-vertical').value = this.texto(medianiles.vertical);
    for (const lado of LADOS) this.campo(`margen-${lado}`).value = this.texto(margenes[lado]);
    this.campo('margen-todos').value = this.texto(margenes.arriba);
    this.porLado.checked = !LADOS.every((l) => margenes[l] === margenes.arriba);
  }

  /** Si la medida escrita no coincide con ningún perfil, pasa a "Otra medida". */
  sincronizarSelector() {
    const ancho = this.numero('pliego-ancho');
    const alto = this.numero('pliego-alto');
    const indice = this.perfiles.findIndex((p) => p.tieneMedida(ancho, alto));
    this.selector.value = indice >= 0 ? String(indice) : PERSONALIZADO;
  }

  actualizar() {
    const usarLados = this.porLado.checked;
    this.cajaLados.hidden = !usarLados;
    this.cajaUnico.hidden = usarLados;

    const margenes = usarLados
      ? Object.fromEntries(LADOS.map((l) => [l, this.numero(`margen-${l}`)]))
      : this.numero('margen-todos');

    const pieza = { ancho: this.numero('pieza-ancho'), alto: this.numero('pieza-alto') };
    const pliego = { ancho: this.numero('pliego-ancho'), alto: this.numero('pliego-alto') };
    const medianiles = {
      horizontal: this.numero('medianil-horizontal'),
      vertical: this.numero('medianil-vertical'),
    };

    const postura = new CalculadoraPliego({ pliego, pieza, margenes, medianiles }).calcular();
    this.dibujante.dibujar(postura);
    this.mostrar(postura, Number.isNaN(pieza.ancho) || Number.isNaN(pieza.alto));
  }

  mostrar(postura, faltaPieza) {
    const fmt = (n, dec = 1) => n.toLocaleString('es-AR', { maximumFractionDigits: dec });
    if (faltaPieza) {
      this.resultado.textContent = 'Escribí la medida del calco para ver cuántos entran.';
    } else if (!postura.entra) {
      this.resultado.textContent = postura.motivo;
    } else {
      const giro = postura.girada ? 'girados 90°' : 'sin girar';
      this.resultado.textContent =
        `Entran ${postura.total} calcos (${postura.filas} filas × ${postura.columnas} columnas), ${giro}. ` +
        `Aprovechamiento: ${fmt(postura.aprovechamiento)} %. ` +
        `Sobra una franja de ${fmt(postura.sobrante.ancho)} cm de ancho y otra de ${fmt(postura.sobrante.alto)} cm de alto ` +
        `dentro del área útil (área sobrante total: ${fmt(postura.sobrante.area, 0)} cm²).`;
    }
  }

  /** Lee un campo como número (acepta coma decimal). Vacío o inválido da NaN. */
  numero(nombre) {
    const t = this.campo(nombre).value.trim().replace(',', '.');
    return t === '' ? NaN : Number(t);
  }

  texto(n) {
    return String(n).replace('.', ',');
  }
}
