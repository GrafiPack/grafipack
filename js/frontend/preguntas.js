import { Configuracion } from '../core/Configuracion.js';
import { PantallaPreguntas } from './PantallaPreguntas.js';

// Punto de entrada de preguntas.html: todas las preguntas de data/config.json.
const configuracion = await Configuracion.cargar();
new PantallaPreguntas(document.getElementById('preguntas-lista'), configuracion.preguntasFrecuentes).iniciar();
