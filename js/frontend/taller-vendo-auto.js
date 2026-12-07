import { CatalogoVendoAuto } from '../core/CatalogoVendoAuto.js';
import { TallerCarteles } from '../core/TallerCarteles.js';
import { PantallaTaller } from './PantallaTaller.js';

// Punto de entrada de taller-vendo-auto.html.
const contenedor = document.getElementById('taller-app');
try {
  const catalogo = await CatalogoVendoAuto.cargar();
  new PantallaTaller({ contenedor, catalogo, taller: new TallerCarteles(catalogo) }).iniciar();
} catch (error) {
  console.error(error);
  contenedor.textContent = 'No se pudo cargar la página del taller.';
}
