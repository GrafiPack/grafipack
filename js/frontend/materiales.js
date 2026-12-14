import { RepositorioMateriales } from '../core/RepositorioMateriales.js';
import { PantallaMateriales } from './PantallaMateriales.js';

// Punto de entrada de materiales.html.
await new PantallaMateriales(document.getElementById('materiales-cuerpo'), new RepositorioMateriales()).iniciar();
