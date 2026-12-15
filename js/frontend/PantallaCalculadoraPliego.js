import { CalculadoraPliego } from '../core/CalculadoraPliego.js';
import { DibujantePostura } from './DibujantePostura.js';

/**
 * Conecta el formulario de la calculadora de pliego con la lógica.
 * El visitante elige un pliego fijo, una forma (redonda, cuadrada, ovalada o rectangular)
 * y la medida del calco; la pantalla pide el cálculo a CalculadoraPliego y le pasa
 * la Postura a DibujantePostura. No contiene reglas de cálculo.
 */
export class PantallaCalculadoraPliego {
  constructor(raiz, perfiles, medidasComunes = []) {
    this.raiz = raiz;
    this.perfiles = perfiles; // lista de PerfilPliego
    this.formas = medidasComunes; // [{ forma, redonda, medidas: [{ texto, ancho, alto }] }]
    this.formaActiva = 0;
    this.botonActivo = null;
    this.selector = raiz.querySelector('[name="perfil"]');
    this.campo = (nombre) => raiz.querySelector(`[name="${nombre}"]`);
    this.cajaFormas = raiz.querySelector('[data-formas]');
    this.cajaMedidas = raiz.querySelector('[data-medidas]');
    this.resultado = raiz.querySelector('[data-resultado]');
    this.dibujante = new DibujantePostura(raiz.querySelector('svg'));
  }

  iniciar() {
    this.selector.replaceChildren(
      ...this.perfiles.map((p, i) => new Option(`${p.nombre} (${this.texto(p.pliego.ancho)} × ${this.texto(p.pliego.alto)} cm)`, String(i))),
    );
    this.dibujarFormas();
    this.dibujarMedidas();
    this.raiz.addEventListener('input', (evento) => {
      // Si el visitante escribe a mano, deja de estar elegida una medida de la lista.
      if (evento.target.name?.startsWith('pieza-')) this.marcarBoton(null);
      this.actualizar();
    });
    this.elegirPrimeraMedida();
  }

  /** Botones de forma (una pestaña por grupo de medidas comunes). */
  dibujarFormas() {
    this.cajaFormas.replaceChildren(
      ...this.formas.map(({ forma }, indice) => {
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.className = 'forma';
        boton.textContent = forma;
        boton.setAttribute('aria-pressed', String(indice === this.formaActiva));
        boton.addEventListener('click', () => this.elegirForma(indice));
        return boton;
      }),
    );
  }

  elegirForma(indice) {
    this.formaActiva = indice;
    [...this.cajaFormas.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === indice)));
    this.dibujarMedidas();
    this.elegirPrimeraMedida();
  }

  /** Deja elegida la primera medida de la forma activa (así el dibujo coincide con la pestaña). */
  elegirPrimeraMedida() {
    const boton = this.cajaMedidas.firstElementChild;
    const medida = this.formas[this.formaActiva]?.medidas?.[0];
    if (boton && medida) this.elegirMedida(medida, boton);
    else this.actualizar();
  }

  /** Botones de medidas comunes de la forma elegida. */
  dibujarMedidas() {
    const medidas = this.formas[this.formaActiva]?.medidas ?? [];
    this.cajaMedidas.replaceChildren(
      ...medidas.map((medida) => {
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.className = 'medida';
        boton.textContent = medida.texto;
        boton.setAttribute('aria-pressed', 'false');
        boton.addEventListener('click', () => this.elegirMedida(medida, boton));
        return boton;
      }),
    );
  }

  elegirMedida(medida, boton) {
    this.campo('pieza-ancho').value = this.texto(medida.ancho);
    this.campo('pieza-alto').value = this.texto(medida.alto);
    this.marcarBoton(boton);
    this.actualizar();
  }

  marcarBoton(boton) {
    this.botonActivo?.setAttribute('aria-pressed', 'false');
    this.botonActivo = boton;
    boton?.setAttribute('aria-pressed', 'true');
  }

  actualizar() {
    const perfil = this.perfiles[Number(this.selector.value)];
    if (!perfil) return;
    const { pliego, margenes, medianiles } = perfil;

    const pieza = { ancho: this.numero('pieza-ancho'), alto: this.numero('pieza-alto') };
    const postura = new CalculadoraPliego({ pliego, pieza, margenes, medianiles }).calcular();
    this.dibujante.dibujar(postura, { redondas: this.formas[this.formaActiva]?.redonda === true });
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
