/** Tarjeta de una categoría: ícono, nombre, frase y cantidad de productos. Es un enlace. Solo presentación. */
export class TarjetaCategoria {
  constructor(categoria) {
    this.categoria = categoria;
  }

  crear() {
    const c = this.categoria;
    const tarjeta = document.createElement('a');
    tarjeta.className = 'tarjeta-producto tarjeta-categoria';
    tarjeta.href = c.destino;

    const dibujo = document.createElement('img');
    dibujo.src = c.icono;
    dibujo.alt = '';
    dibujo.loading = 'lazy';

    const nombre = document.createElement('h3');
    nombre.textContent = c.nombre;

    tarjeta.append(dibujo, nombre);
    if (c.frase) {
      const frase = document.createElement('p');
      frase.textContent = c.frase;
      tarjeta.append(frase);
    }
    const detalle = document.createElement('span');
    detalle.className = 'categoria-detalle';
    const n = c.productos.length;
    detalle.textContent = c.esAtajo ? 'Armar mi cartel →' : `${n} ${n === 1 ? 'producto' : 'productos'} →`;
    tarjeta.append(detalle);
    return tarjeta;
  }
}
