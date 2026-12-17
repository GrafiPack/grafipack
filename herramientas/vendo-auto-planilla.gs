/**
 * Grafipack · Vendo auto → planilla de Google + carpeta de Drive.
 *
 * Este texto NO corre en el sitio: se pega en Google Apps Script, dentro de la
 * cuenta de Grafipack (ver pasos en PENDIENTES.md, sección "Vendo auto").
 *
 * Recibe cada pedido que el sitio manda, lo anota como una fila nueva en la
 * planilla y guarda los archivos SVG de corte en una carpeta de Drive.
 * Las columnas "Pagó" y "Estado" las completa Sergio a mano.
 */

// Palabra clave simple para frenar pedidos que no vengan del sitio.
// Tiene que ser la MISMA que se carga en data/config.json (vendoAuto.planillaClave).
var CLAVE = 'CAMBIAR-POR-UNA-CLAVE-PROPIA';

var NOMBRE_HOJA = 'Pedidos';
var NOMBRE_CARPETA = 'Vendo auto - archivos de corte';
var ENCABEZADOS = ['Fecha', 'Cliente', 'Teléfono', 'Modelo', 'Tamaño / pack', 'Texto del cartel',
  'Código de pedido', 'Archivos SVG', 'Pagó', 'Estado', 'Ver pedido'];
var MAX_SVG = 400000; // caracteres por archivo, para no llenar el Drive con basura
var CARPETA_PADRE = 'Web'; // la carpeta de archivos de corte va dentro de esta
var URL_TALLER = 'https://grafipack.github.io/grafipack/taller-vendo-auto.html?codigo=';

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var d = JSON.parse(e.postData.contents);
    if (d.clave !== CLAVE) return responder({ ok: false, error: 'clave' });
    if (!d.codigo || String(d.codigo).indexOf('GP-') !== 0) return responder({ ok: false, error: 'codigo' });

    var hoja = obtenerHoja();
    if (yaExiste(hoja, d.codigo)) return responder({ ok: true, repetido: true });

    var carpeta = obtenerCarpeta();
    var enlaces = [];
    (d.archivos || []).slice(0, 6).forEach(function (a) {
      var svg = String(a.svg || '');
      if (!svg || svg.length > MAX_SVG || svg.indexOf('<svg') < 0) return;
      var nombre = limpiarNombre(String(d.nombre || 'cliente')) + '_' + limpiarNombre(String(a.nombre || 'cartel.svg'));
      var archivo = carpeta.createFile(nombre, svg, 'image/svg+xml');
      enlaces.push(archivo.getUrl());
    });

    hoja.appendRow([
      new Date(), cortar(d.nombre, 80), cortar(d.telefono, 40), cortar(d.modelo, 80), cortar(d.opcion, 80),
      cortar(d.texto, 120), String(d.codigo).slice(0, 600), enlaces.join('\n'), '', 'Pendiente',
      '=HYPERLINK("' + URL_TALLER + String(d.codigo).replace(/[^A-Za-z0-9_\-]/g, '') + '","Abrir pedido")'
    ]);
    return responder({ ok: true });
  } catch (err) {
    return responder({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

// Sirve para comprobar desde el navegador que el programa está publicado.
function doGet() { return responder({ ok: true, servicio: 'Grafipack vendo auto' }); }

function obtenerHoja() {
  var libro = SpreadsheetApp.getActiveSpreadsheet();
  var hoja = libro.getSheetByName(NOMBRE_HOJA);
  if (!hoja) {
    hoja = libro.insertSheet(NOMBRE_HOJA);
    hoja.appendRow(ENCABEZADOS);
    hoja.setFrozenRows(1);
    hoja.getRange(1, 1, 1, ENCABEZADOS.length).setFontWeight('bold');
    var estados = SpreadsheetApp.newDataValidation().requireValueInList(['Pendiente', 'Hecho', 'Entregado'], true).build();
    hoja.getRange('J2:J2000').setDataValidation(estados);
    var pago = SpreadsheetApp.newDataValidation().requireValueInList(['Sí', 'No'], true).build();
    hoja.getRange('I2:I2000').setDataValidation(pago);
  }
  // La planilla ya existía sin la columna "Ver pedido": se agrega el encabezado.
  if (!hoja.getRange(1, ENCABEZADOS.length).getValue()) {
    hoja.getRange(1, ENCABEZADOS.length).setValue(ENCABEZADOS[ENCABEZADOS.length - 1]).setFontWeight('bold');
  }
  return hoja;
}

function obtenerCarpeta() {
  var padre = buscarOCrear(DriveApp.getRootFolder(), CARPETA_PADRE);
  var dentro = padre.getFoldersByName(NOMBRE_CARPETA);
  if (dentro.hasNext()) return dentro.next();
  // Si la carpeta estaba suelta en Mi unidad, se mueve adentro de "Web".
  var suelta = DriveApp.getRootFolder().getFoldersByName(NOMBRE_CARPETA);
  if (suelta.hasNext()) return suelta.next().moveTo(padre);
  return padre.createFolder(NOMBRE_CARPETA);
}

function buscarOCrear(base, nombre) {
  var it = base.getFoldersByName(nombre);
  return it.hasNext() ? it.next() : base.createFolder(nombre);
}

function yaExiste(hoja, codigo) {
  var ultima = hoja.getLastRow();
  if (ultima < 2) return false;
  var codigos = hoja.getRange(2, 7, ultima - 1, 1).getValues();
  for (var i = 0; i < codigos.length; i++) if (codigos[i][0] === codigo) return true;
  return false;
}

function cortar(t, max) { return String(t == null ? '' : t).slice(0, max); }
function limpiarNombre(t) { return t.replace(/[^\w.\-áéíóúñÁÉÍÓÚÑ ]+/g, '').trim().slice(0, 40) || 'archivo'; }
function responder(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
