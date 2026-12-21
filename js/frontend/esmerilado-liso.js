import { Configuracion } from '../core/Configuracion.js';
import { PantallaEsmeriladoLiso } from './PantallaEsmeriladoLiso.js';
import { carrito } from './carritoCompartido.js';

// Punto de entrada de esmerilado-liso.html.
const configuracion = await Configuracion.cargar();
new PantallaEsmeriladoLiso({
  formulario: document.getElementById('form-liso'),
  anchos: document.getElementById('liso-anchos'),
  errores: document.getElementById('liso-errores'),
  carrito,
  destino: 'presupuesto.html'
}).iniciar(configuracion.anchosEsmeriladoLiso);
