/**
 * Lector mínimo de fuentes TrueType (.ttf). Sirve para convertir texto en curvas
 * (contornos) sin librerías externas. No toca la pantalla.
 * Lee: cmap (formatos 4 y 12), glyf (simples y compuestos), loca, hmtx, head.
 * Un punto de contorno es { x, y, en } (en = true si está sobre la curva).
 */
export class FuenteTTF {
  /** @param {ArrayBuffer} buffer contenido del archivo .ttf */
  constructor(buffer) {
    this.v = new DataView(buffer);
    this.tablas = this.#leerTablas();
    const { head, maxp, hhea } = this.tablas;
    this.unidadesPorEm = this.v.getUint16(head + 18);
    this.formatoLoca = this.v.getInt16(head + 50);
    this.cantidadGlifos = this.v.getUint16(maxp + 4);
    this.metricasLargas = this.v.getUint16(hhea + 34);
    this.cmap = this.#elegirCmap();
    this.glifos = new Map();
    this._alturaMayuscula = null;
  }

  static async cargar(ruta) {
    const respuesta = await fetch(ruta);
    if (!respuesta.ok) throw new Error(`No se pudo leer la fuente ${ruta} (${respuesta.status})`);
    return new FuenteTTF(await respuesta.arrayBuffer());
  }

  /** Altura de una letra mayúscula (la "H"), en unidades de la fuente. */
  get alturaMayuscula() {
    if (this._alturaMayuscula === null) {
      const puntos = this.glifo('H').contornos.flat();
      this._alturaMayuscula = Math.max(...puntos.map((p) => p.y));
    }
    return this._alturaMayuscula;
  }

  /** @returns {{avance:number, contornos:Array<Array<{x:number,y:number,en:boolean}>>}} */
  glifo(caracter) {
    const codigo = caracter.codePointAt(0);
    if (!this.glifos.has(codigo)) {
      const indice = this.#indiceDeCodigo(codigo);
      this.glifos.set(codigo, {
        avance: this.#avanceDe(indice),
        contornos: this.#contornosDe(indice, 0)
      });
    }
    return this.glifos.get(codigo);
  }

  /** ¿La fuente tiene dibujo para este caracter? */
  tiene(caracter) {
    return this.#indiceDeCodigo(caracter.codePointAt(0)) !== 0;
  }

  // ---------- tablas ----------

  #leerTablas() {
    const cantidad = this.v.getUint16(4);
    const tablas = {};
    for (let i = 0; i < cantidad; i++) {
      const base = 12 + i * 16;
      const nombre = String.fromCharCode(
        this.v.getUint8(base), this.v.getUint8(base + 1), this.v.getUint8(base + 2), this.v.getUint8(base + 3)
      );
      tablas[nombre] = this.v.getUint32(base + 8);
    }
    for (const necesaria of ['head', 'maxp', 'hhea', 'hmtx', 'cmap', 'loca', 'glyf']) {
      if (tablas[necesaria] === undefined) throw new Error(`La fuente no tiene la tabla ${necesaria}`);
    }
    return tablas;
  }

  #elegirCmap() {
    const inicio = this.tablas.cmap;
    const cantidad = this.v.getUint16(inicio + 2);
    let mejor = null;
    for (let i = 0; i < cantidad; i++) {
      const base = inicio + 4 + i * 8;
      const plataforma = this.v.getUint16(base);
      const codificacion = this.v.getUint16(base + 2);
      const posicion = inicio + this.v.getUint32(base + 4);
      const formato = this.v.getUint16(posicion);
      if (formato !== 4 && formato !== 12) continue;
      const puntaje = plataforma === 3 && codificacion === 10 ? 3 : plataforma === 3 && codificacion === 1 ? 2 : plataforma === 0 ? 1 : 0;
      if (puntaje > 0 && (!mejor || puntaje > mejor.puntaje)) mejor = { posicion, formato, puntaje };
    }
    if (!mejor) throw new Error('La fuente no tiene un cmap que se pueda leer');
    return mejor;
  }

  #indiceDeCodigo(codigo) {
    const { posicion, formato } = this.cmap;
    const v = this.v;
    if (formato === 12) {
      const grupos = v.getUint32(posicion + 12);
      for (let i = 0; i < grupos; i++) {
        const base = posicion + 16 + i * 12;
        const desde = v.getUint32(base);
        const hasta = v.getUint32(base + 4);
        if (codigo >= desde && codigo <= hasta) return v.getUint32(base + 8) + (codigo - desde);
      }
      return 0;
    }
    const segmentos = v.getUint16(posicion + 6) / 2;
    const fines = posicion + 14;
    const inicios = fines + segmentos * 2 + 2;
    const deltas = inicios + segmentos * 2;
    const rangos = deltas + segmentos * 2;
    for (let i = 0; i < segmentos; i++) {
      if (codigo > v.getUint16(fines + i * 2)) continue;
      const desde = v.getUint16(inicios + i * 2);
      if (codigo < desde) return 0;
      const delta = v.getInt16(deltas + i * 2);
      const rango = v.getUint16(rangos + i * 2);
      if (rango === 0) return (codigo + delta) & 0xffff;
      const glifo = v.getUint16(rangos + i * 2 + rango + 2 * (codigo - desde));
      return glifo === 0 ? 0 : (glifo + delta) & 0xffff;
    }
    return 0;
  }

  #avanceDe(indice) {
    const n = Math.min(indice, this.metricasLargas - 1);
    return this.v.getUint16(this.tablas.hmtx + n * 4);
  }

  // ---------- contornos ----------

  #contornosDe(indice, profundidad) {
    if (profundidad > 4) return [];
    const v = this.v;
    const { loca, glyf } = this.tablas;
    const corto = this.formatoLoca === 0;
    const desde = corto ? v.getUint16(loca + indice * 2) * 2 : v.getUint32(loca + indice * 4);
    const hasta = corto ? v.getUint16(loca + indice * 2 + 2) * 2 : v.getUint32(loca + indice * 4 + 4);
    if (hasta <= desde) return []; // glifo vacío (por ejemplo, el espacio)
    const inicio = glyf + desde;
    const cantidad = v.getInt16(inicio);
    return cantidad >= 0 ? this.#glifoSimple(inicio, cantidad) : this.#glifoCompuesto(inicio, profundidad);
  }

  #glifoSimple(inicio, cantidad) {
    const v = this.v;
    let p = inicio + 10;
    const finales = [];
    for (let i = 0; i < cantidad; i++, p += 2) finales.push(v.getUint16(p));
    const total = cantidad ? finales[cantidad - 1] + 1 : 0;
    p += 2 + v.getUint16(p); // salta las instrucciones
    const banderas = [];
    while (banderas.length < total) {
      const b = v.getUint8(p++);
      banderas.push(b);
      if (b & 8) for (let r = v.getUint8(p++); r > 0; r--) banderas.push(b);
    }
    const leer = (cortaBit, igualBit) => {
      const valores = [];
      let valor = 0;
      for (const b of banderas) {
        if (b & cortaBit) {
          const d = v.getUint8(p++);
          valor += b & igualBit ? d : -d;
        } else if (!(b & igualBit)) {
          valor += v.getInt16(p);
          p += 2;
        }
        valores.push(valor);
      }
      return valores;
    };
    const xs = leer(2, 16);
    const ys = leer(4, 32);
    const contornos = [];
    let desde = 0;
    for (const fin of finales) {
      const contorno = [];
      for (let i = desde; i <= fin; i++) contorno.push({ x: xs[i], y: ys[i], en: !!(banderas[i] & 1) });
      contornos.push(contorno);
      desde = fin + 1;
    }
    return contornos;
  }

  #glifoCompuesto(inicio, profundidad) {
    const v = this.v;
    let p = inicio + 10;
    const contornos = [];
    let hayMas = true;
    while (hayMas) {
      const banderas = v.getUint16(p);
      const indice = v.getUint16(p + 2);
      p += 4;
      let dx;
      let dy;
      if (banderas & 1) {
        dx = v.getInt16(p);
        dy = v.getInt16(p + 2);
        p += 4;
      } else {
        dx = v.getInt8(p);
        dy = v.getInt8(p + 1);
        p += 2;
      }
      if (!(banderas & 2)) { dx = 0; dy = 0; } // posición por puntos: no se usa en esta fuente
      let a = 1, b = 0, c = 0, d = 1;
      const f14 = (pos) => v.getInt16(pos) / 16384;
      if (banderas & 8) { a = d = f14(p); p += 2; }
      else if (banderas & 0x40) { a = f14(p); d = f14(p + 2); p += 4; }
      else if (banderas & 0x80) { a = f14(p); b = f14(p + 2); c = f14(p + 4); d = f14(p + 6); p += 8; }
      for (const contorno of this.#contornosDe(indice, profundidad + 1)) {
        contornos.push(contorno.map((q) => ({ x: a * q.x + c * q.y + dx, y: b * q.x + d * q.y + dy, en: q.en })));
      }
      hayMas = !!(banderas & 0x20);
    }
    return contornos;
  }
}
