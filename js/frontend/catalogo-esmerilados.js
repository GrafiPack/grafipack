import { Configuracion } from '../core/Configuracion.js';
import { ConstructorMensajeWhatsApp } from '../core/ConstructorMensajeWhatsApp.js';
import { RepositorioDisenos } from '../core/RepositorioDisenos.js';
import { PantallaCatalogoEsmerilados } from './PantallaCatalogoEsmerilados.js';
import { VentanaSimulador } from './VentanaSimulador.js';
import { carrito } from './carritoCompartido.js';

// Punto de entrada de catalogo-esmerilados.html.
const repositorio = new RepositorioDisenos();
const configuracion = await Configuracion.cargar();
const dialogo = document.getElementById('simulador');
const ventana = new VentanaSimulador({
  dialogo,
  fondos: await repositorio.fondos(),
  carrito,
  mensajes: new ConstructorMensajeWhatsApp(configuracion.contacto.whatsapp)
});
dialogo.addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));
const pantalla = new PantallaCatalogoEsmerilados({ raiz: document.getElementById('catalogo'), repositorio, ventana });
await pantalla.iniciar();
// ?sim=CODIGO recrea la simulación tal como la dejó una persona al pedir su presupuesto.
const codigoSim = new URLSearchParams(location.search).get('sim');
if (codigoSim) await ventana.abrirDesdeCodigo(codigoSim, pantalla.disenos);
