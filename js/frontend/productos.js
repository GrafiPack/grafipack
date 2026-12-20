import { RepositorioProductos } from '../core/RepositorioProductos.js';
import { RepositorioCategorias } from '../core/RepositorioCategorias.js';
import { PantallaProductos } from './PantallaProductos.js';

// Punto de entrada de productos.html: las categorías. Cada una lleva a categoria.html?c=<id>.
await new PantallaProductos({
  lista: document.getElementById('productos-lista'),
  repositorio: new RepositorioCategorias(new RepositorioProductos())
}).iniciar();
