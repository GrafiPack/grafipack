import { CalculadoraPliego } from '../core/CalculadoraPliego.js';
import { DibujantePostura } from './DibujantePostura.js';

/**
 * Conecta el formulario de la calculadora de pliego con la lógica.
 * El visitante elige un pliego fijo y escribe la medida del calco; la pantalla
 * pide el cálculo a CalculadoraPliego y le pasa la Postura a DibujantePostura.
 * No contiene reglas de cálculo.
 */
export class PantallaCalculadoraPliego {
  constructor(raiz, perfiles) {
    this.raiz = raiz;
    this.perfiles = perfiles; // lista de PerfilPliego
    this.selector = raiz.querySelector('[name="perfil"]');
    this.campo = (nombre) => raiz.querySelector(`[name="${nombre}"]`);
    this.medidaPliego = raiz.querySelector('[data-medida-pliego]');
    this.resultado = raiz.querySelector('[data-resultado]');
    this.dibujante = new DibujantePostura(raiz.querySelector('svg'));
  }

  iniciar() {
    this.selector.replaceChildren(...this.perfiles.map((p, i) => new Option(p.nombre, String(i))));
    this.raiz.addEventListener('input', () => this.actualizar());
    this.actualizar();
  }

  actualizar() {
    const perfil = this.perfiles[Number(this.selector.value)];
    if (!perfil) return;
    const { pliego, margenes, medianiles } = perfil;
    this.medidaPliego.textContent = `Pliego de ${this.texto(pliego.ancho)} × ${this.texto(pliego.alto)} cm`;

    const pieza = { ancho: this.numero('pieza-ancho'), alto: this.numero('pieza-alto') };
    const postura = new CalculadoraPliego({ pliego, pieza, margenes, medianiles }).calcular();
    this.dibujante.dibujar(postura);
    this.mostrar(postura, Number.isNaN(pieza.ancho) || Number.isNaN(pieza.alto));
  }

  mostrar(postura, faltaPieza) {
    this.resultado.classList.toggle('total', !faltaPieza && postura.entra);
    if (faltaPieza) {
      this.resultado.textContent = 'Escribí la medida del calco para ver cuántos entran.';
    } else if (!postura.entra) {
      this.resultado.textContent = postura.motivo;
    } else {
      const cantidad = postura.total.toLocaleString('es-AR');
      this.resultado.textContent = `${postura.total === 1 ? 'Entra 1 calco' : `Entran ${cantidad} calcos`} por pliego`;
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
