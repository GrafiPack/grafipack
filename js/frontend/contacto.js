import { Configuracion } from '../core/Configuracion.js';

// Punto de entrada de contacto.html: completa cada dato desde data/config.json.
const { contacto } = await Configuracion.cargar();
const enlaces = {
  whatsapp: { texto: contacto.whatsappVisible, href: `https://wa.me/${contacto.whatsapp}` },
  mail: { texto: contacto.mail, href: `mailto:${contacto.mail}` },
  instagram: { texto: contacto.redes, href: contacto.instagram }
};
const textos = {
  zona: contacto.zona,
  direccionLocal: contacto.direccionLocal,
  horarios: contacto.horarios
};

for (const el of document.querySelectorAll('[data-contacto]')) {
  const clave = el.dataset.contacto;
  if (enlaces[clave]) {
    el.textContent = enlaces[clave].texto;
    el.href = enlaces[clave].href;
  } else if (clave in textos) {
    el.textContent = textos[clave];
  }
}
