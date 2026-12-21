/** Un diseño del catálogo de vinilo esmerilado (data/disenos-esmerilados.json). No toca la pantalla. */
export class DisenoEsmerilado {
  constructor({ id, categoria, categorias = null, palabras = [], descripcion = '', anchoCm = null, altoCm = null, escalaReal = false, campo = false, tipo = '', origen = 1, ancho = 1, alto = 1 }) {
    this.id = id;
    this.categorias = categorias?.length ? categorias : [categoria];   // puede estar en varias; la primera es la principal
    this.categoria = this.categorias[0];
    this.palabras = palabras;
    this.descripcion = descripcion;
    this.anchoCm = anchoCm;
    this.altoCm = altoCm;
    this.escalaReal = escalaReal; // true si la medida es la real del diseño (no una estimación)
    this.campo = campo;           // true si el archivo ya es un panel completo con el diseño calado
    this.ancho = ancho;           // medidas de la imagen liviana (px)
    this.alto = alto;
    // Cómo se coloca en el vidrio (lo define Grafipack en su editor): '' normal, 'esquinero', 'guarda' o 'mosaico'.
    this.tipo = tipo;
    this.esquinero = tipo === 'esquinero';   // pieza pensada para una esquina: se puede repetir en las 4
    this.guarda = tipo === 'guarda';         // tira larga para un borde del vidrio
    this.origen = origen;                    // esquinero: en qué esquina está dibujado (0 sup. izq., 1 sup. der., 2 inf. izq., 3 inf. der.)
    this.mosaico = tipo === 'mosaico';       // módulo que se repite uno al lado del otro
  }

  get imagen() {
    return `imagenes/catalogo/${this.id}.png`;
  }

  /** Texto de la medida para mostrar, o '' si no hay medida confiable. */
  get medidaTexto() {
    if (!this.escalaReal || !this.anchoCm || !this.altoCm) return '';
    return `${String(this.anchoCm).replace('.', ',')} × ${String(this.altoCm).replace('.', ',')} cm`;
  }

  /** ¿Coincide con lo que escribió la persona (código, categoría, palabras clave o descripción)? */
  coincide(texto) {
    const buscado = DisenoEsmerilado.normalizar(texto);
    if (!buscado) return true;
    const pajar = DisenoEsmerilado.normalizar([this.id, ...this.categorias, this.palabras.join(' '), this.descripcion].join(' '));
    return buscado.split(/\s+/).every((palabra) => pajar.includes(palabra));
  }

  static normalizar(texto) {
    return String(texto).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  }
}
