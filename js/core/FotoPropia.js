/**
 * Foto de la ventana del cliente, con la zona de vidrio marcada, guardada en su navegador
 * (localStorage). No se sube a ningún servidor. Guarda una sola foto: la última que usó.
 * Datos: { id, dataUrl, x, y, ancho, alto, anchoVidrioCm, altoVidrioCm, medidasDudosas } (x, y, ancho y alto en píxeles de la foto; las otras en cm).
 */
export class FotoPropia {
  constructor(clave = 'grafipack.fotoPropia') {
    this.clave = clave;
  }

  /** La foto guardada, o null si no hay o está dañada. */
  leer() {
    try {
      const d = JSON.parse(localStorage.getItem(this.clave) ?? 'null');
      const medidas = d && [d.x, d.y, d.ancho, d.alto, d.altoVidrioCm].every((n) => Number.isFinite(n));
      return medidas && String(d.dataUrl).startsWith('data:image/') ? d : null;
    } catch {
      return null;
    }
  }

  /** @returns {boolean} false si el navegador no la pudo guardar (poco espacio o modo privado). */
  guardar(datos) {
    try {
      localStorage.setItem(this.clave, JSON.stringify(datos));
      return true;
    } catch {
      return false;
    }
  }

  borrar() {
    try {
      localStorage.removeItem(this.clave);
    } catch {
      /* sin almacenamiento: no hay nada que borrar */
    }
  }
}
