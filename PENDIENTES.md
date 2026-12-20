# Pendientes de Grafipack

Lista de lo que falta. Lo que dice `[COMPLETAR]` en el sitio es algo que tiene que escribir Sergio.

## Lo que necesito de Sergio
- [ ] **Logo en PNG o SVG** (hoy en `_material/logo/` solo hay PDF). Con eso se definen los colores y la tipografía reales.
- [ ] **Mascota** (en `_material/mascota/` no hay archivos todavía).
- [ ] **Frase de presentación** de Grafipack para el inicio (hoy hay una provisoria).
- [x] **Redes**: por ahora solo Instagram (instagram.com/grafipack). Si suma otras, se agregan en `data/config.json` y en contacto.
- [x] **WhatsApp**: confirmado, `299 4224621` tiene WhatsApp.
- [x] **Dirección del local** (Remigio Bosch 655, Neuquén) y **horarios** (lunes a viernes de 9 a 17:30).
- [x] **Preguntas frecuentes**: las 5 respuestas están completas. Plazos: trabajos personalizados sin tiempo fijo (se informa con el presupuesto); cartel de Vendo auto, 24 a 48 horas hábiles desde que se confirma el pago. Envíos: sí se hacen fuera de Neuquén, se coordinan por WhatsApp.
- [ ] **Descripciones de 8 productos** (`data/productos.json`) y **"cómo se hizo" de los trabajos** (en el `info.txt` de cada trabajo, en `_material/fotos/`): hoy no se muestran en el sitio porque dicen `[COMPLETAR]`.
- [ ] **Trabajos reales**: una carpeta por trabajo en `_material/fotos/<categoria>/<trabajo>/` con su `info.txt`; después doble clic en `herramientas/generar-trabajos.bat`. Mientras `data/trabajos.json` esté vacío, el sitio muestra 6 trabajos de muestra (`data/trabajos-muestra.json`) y un aviso. Cuando haya trabajos reales, la muestra desaparece sola.
  - Las fotos `.NEF` hay que exportarlas a JPG.
  - Revisar que no se vea ningún nombre de cliente, dato personal ni patente.
- [ ] **Servicio de formularios** (Formspree o Web3Forms) si querés el envío por mail. El botón "Enviar por mail" está desactivado hasta entonces; WhatsApp ya funciona.

## Categorías de productos
Ya funcionan `productos.html` (categorías) y `categoria.html` (productos + trabajos realizados). Hay 13 categorías en `data/categorias.json`; solo se ven las que tienen productos (hoy 6). Falta:
- [ ] **Cargar productos** en las categorías nuevas: Gigantografías y gran formato, Carteles comerciales, Imprenta digital, Corte plotter, Láser CO2, Murales y Merchandising (en `data/productos.json`, con su ícono en `imagenes/iconos/`).
- [ ] **Catálogo de diseños de esmerilados** (solo para "Vinilo esmerilado"; "Esmerilado liso" no lleva): el PDF actual tiene el logo, el teléfono y la web viejos. Re-exportarlo con los datos nuevos (que pese menos de 3,8 MB para subirlo desde acá, o copiarlo a `catalogos/esmerilados.pdf` con GitHub Desktop) y agregar el campo `catalogo` al producto (ver `CLAUDE.md`). El botón ya está preparado.
- [ ] **Ajustar las frases** de cada categoría (`data/categorias.json`).
- [ ] **Íconos** para los productos nuevos (si no, la tarjeta queda sin dibujo).
- [ ] Fotos de trabajos para Stickers y Rotulado de vehículos (hoy sus categorías no muestran trabajos realizados o muestran pocos).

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
- [x] **Links de Mercado Pago**: se usa un solo link sin monto para todas las opciones y el cliente escribe el importe (decidido así). Los precios están en `data/precios-vendo-auto.txt`.
- [x] **Color del vinilo**: solo se corta en blanco; otros colores se consultan (la página ya lo avisa). Más adelante se puede sumar la opción de elegir color.
- [x] **Retiro** del cartel: se avisa por WhatsApp para que pase a retirarlo en horario comercial (la página ya lo dice).
- [ ] **Página del taller** (no está en el menú): `taller-vendo-auto.html`. Se pega el "Código de pedido" que llega por WhatsApp y se bajan los SVG para el plotter (el pack baja 3 archivos).
- [x] El archivo de corte ya se probó y funciona. Si hace falta ajustar, las cajas de texto de cada modelo están en `data/vendo-auto.json`.
- [ ] **Planilla de pedidos**: ya funciona (cuenta grafipack.gestion). Cada pedido se anota solo en la planilla "Pedidos" y el corte se descarga desde el enlace "Ver pedido" (no se guardan archivos en Drive). Se registra al tocar "Pagar" o "Enviar por WhatsApp"; la columna "Pagó" la completás vos. Hay que borrar las filas de prueba (las que dicen PRUEBA). El texto del programa está en `herramientas/vendo-auto-planilla.gs` y la dirección y la clave en `data/vendo-auto.json` (`planilla`).
- [ ] **Redirección de Mercado Pago**: en cada link de pago (chico, mediano, grande y pack), poner como sitio de redirección `https://grafipack.github.io/grafipack/gracias.html` (sirve para cualquier pago). Si viene de Vendo auto muestra el pedido y el botón de WhatsApp para mandarlo con el comprobante. Ojo: no comprueba el pago, el comprobante lo revisás vos.
