import { Configuracion } from '../core/Configuracion.js';
import { RepositorioMateriales } from '../core/RepositorioMateriales.js';
import { PantallaCalculadoraPliego } from './PantallaCalculadoraPliego.js';
import { PantallaTamanoImpresion } from './PantallaTamanoImpresion.js';
import { PantallaMateriales } from './PantallaMateriales.js';
import { PantallaPreguntas } from './PantallaPreguntas.js';

// Punto de entrada de herramientas.html: arma cada pantalla con su sección.
const configuracion = await Configuracion.cargar();
const seccion = (id) => document.getElementById(id);

new PantallaCalculadoraPliego(seccion('calculadora-pliego'), configuracion.perfilesPliego).iniciar();
new PantallaTamanoImpresion(seccion('tamano-impresion'), configuracion.tamanoImpresion).iniciar();
new PantallaPreguntas(seccion('preguntas-lista'), configuracion.preguntasFrecuentes).iniciar();
await new PantallaMateriales(seccion('materiales-cuerpo'), new RepositorioMateriales()).iniciar();
