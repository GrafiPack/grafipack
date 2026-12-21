# Grafipack – Sitio nuevo (proyecto desde cero)

## Cómo trabajar con Sergio
- Sergio De Monaco es dueño de Grafipack, un negocio gráfico con local en Neuquén capital. Sabe de diseño gráfico, pero no es práctico con git, GitHub ni programación.
- Responder siempre en español, claro y sin tecnicismos. Explicar cada paso en palabras simples y de a un paso por vez.
- No ejecutar `git commit` ni `git push` por tu cuenta. Sergio sube los cambios con GitHub Desktop. Al terminar cada tarea, decirle exactamente qué botones tocar: escribir el Summary, "Commit to main" y "Push origin".
- Prefiere que sugieras ideas y le cuentes cómo lo resuelven otros sitios, en vez de limitarte a lo que pide.
- No inventar datos del negocio (teléfonos, mails, direcciones, textos de trabajos). Si falta un dato, pedirlo.
- Antes de cambios grandes, contarle el plan en pocas líneas. Después de cada etapa, mostrarle cómo verla (ver "Probar el sitio").

## Estado actual
- Repositorio: `GrafiPack/grafipack` en GitHub. Es **público**: nada privado puede entrar en él.
- Carpeta local: `C:\Users\Originales\Documents\_GrafiGestion\grafipack`.
- GitHub Pages ya está activo desde la rama `main`, carpeta raíz. Hay un `index.html` de prueba que dice "Sitio en construcción" y ya se ve publicado.
- El sitio viejo (`grafipack.ar`, repo WebPrecios) y la tienda de calcos se dejan de lado. Este sitio se construye de cero y no depende de ellos.

## Qué es el sitio
Un sitio de Grafipack que muestra trabajos reales y lleva al visitante a pedir presupuesto.

### A quién va dirigido
Dos sectores en un mismo sitio:
- **Industrial:** empresas, plantas y dueños de máquinas que necesitan cartelería y calcos de seguridad. Tono serio y profesional. Foco en cartelería y stickers de tamaño pequeño y mediano para seguridad industrial.
- **Público en general:** gente que busca stickers y otros trabajos. Tono más informal. Acá se usa la mascota de Grafipack.

### Objetivos (en este orden de encadenamiento)
1. Generar confianza con trabajos reales.
2. Que pidan presupuesto (acción principal de cada página).
3. A futuro, vender calcos por catálogo.

### Alcance de la primera versión (lo mínimo)
1. **Inicio:** una frase clara de qué hace Grafipack y dos entradas: "Industria" y "Particulares".
2. **Trabajos:** portfolio con una sola fila de filtros que se pueden combinar: sector (campo `sector` de cada trabajo) y tipo de trabajo (`data/config.json` → `trabajos.tipos`, cada tipo agrupa carpetas de `categoria`). Las tarjetas no llevan botón de pedido. Cada trabajo lleva foto y una descripción corta de qué es y cómo se hizo. **No nombrar clientes**: no hay permiso general de ellos.
3. **Pedir presupuesto:** sistema de presupuesto, sin carrito ni pago online. Formulario que llega por mail más un botón de WhatsApp con el mensaje ya armado.
4. **Contacto:** mail, WhatsApp, redes y zona de trabajo.

### Sección "Herramientas" (`herramientas.html`) – decidida después de la primera versión
Una página con cuatro bloques. Se pensó con referencia al sitio viejo, pero la lógica se reescribe en clases (no se copia nada). Aviso: `_material/referencia-sitio-viejo/` no existía cuando se hizo.
1. **Calculadora de pliego** (sin precios). Separa cálculo y dibujo:
   - `CalculadoraPliego` (`js/core`, sin DOM): recibe medida del pliego, medida de corte del calco, márgenes y medianiles. Calcula sobre el área útil (pliego menos márgenes), prueba la pieza normal y girada y elige la que da más piezas (si empatan, la normal). Una fila de n piezas ocupa `n*ancho + (n-1)*medianil`. La postura se centra dentro del área útil, no en la hoja. En pantalla solo se informa cuántos calcos entran.
   - `Postura` (`js/core`): resultado con `entra`, `motivo` (si no entra o los datos son inválidos), `filas`, `columnas`, `total`, `girada`, `aprovechamiento` (% del área total del pliego), `sobrante` (`area`, y `ancho`/`alto` de las franjas libres del área útil) y `piezas` (lista de `{x, y, ancho, alto, girada}`).
   - `DibujantePostura` (`js/frontend`): recibe una `Postura` y la dibuja en un `<svg>` (pliego, zona de márgenes y cada pieza). No calcula.
   - `PantallaCalculadoraPliego` (`js/frontend`) conecta el formulario con las dos clases anteriores.
   - **Solo pliegos fijos:** el visitante elige un pliego de la lista y escribe únicamente la medida del calco. No puede cambiar la medida del pliego, los márgenes ni los medianiles. La lista está en `data/config.json` (`calculadoraPliego.pliegos`: `{ nombre, ancho, alto }`, y opcionalmente `margenes` y `medianiles` propios; lo que no traiga se toma de `calculadoraPliego.margenes` y `.medianiles`). Clase: `PerfilPliego` (core).
   - Valores generales: margen 1 cm por lado y medianil 0,5 cm. Pliegos reales de Sergio: Papel Autoadhesivo 30 × 50 y Vinilo Autoadhesivo 60 × 100. Margen de 4 cm arriba; en los otros lados 2 cm el papel y 3 cm el vinilo. Unidad: cm.
2. **Calculadora de tamaño de impresión:** el visitante elige una imagen (también arrastrada o pegada con Ctrl+V), elige para qué la va a imprimir (tarjetas y folletos, afiches, gigantografías, cartelería) y se muestra la medida máxima para esa calidad. Los tipos y sus dpi salen de `config.json`, `tamanoImpresion.calidades` (`dpi`, y `dpiMinimo` si el tipo admite un rango). No se puede cambiar el dpi ni se avisa si la imagen no trae resolución: el cálculo usa solo los píxeles. La imagen se abre solo en el navegador: **no se sube a ningún servidor**. Clases: `CalculadoraTamanoImpresion` y `LectorMedidaImagen` (core; esta lee la medida del encabezado del archivo, sin abrir la imagen entera, para que las imágenes enormes no cuelguen la página) y `PantallaTamanoImpresion` (frontend).
3. **Materiales y soportes:** `data/materiales.json` (datos tomados del PDF de modelos de Sergio). Campos: `grupo`, `nombre`, `foto`, `uso`, `impresion`, `descripcion`. `Material`/`RepositorioMateriales` (core) y `PantallaMateriales` (frontend) los muestran en fichas con filtro interior/exterior. Los sistemas gráficos están en `sistemas-graficos.html`.
4. **Preguntas frecuentes:** salen de `config.json` (`preguntasFrecuentes`). Respuesta fija sobre el ancho de impresión: "Imprimimos hasta 160 cm de ancho. Los materiales vienen en distintos anchos y los trabajos más grandes se dividen en paneles."
   5. **Guía de Canva** (`guia-canva.html`): guía rápida para descargar un diseño de Canva listo para imprimir (PDF de impresión, CMYK, sangrado y márgenes). Armada a partir del PDF "Tips Canvas" de Sergio, con esquema propio del sangrado.
- Los estilos de `css/herramientas.css` usan colores provisorios; se reemplazan en la etapa 1 (Identidad).
- Estas páginas usan módulos de JavaScript y `fetch`, así que se ven con Go Live o publicadas, no abriendo el archivo con doble clic.

### Productos y categorías (`productos.html`, `categoria.html`)
- `productos.html` muestra tarjetas de **categoría** (ícono, nombre, frase, cantidad de productos). Sin precios.
- `categoria.html?c=<id>` es una sola plantilla para todas: descripción, productos (con botón de presupuesto) y "Trabajos realizados" (los trabajos vinculados en el campo `trabajos` de cada producto de `data/productos.json`; si no hay, la sección no aparece).
- Las categorías están en `data/categorias.json` (`id`, `nombre`, `frase`, `icono` opcional: si falta, usa el ícono del primer producto). El `nombre` debe ser igual al campo `categoria` de los productos. Una categoría **sin productos no se muestra**; un producto con categoría que no figura en el archivo se agrega al final solo con su nombre.
- Un producto puede tener **catálogo de diseños en PDF**: campo `catalogo` en `data/productos.json`, por ejemplo `"catalogo": { "archivo": "catalogos/esmerilados.pdf", "texto": "Ver catálogo de diseños" }` (`texto` es opcional; con `"solo": true` es el único botón de la tarjeta y no se muestra "Agregar al presupuesto", como en Vinilo esmerilado, donde el pedido se arma en el catálogo). Muestra un botón que abre el PDF en otra pestaña; sin el campo no se ve nada. Los PDF van en la carpeta `catalogos/`.
- **Esmerilado liso** tiene página propia (`esmerilado-liso.html`): elige ancho de rollo (`config.json` → `esmeriladoLiso.anchos`, hoy 60 y 120 cm) y metros; agrega al presupuesto con cantidad "N m" y medidas "Rollo de X cm de ancho". Lógica en `js/core/ConsultaEsmeriladoLiso.js`, pantalla en `js/frontend/PantallaEsmeriladoLiso.js`. Las fotos de `imagenes/esmerilado-liso/` son las de `imagenes/simulacion/` con el vidrio esmerilado por código (blur 12 px + velo blanco 58 %); se pueden cambiar por fotos reales.
- Si una categoría tiene un único producto con página propia (Vendo auto), la tarjeta lleva directo a esa página.
- Clases: `Categoria` y `RepositorioCategorias` (core), `TarjetaCategoria`, `PantallaProductos` y `PantallaCategoria` (frontend).

### Para más adelante (no hacer todavía)
- Formulario guiado de calcos de seguridad personalizados (primero sin vista previa en vivo).
- Catálogo de calcos por máquina.
- Brochure descargable de trabajos.
- Vincular con otros sitios de Grafipack.

## Diseño
- Moderno y minimalista, pensado primero para celular.
- La identidad (logo, colores, tipografía) sale de lo que Sergio ponga en `_material/logo/`. No inventar una identidad nueva sin consultarlo.
- La mascota de Grafipack se puede usar en distintas poses, pero **sin cambiar el personaje**. Se usa sobre todo en la parte de público en general.

## Arquitectura: programar en objetos y en 3 capas
Siempre que se pueda, el código se escribe con clases/objetos y se separa en tres capas. Cada capa solo conoce a la de abajo.

1. **Interfaz de usuario (lo visual):** HTML y CSS. Sin lógica.
2. **Lógica de frontend (presentación y estado):** JavaScript que responde a lo que hace la persona: filtrar trabajos, abrir una foto grande, mostrar u ocultar el formulario. Usa la capa de implementación y nunca contiene reglas del negocio.
3. **Lógica de implementación (negocio y datos):** clases que no tocan la pantalla. Ejemplos: `Trabajo`, `RepositorioTrabajos` (lee `data/trabajos.json`), `PedidoPresupuesto` (valida los datos), `ConstructorMensajeWhatsApp`, `Configuracion`.

### Estructura de carpetas
```
grafipack/
  CLAUDE.md
  index.html
  trabajos.html
  presupuesto.html
  contacto.html
  herramientas.html     (calculadoras, materiales y preguntas frecuentes)
  css/                  (capa 1: estilos)
  js/
    frontend/           (capa 2)
    core/               (capa 3)
  data/
    trabajos.json       (GENERADO por herramientas/generar-trabajos.ps1; no editar a mano)
    config.json         (datos de contacto, textos fijos, valores de las calculadoras, preguntas frecuentes)
    materiales.json     (listado de materiales; lo que falte queda como [COMPLETAR])
  imagenes/             (solo versiones optimizadas y livianas; imagenes/trabajos/ es generada)
  herramientas/         (generar-trabajos.bat/.ps1: arma trabajos.json y optimiza fotos)
  _material/            (material de Sergio; NO se sube a GitHub)
```

### Reglas técnicas
- HTML, CSS y JavaScript simples, sin frameworks ni herramientas de compilación: GitHub Pages sirve archivos estáticos.
- Todo funciona sin servidor propio. Para el formulario por mail, proponerle a Sergio un servicio de formularios para sitios estáticos (por ejemplo Formspree o Web3Forms) y dejar el WhatsApp como camino principal.
- Rutas relativas, para que el sitio funcione en `grafipack.github.io/grafipack/`.
- Accesible y liviano: textos alternativos en las imágenes, buen contraste, carga rápida.

## Carpeta de material (`_material/`)
Es donde Sergio pone fotos y datos. Al empezar, crear:
```
_material/
  logo/
  mascota/
  fotos/
    <categoria>/        (ej.: corporeas, pop, calcos; es una agrupación libre)
      <trabajo>/        (una carpeta por trabajo)
        portada.jpg     (foto principal; si falta se usa la primera por orden de nombre)
        otras fotos     (jpg o png)
        info.txt
  textos/        (datos.txt con WhatsApp, mail, redes y zona)
```
- **Decisión de organización:** los trabajos NO se separan en carpetas por sector. El sector sale del campo `sector` de cada `info.txt`, y de ahí sale el filtro del portfolio.
- Formato de `info.txt` (una línea por campo, `clave: valor`; ejemplo en `_material/fotos/PLANTILLA-info.txt`):
  ```
  titulo: ...
  sector: industria | particulares
  que es: ...
  como se hizo: ...
  publicar: si | no
  ```
- Solo se publican los trabajos con `publicar: si`. Sin `info.txt`, con otro valor o con sector inválido, se omiten.
- Para generar `data/trabajos.json` y optimizar las fotos, Sergio hace doble clic en `herramientas/generar-trabajos.bat` (usa PowerShell y .NET, que ya vienen con Windows; no instala nada). Cada vez borra y regenera `imagenes/trabajos/`.
- Cada entrada de `trabajos.json` tiene: `id`, `titulo`, `sector`, `categoria`, `queEs`, `comoSeHizo`, `portada` y `fotos` (cada foto con `grande` y `miniatura`).
- No se pueden usar fotos `.NEF` (RAW de cámara): hay que exportarlas a JPG antes.
- Crear un `.gitignore` en la raíz que incluya `_material/`, para que los originales pesados y los datos de clientes no se publiquen (el repo es público).
- Las fotos se optimizan a `imagenes/trabajos/` (versión grande de hasta 1600 px de ancho y miniatura de 600 px, en JPG, de menos de 300 KB cada una). Si hace falta una herramienta que no está instalada, avisarle a Sergio antes de instalar nada.
- No copiar a `imagenes/` ninguna foto donde se vea un nombre de cliente, un dato personal o una patente legible, sin consultarle.

## Probar el sitio
- Sergio tiene la extensión **Go Live** en VS Code. Para ver el sitio en su compu: abrir `index.html` y hacer clic en "Go Live" (abajo a la derecha). Se abre en el navegador y se actualiza al guardar.
- Para ver la versión publicada: `https://grafipack.github.io/grafipack/` (tarda uno o dos minutos después del push).

## Etapas (hacer una por vez y validar con Sergio antes de seguir)
1. **Identidad:** revisar `_material/logo` y `mascota`; proponer colores, tipografía y cómo se usa la mascota. Armar los estilos base en `css/`.
2. **Inicio:** página principal con las dos entradas.
3. **Trabajos:** portfolio con filtro, leyendo `data/trabajos.json`.
4. **Presupuesto y contacto:** formulario y botón de WhatsApp.
5. **Revisión:** probar en celular, revisar textos y publicar.

## Primera tarea al abrir esta sesión
1. Crear la carpeta `_material` con sus subcarpetas y el `.gitignore`.
2. Decirle a Sergio, en una lista corta, qué material necesitás de él para empezar la etapa 1 (logo, colores si los tiene, mascota, datos de contacto, y cuántas fotos de cada sector).
