import { RepositorioTrabajos } from '../core/RepositorioTrabajos.js';
import { RepositorioProductos } from '../core/RepositorioProductos.js';
import { PantallaTrabajos } from './PantallaTrabajos.js';
import { SeccionVidrieras } from './SeccionVidrieras.js';
import { carrito } from './carritoCompartido.js';

// Categorías (carpetas de _material/fotos) que van en la sección "Vidrieras y vinilos".
const CATEGORIAS_VIDRIERAS = ['vidrieras', 'esmerilados', 'decoracion'];

// Punto de entrada de trabajos.html. Acepta ?sector=industria o ?sector=particulares.
const repositorio = new RepositorioTrabajos();
const repositorioProductos = new RepositorioProductos();

await new PantallaTrabajos({
  filtros: document.getElementById('filtros'),
  lista: document.getElementById('trabajos-lista'),
  aviso: document.getElementById('aviso-muestra'),
  repositorio,
  repositorioProductos,
  carrito,
  sectorInicial: new URLSearchParams(location.search).get('sector') ?? ''
}).iniciar();

new SeccionVidrieras({
  contenedor: document.getElementById('vidrieras'),
  trabajos: repositorio.esMuestra ? [] : repositorio.porCategorias(CATEGORIAS_VIDRIERAS),
  repositorioProductos,
  carrito
}).iniciar();
