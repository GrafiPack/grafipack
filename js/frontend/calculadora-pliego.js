import { Configuracion } from '../core/Configuracion.js';
import { PantallaCalculadoraPliego } from './PantallaCalculadoraPliego.js';

// Punto de entrada de calculadora-pliego.html.
const configuracion = await Configuracion.cargar();
new PantallaCalculadoraPliego(document.getElementById('calculadora-pliego'), configuracion.perfilesPliego, configuracion.medidasComunes).iniciar();
