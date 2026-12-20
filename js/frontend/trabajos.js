import { RepositorioTrabajos } from '../core/RepositorioTrabajos.js';
import { Configuracion } from '../core/Configuracion.js';
import { PantallaTrabajos } from './PantallaTrabajos.js';

// Punto de entrada de trabajos.html. Acepta ?sector=industria o ?sector=particulares.
const config = await Configuracion.cargar();

await new PantallaTrabajos({
  filtros: document.getElementById('filtros'),
  filtrosTipo: document.getElementById('filtros-tipo'),
  lista: document.getElementById('trabajos-lista'),
  vacio: document.getElementById('trabajos-vacio'),
  aviso: document.getElementById('aviso-muestra'),
  repositorio: new RepositorioTrabajos(),
  tipos: config.tiposDeTrabajo,
  sectorInicial: new URLSearchParams(location.search).get('sector') ?? ''
}).iniciar();
