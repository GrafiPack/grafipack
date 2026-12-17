# Pendientes de Grafipack

Lista de lo que falta. Lo que dice `[COMPLETAR]` en el sitio es algo que tiene que escribir Sergio.

## Lo que necesito de Sergio
- [ ] **Logo en PNG o SVG** (hoy en `_material/logo/` solo hay PDF). Con eso se definen los colores y la tipografía reales.
- [ ] **Mascota** (en `_material/mascota/` no hay archivos todavía).
- [ ] **Frase de presentación** de Grafipack para el inicio (hoy hay una provisoria).
- [ ] **Redes**: en cuáles está (Instagram, Facebook…) y los enlaces. Hoy solo sabemos que se llaman `grafipack`.
- [ ] **WhatsApp**: confirmar que `299 4224621` es un celular con WhatsApp. El botón usa el formato `54 9 299 4224621`; si fuera otro formato, se corrige en `data/config.json` (`contacto.whatsapp`).
- [ ] **Dirección del local** y **horarios** (`contacto.direccionLocal` y `contacto.horarios`).
- [ ] **Respuestas de las preguntas frecuentes** (4 de las 5 están en `[COMPLETAR]`, en `data/config.json`).
- [ ] **Trabajos reales**: una carpeta por trabajo en `_material/fotos/<categoria>/<trabajo>/` con su `info.txt`; después doble clic en `herramientas/generar-trabajos.bat`. Mientras `data/trabajos.json` esté vacío, el sitio muestra 6 trabajos de muestra (`data/trabajos-muestra.json`) y un aviso. Cuando haya trabajos reales, la muestra desaparece sola.
  - Las fotos `.NEF` hay que exportarlas a JPG.
  - Revisar que no se vea ningún nombre de cliente, dato personal ni patente.
- [ ] **Servicio de formularios** (Formspree o Web3Forms) si querés el envío por mail. El botón "Enviar por mail" está desactivado hasta entonces; WhatsApp ya funciona.

## Calculadoras (NO se tocaron en esta etapa)
Quedaron como estaban; solo se les puso el menú y el pie comunes. Siguen pendientes:
- [ ] **Calculadora de tamaño de impresión**: revisarla y probarla con imágenes reales.
- [ ] **Materiales**: completar `data/materiales.json` (hoy hay 3 filas vacías).
- [ ] Revisar el aspecto de las calculadoras con los colores definitivos.

## Del sitio (para después)
- [ ] Etapa 1 – Identidad: colores y tipografía definitivos (hoy son provisorios, ver `css/base.css`).
- [ ] Abrir una foto en grande al tocar un trabajo.
- [ ] Páginas propias para "Industria" y "Particulares" (hoy las dos entradas llevan a Trabajos filtrado).
- [ ] Usar la mascota en la parte de particulares.
- [ ] Probar en celular, revisar textos y publicar.
- [ ] Más adelante (no hacer todavía): formulario guiado de calcos de seguridad, catálogo de calcos por máquina, brochure descargable, vínculo con otros sitios de Grafipack.

## Vendo auto
La página `vendo-auto.html` ya funciona: el cliente elige modelo y tamaño, escribe sus datos y ve la vista previa en vivo. Falta:
- [ ] **Links de Mercado Pago** del mediano, grande y pack: se cargan en `data/precios-vendo-auto.txt` (líneas `pago mediano:`, etc.). Ya están los precios y el link del chico.
- [x] **Color del vinilo**: solo se corta en blanco; otros colores se consultan (la página ya lo avisa). Más adelante se puede sumar la opción de elegir color.
- [ ] **Retiro o envío** del cartel (para avisarle al cliente).
- [ ] **Página del taller** (no está en el menú): `taller-vendo-auto.html`. Se pega el "Código de pedido" que llega por WhatsApp y se bajan los SVG para el plotter (el pack baja 3 archivos).
- [x] El archivo de corte ya se probó y funciona. Si hace falta ajustar, las cajas de texto de cada modelo están en `data/vendo-auto.json`.
- [ ] **Planilla de pedidos**: ya funciona (cuenta grafipack.gestion). Cada pedido se anota solo en la planilla "Pedidos" y el corte se descarga desde el enlace "Ver pedido" (no se guardan archivos en Drive). Se registra al tocar "Pagar" o "Enviar por WhatsApp"; la columna "Pagó" la completás vos. Hay que borrar las filas de prueba (las que dicen PRUEBA). El texto del programa está en `herramientas/vendo-auto-planilla.gs` y la dirección y la clave en `data/vendo-auto.json` (`planilla`).
- [ ] **Redirección de Mercado Pago**: en cada link de pago (chico, mediano, grande y pack), poner como sitio de redirección `https://grafipack.github.io/grafipack/gracias.html` (sirve para cualquier pago). Si viene de Vendo auto muestra el pedido y el botón de WhatsApp para mandarlo con el comprobante. Ojo: no comprueba el pago, el comprobante lo revisás vos.
