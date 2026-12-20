import { RepositorioProductos } from '../core/RepositorioProductos.js';
import { RepositorioCategorias } from '../core/RepositorioCategorias.js';
import { RepositorioTrabajos } from '../core/RepositorioTrabajos.js';
import { PantallaCategoria } from './PantallaCategoria.js';
import { carrito } from './carritoCompartido.js';

// Punto de entrada de categoria.html. Se usa con ?c=<id de la categoría> (ver data/categorias.json).
await new PantallaCategoria({
  titulo: document.getElementById('categoria-titulo'),
  frase: document.getElementById('categoria-frase'),
  productos: document.getElementById('productos-lista'),
  seccionTrabajos: document.getElementById('categoria-trabajos'),
  trabajos: document.getElementById('trabajos-lista'),
  noExiste: document.getElementById('categoria-no-existe'),
  contenido: document.getElementById('categoria-contenido'),
  repositorio: new RepositorioCategorias(new RepositorioProductos()),
  repositorioTrabajos: new RepositorioTrabajos(),
  carrito,
  idCategoria: new URLSearchParams(location.search).get('c') ?? ''
}).iniciar();
