import { Configuracion } from '../core/Configuracion.js';
import { CatalogoVendoAuto } from '../core/CatalogoVendoAuto.js';
import { PantallaGracias } from './PantallaGracias.js';
import { CLAVE_PEDIDO_VENDO_AUTO } from './PantallaVendoAuto.js';

// Punto de entrada de gracias-vendo-auto.html.
const contenedor = document.getElementById('gracias-app');
try {
  const [configuracion, catalogo] = await Promise.all([Configuracion.cargar(), CatalogoVendoAuto.cargar()]);
  new PantallaGracias({
    contenedor,
    catalogo,
    numeroWhatsApp: configuracion.contacto.whatsapp,
    clave: CLAVE_PEDIDO_VENDO_AUTO
  }).iniciar();
} catch (error) {
  console.error(error);
  contenedor.textContent = 'No se pudo cargar esta página. Escribinos por WhatsApp con tu comprobante de pago.';
}
