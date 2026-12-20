function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto) el.textContent = texto;
  return el;
}

function enlace(texto, href, clase) {
  const a = crear('a', clase, texto);
  a.href = href;
  return a;
}

/** Dibuja el menú (cabecera) y el pie comunes a todas las páginas. Solo presentación. */
export class MarcoSitio {
  constructor(configuracion, archivoActual, carrito) {
    this.sitio = configuracion.sitio;
    this.contacto = configuracion.contacto;
    this.archivoActual = archivoActual;
    this.carrito = carrito;
  }

  static archivoDeLaRuta(ruta) {
    return ruta.split('/').pop() || 'index.html';
  }

  dibujarCabecera(contenedor) {
    const barra = crear('div', 'contenedor barra');
    const marca = enlace('', 'index.html', 'marca');
    const logo = document.createElement('img');
    logo.src = 'imagenes/logo/logo-blanco.svg';
    logo.alt = this.sitio.nombre;
    marca.append(logo);

    const boton = crear('button', 'boton-menu', 'Menú');
    boton.type = 'button';
    boton.setAttribute('aria-expanded', 'false');
    boton.setAttribute('aria-controls', 'menu-principal');

    const nav = crear('nav');
    nav.id = 'menu-principal';
    nav.setAttribute('aria-label', 'Principal');
    for (const item of this.sitio.menu.filter((i) => !i.soloPie)) {
      const a = enlace(item.texto, item.href, item.destacado ? 'destacado' : '');
      // La página de una categoría cuenta como parte de "Productos".
      const actual = this.archivoActual === 'categoria.html' ? 'productos.html' : this.archivoActual;
      if (item.href === actual) a.setAttribute('aria-current', 'page');
      if (item.carrito) {
        this.#vincularContador(a, item.texto);
      }
      nav.append(a);
    }

    boton.addEventListener('click', () => {
      const abierto = nav.classList.toggle('abierto');
      boton.setAttribute('aria-expanded', String(abierto));
    });

    barra.append(marca, boton, nav);
    contenedor.replaceChildren(barra);
  }

  /** El enlace del carrito muestra cuántos productos hay y se actualiza solo. */
  #vincularContador(a, texto) {
    const poner = () => {
      const n = this.carrito.cantidadDeProductos;
      a.textContent = n > 0 ? `${texto} (${n})` : texto;
    };
    this.carrito.alCambiar(poner);
    poner();
  }

  dibujarPie(contenedor) {
    const c = this.contacto;
    const interior = crear('div', 'contenedor');
    const columnas = crear('div', 'columnas');

    const quienes = crear('div');
    quienes.append(crear('h2', '', this.sitio.nombre), crear('p', '', c.zona));

    const contactoCol = crear('div');
    const lista = crear('ul');
    const wa = crear('li');
    wa.append(enlace(`WhatsApp ${c.whatsappVisible}`, `https://wa.me/${c.whatsapp}`));
    const mail = crear('li');
    mail.append(enlace(c.mail, `mailto:${c.mail}`));
    const redes = crear('li');
    redes.append(enlace(c.redes, c.instagram));
    lista.append(wa, mail, redes);
    contactoCol.append(crear('h2', '', 'Contacto'), lista);

    const paginas = crear('div');
    const listaPaginas = crear('ul');
    for (const item of this.sitio.menu) {
      const li = crear('li');
      li.append(enlace(item.texto, item.href));
      listaPaginas.append(li);
    }
    paginas.append(crear('h2', '', 'Páginas'), listaPaginas);

    columnas.append(quienes, contactoCol, paginas);
    const legal = crear('p', 'legal', `© ${new Date().getFullYear()} ${this.sitio.nombre}`);
    interior.append(columnas, legal);
    contenedor.replaceChildren(interior);
  }
}
