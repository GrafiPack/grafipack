import { Configuracion } from '../core/Configuracion.js';
import { PantallaEsmeriladoLiso } from './PantallaEsmeriladoLiso.js';
import { carrito } from './carritoCompartido.js';

// Punto de entrada de esmerilado-liso.html.
const configuracion = await Configuracion.cargar();
const pantalla = new PantallaEsmeriladoLiso({
  formulario: document.getElementById('form-liso'),
  anchos: document.getElementById('liso-anchos'),
  errores: document.getElementById('liso-errores'),
  carrito,
  destino: 'presupuesto.html'
});
pantalla.iniciar(configuracion.anchosEsmeriladoLiso);
pantalla.activarGaleria(document.getElementById('liso-galeria'), document.getElementById('liso-visor'));
