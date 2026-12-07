import { Configuracion } from '../core/Configuracion.js';
import { PantallaPresupuesto } from './PantallaPresupuesto.js';
import { carrito } from './carritoCompartido.js';

// Punto de entrada de presupuesto.html. Acepta ?sector=industria o ?sector=particulares.
const configuracion = await Configuracion.cargar();
new PantallaPresupuesto({
  formulario: document.getElementById('form-presupuesto'),
  contenedorLista: document.getElementById('lista-presupuesto'),
  numeroWhatsApp: configuracion.contacto.whatsapp,
  carrito,
  sectorInicial: new URLSearchParams(location.search).get('sector') ?? ''
}).iniciar();
