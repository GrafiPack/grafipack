import { Configuracion } from '../core/Configuracion.js';
import { RepositorioTrabajos } from '../core/RepositorioTrabajos.js';
import { RepositorioProductos } from '../core/RepositorioProductos.js';
import { PantallaPreguntas } from './PantallaPreguntas.js';
import { TarjetaTrabajo } from './TarjetaTrabajo.js';
import { TarjetaProducto } from './TarjetaProducto.js';
import { carrito } from './carritoCompartido.js';

// Punto de entrada de index.html: productos, 4 trabajos destacados y un adelanto de preguntas.
const configuracion = await Configuracion.cargar();
const [trabajos, productos] = await Promise.all([new RepositorioTrabajos().cargar(), new RepositorioProductos().cargar()]);

// Un producto de cada categoría, para dar una idea del catálogo.
const unoPorCategoria = productos.categorias().map((c) => productos.porCategoria(c)[0]);
document.getElementById('productos-lista').replaceChildren(
  ...unoPorCategoria.map((p) => new TarjetaProducto(p, carrito).crear())
);

const tarjetas = trabajos
  .destacados(4)
  .map((t) => new TarjetaTrabajo(t, productos.porTrabajo(t.id), carrito).crear());
document.getElementById('destacados-lista').replaceChildren(...tarjetas);
document.getElementById('aviso-muestra').hidden = !trabajos.esMuestra;

new PantallaPreguntas(
  document.getElementById('preguntas-lista'),
  configuracion.preguntasFrecuentes.slice(0, 3)
).iniciar();
