/**
 * Grafipack · Vendo auto → planilla de Google + carpeta de Drive.
 *
 * Este texto NO corre en el sitio: se pega en Google Apps Script, dentro de la
 * cuenta de Grafipack (ver pasos en PENDIENTES.md, sección "Vendo auto").
 *
 * Recibe cada pedido que el sitio manda y lo anota como una fila nueva en la planilla.
 * No recibe archivos: la columna "Ver pedido" abre el taller, que genera el corte.
 * Las columnas "Pagó" y "Estado" las completa Sergio a mano.
 */

// Palabra clave simple para frenar pedidos que no vengan del sitio.
// Tiene que ser la MISMA que se carga en data/vendo-auto.json (planilla.clave).
var CLAVE = 'CAMBIAR-POR-UNA-CLAVE-PROPIA';

var NOMBRE_HOJA = 'Pedidos';
var ENCABEZADOS = ['Fecha', 'Cliente', 'Teléfono', 'Modelo', 'Tamaño / pack', 'Texto del cartel',
  'Código de pedido', 'Archivos SVG', 'Pagó', 'Estado', 'Ver pedido'];
var MAX_POR_DIA = 30; // tope de pedidos por día; subirlo si hay más pedidos reales
var URL_TALLER = 'https://grafipack.github.io/grafipack/taller-vendo-auto.html?codigo=';

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var d = JSON.parse(e.postData.contents);
    if (d.clave !== CLAVE) return responder({ ok: false, error: 'clave' });
    var codigo = String(d.codigo || '');
    if (codigo.length > 600 || !/^GP-[A-Za-z0-9._]+-[0-9A-Z]{2}$/.test(codigo)) return responder({ ok: false, error: 'codigo' });
    if (!/^[0-9 ]{6,20}$/.test(String(d.telefono || '')) || !d.nombre || !d.modelo || !d.opcion) {
      return responder({ ok: false, error: 'datos' });
    }

    var hoja = obtenerHoja();
    if (yaExiste(hoja, codigo)) return responder({ ok: true, repetido: true });
    if (pedidosDeHoy(hoja) >= MAX_POR_DIA) return responder({ ok: false, error: 'tope' });

    hoja.appendRow([
      new Date(), comoTexto(d.nombre, 80), comoTexto(d.telefono, 40), comoTexto(d.modelo, 80), comoTexto(d.opcion, 80),
      comoTexto(d.texto, 120), codigo, '', '', 'Pendiente',
      '=HYPERLINK("' + URL_TALLER + codigo + '","Abrir pedido")'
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

function pedidosDeHoy(hoja) {
  var ultima = hoja.getLastRow();
  if (ultima < 2) return 0;
  var hoy = new Date().toDateString();
  return hoja.getRange(2, 1, ultima - 1, 1).getValues().filter(function (f) {
    return f[0] instanceof Date && f[0].toDateString() === hoy;
  }).length;
}

function yaExiste(hoja, codigo) {
  var ultima = hoja.getLastRow();
  if (ultima < 2) return false;
  var codigos = hoja.getRange(2, 7, ultima - 1, 1).getValues();
  for (var i = 0; i < codigos.length; i++) if (codigos[i][0] === codigo) return true;
  return false;
}

// Guarda lo recibido como texto: si empieza como una fórmula, se le antepone un apóstrofo.
function comoTexto(t, max) {
  var s = String(t == null ? '' : t).slice(0, max);
  return /^\s*[=+\-@]/.test(s) ? "'" + s : s;
}
function responder(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
