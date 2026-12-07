import { Carrito } from '../core/Carrito.js';
import { AlmacenLocal } from '../core/AlmacenLocal.js';

// Un único carrito para toda la página (se guarda en el navegador de la persona).
export const carrito = new Carrito(new AlmacenLocal());

// Si la persona cambia el carrito en otra pestaña, esta se entera.
window.addEventListener('storage', () => carrito.recargar());
