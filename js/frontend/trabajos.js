import { RepositorioTrabajos } from '../core/RepositorioTrabajos.js';
import { RepositorioProductos } from '../core/RepositorioProductos.js';
import { PantallaTrabajos } from './PantallaTrabajos.js';
import { carrito } from './carritoCompartido.js';

// Punto de entrada de trabajos.html. Acepta ?sector=industria o ?sector=particulares.
await new PantallaTrabajos({
  filtros: document.getElementById('filtros'),
  lista: document.getElementById('trabajos-lista'),
  aviso: document.getElementById('aviso-muestra'),
  repositorio: new RepositorioTrabajos(),
  repositorioProductos: new RepositorioProductos(),
  carrito,
  sectorInicial: new URLSearchParams(location.search).get('sector') ?? ''
}).iniciar();
