/* ==========================================================================
   main.js — Capa de COMPORTAMIENTO
   Solo mejora lo que el HTML ya hace por sí solo:
   1) Menú plegable en celular.
   2) Aviso provisorio en el formulario de presupuesto (aún sin envío).
   Las calculadoras NO están aquí: están pausadas (ver PENDIENTES.md).
   ========================================================================== */

// Se marca de inmediato (el script se carga en <head>) para evitar parpadeos.
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', function () {
  // 1) Menú de navegación
  var boton = document.querySelector('.nav-toggle');
  var menu = document.getElementById('site-nav');

  if (boton && menu) {
    boton.addEventListener('click', function () {
      var abierto = menu.classList.toggle('is-open');
      boton.setAttribute('aria-expanded', String(abierto));
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) {
        menu.classList.remove('is-open');
        boton.setAttribute('aria-expanded', 'false');
        boton.focus();
      }
    });
  }

  // 2) Formulario de presupuesto: todavía no envía datos
  var form = document.querySelector('[data-form-presupuesto]');
  var estado = document.querySelector('.form__status');

  if (form && estado) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      estado.textContent = '[COMPLETAR] El envío del formulario aún no está configurado.';
    });
  }
});
