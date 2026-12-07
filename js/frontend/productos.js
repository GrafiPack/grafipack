import { RepositorioProductos } from '../core/RepositorioProductos.js';
import { PantallaProductos } from './PantallaProductos.js';
import { carrito } from './carritoCompartido.js';

// Punto de entrada de productos.html. Acepta ?categoria=Stickers (nombre de la categoría).
await new PantallaProductos({
  filtros: document.getElementById('filtros'),
  lista: document.getElementById('productos-lista'),
  repositorio: new RepositorioProductos(),
  carrito,
  categoriaInicial: new URLSearchParams(location.search).get('categoria') ?? ''
}).iniciar();
