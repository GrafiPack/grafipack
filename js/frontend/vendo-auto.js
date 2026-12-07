import { Configuracion } from '../core/Configuracion.js';
import { CatalogoVendoAuto } from '../core/CatalogoVendoAuto.js';
import { TallerCarteles } from '../core/TallerCarteles.js';
import { PantallaVendoAuto } from './PantallaVendoAuto.js';

// Punto de entrada de vendo-auto.html.
const contenedor = document.getElementById('vendo-auto-app');
try {
  const [configuracion, catalogo] = await Promise.all([Configuracion.cargar(), CatalogoVendoAuto.cargar()]);
  await new PantallaVendoAuto({
    contenedor,
    catalogo,
    taller: new TallerCarteles(catalogo),
    numeroWhatsApp: configuracion.contacto.whatsapp
  }).iniciar();
} catch (error) {
  console.error(error);
  contenedor.textContent = 'No se pudo cargar esta página. Probá recargar o escribinos por WhatsApp.';
}
