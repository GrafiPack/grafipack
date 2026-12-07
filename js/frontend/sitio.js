import { Configuracion } from '../core/Configuracion.js';
import { MarcoSitio } from './MarcoSitio.js';
import { carrito } from './carritoCompartido.js';

// Punto de entrada común: dibuja el menú y el pie en todas las páginas.
const configuracion = await Configuracion.cargar();
const marco = new MarcoSitio(configuracion, MarcoSitio.archivoDeLaRuta(location.pathname), carrito);
marco.dibujarCabecera(document.getElementById('sitio-cabecera'));
marco.dibujarPie(document.getElementById('sitio-pie'));
