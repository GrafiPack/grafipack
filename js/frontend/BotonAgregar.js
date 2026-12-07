/**
 * Botón "Agregar al presupuesto". Muestra si el producto ya está en el carrito
 * y permite sacarlo con otro clic. Solo presentación.
 */
export class BotonAgregar {
  constructor(producto, carrito, clase = 'boton') {
    this.producto = producto;
    this.carrito = carrito;
    this.clase = clase;
  }

  crear(textoAgregar = 'Agregar al presupuesto') {
    const boton = document.createElement('button');
    boton.type = 'button';
    const pintar = () => {
      const esta = this.carrito.contiene(this.producto.id);
      boton.className = esta ? `${this.clase} boton--agregado` : this.clase;
      boton.textContent = esta ? 'Agregado ✓ (quitar)' : textoAgregar;
      boton.setAttribute('aria-pressed', String(esta));
    };
    boton.addEventListener('click', () => {
      if (this.carrito.contiene(this.producto.id)) this.carrito.quitar(this.producto.id);
      else this.carrito.agregar(this.producto);
    });
    this.carrito.alCambiar(pintar);
    pintar();
    return boton;
  }
}
