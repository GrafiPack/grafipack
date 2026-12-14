import { Configuracion } from '../core/Configuracion.js';
import { PantallaTamanoImpresion } from './PantallaTamanoImpresion.js';

// Punto de entrada de tamano-impresion.html.
const configuracion = await Configuracion.cargar();
new PantallaTamanoImpresion(document.getElementById('tamano-impresion'), configuracion.tamanoImpresion).iniciar();
