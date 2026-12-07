/**
 * Guarda el carrito en el navegador de la persona (localStorage).
 * No se sube a ningún servidor. Si el navegador no lo permite, el carrito funciona igual
 * mientras la página siga abierta.
 */
export class AlmacenLocal {
  constructor(clave = 'grafipack.carrito') {
    this.clave = clave;
  }

  leer() {
    try {
      const texto = localStorage.getItem(this.clave);
      const datos = texto ? JSON.parse(texto) : [];
      return Array.isArray(datos) ? datos : [];
    } catch {
      return [];
    }
  }

  guardar(items) {
    try {
      localStorage.setItem(this.clave, JSON.stringify(items));
    } catch {
      /* sin almacenamiento: se sigue sin guardar */
    }
  }
}
