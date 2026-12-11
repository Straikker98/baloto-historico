/** Backend del histórico Baloto. Script vinculado a la hoja baloto-db. */
const BASE = 'https://www.baloto.com';
const PRIMER_SORTEO = 1671;          // 22-abr-2017: inicio del formato 5/43 + 1/16
const MAX_POR_EJECUCION = 40;
const LIMITE_MS = 4.5 * 60 * 1000;   // Apps Script corta a los 6 minutos
const PAUSA_MS = 2000;
const COLUMNAS = ['fecha', 'sorteo', 'tipo', 'n1', 'n2', 'n3', 'n4', 'n5', 'superbalota'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
  'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/* ---------- Lectura de la página (funciones puras) ---------- */

function ultimoSorteo(html) {
  const nums = (html.match(/resultados-baloto\/\d+/g) || []).map(s => Number(s.split('/')[1]));
  if (!nums.length) throw new Error('No se encontraron sorteos en /resultados');
  return Math.max.apply(null, nums);
}

function leerDetalle(html) {
  const cab = html.match(/SORTEO\s+([\d.]+)/);
  if (!cab) return null;   // sorteo inexistente: el sitio redirige a /resultados
  const fecha = html.slice(cab.index).match(/(\d{1,2}) de ([A-Za-z]+) de (\d{4})/);
  const ini = html.indexOf('class="container-balls-results"');
  if (!fecha || ini < 0) return null;
  const bloque = html.slice(ini, ini + 4000);
  const sacar = clase => (bloque.match(new RegExp(clase + '[^>]*>\\s*\\d+', 'g')) || [])
    .map(s => Number(s.match(/\d+$/)[0]));
  const mes = MESES.indexOf(fecha[2].toLowerCase()) + 1;
  return {
    sorteo: Number(cab[1].replace(/\./g, '')),
    fecha: mes ? fecha[3] + '-' + ('0' + mes).slice(-2) + '-' + ('0' + fecha[1]).slice(-2) : '',
    numeros: sacar('yellow-ball').slice(0, 5),
    superbalota: sacar('red-ball')[0]
  };
}

function validar(d, pedido) {
  if (!d) return 'página sin resultado';
  if (d.sorteo !== pedido) return 'llegó el sorteo ' + d.sorteo;
  if (!d.fecha) return 'fecha no reconocida';
  const n = d.numeros;
  if (n.length !== 5 || new Set(n).size !== 5 || n.some(x => x < 1 || x > 43)) return 'números inválidos: ' + n;
  if (!(d.superbalota >= 1 && d.superbalota <= 16)) return 'superbalota inválida: ' + d.superbalota;
  return '';
}

/* ---------- Hoja ---------- */

function hoja_(nombre, encabezados) {
  const ss = SpreadsheetApp.getActive();
  let h = ss.getSheetByName(nombre);
  if (!h) h = ss.insertSheet(nombre);
  if (h.getLastRow() === 0) h.appendRow(encabezados);
  return h;
}

function crearHojas() {
  hoja_('sorteos', COLUMNAS).getRange('A:A').setNumberFormat('@');
  hoja_('log', ['fechaHora', 'accion', 'sorteo', 'estado', 'detalle']);
}

function log_(accion, sorteo, estado, detalle) {
  hoja_('log', ['fechaHora', 'accion', 'sorteo', 'estado', 'detalle'])
    .appendRow([new Date(), accion, sorteo, estado, String(detalle || '')]);
}

function leerSorteos_() {
  const valores = hoja_('sorteos', COLUMNAS).getDataRange().getValues().slice(1);
  const zona = SpreadsheetApp.getActive().getSpreadsheetTimeZone();
  return valores.filter(f => f[1] !== '').map(f => ({
    fecha: f[0] instanceof Date ? Utilities.formatDate(f[0], zona, 'yyyy-MM-dd') : String(f[0]),
    sorteo: Number(f[1]),
    tipo: String(f[2]),
    n: f.slice(3, 8).map(Number),
    sb: Number(f[8])
  }));
}

/* ---------- Actualización ---------- */

function descargar_(ruta) {
  const r = UrlFetchApp.fetch(BASE + ruta, { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error('HTTP ' + r.getResponseCode() + ' en ' + ruta);
  return r.getContentText();
}

/** Ejecutar primero: confirma que Apps Script puede leer el sitio. */
function probarFuente() {
  const ultimo = ultimoSorteo(descargar_('/resultados'));
  Utilities.sleep(PAUSA_MS);
  Logger.log('Último sorteo: ' + ultimo);
  Logger.log(JSON.stringify(leerDetalle(descargar_('/resultados-baloto/' + ultimo))));
}

function completarFaltantes() {
  const candado = LockService.getScriptLock();
  if (!candado.tryLock(5000)) return;
  const inicio = Date.now();
  try {
    crearHojas();
    const hay = new Set(leerSorteos_().map(s => s.sorteo + '|' + s.tipo));
    const ultimo = ultimoSorteo(descargar_('/resultados'));
    const faltan = [];
    for (let n = PRIMER_SORTEO; n <= ultimo; n++) {
      if (!hay.has(n + '|Baloto') || !hay.has(n + '|Revancha')) faltan.push(n);
    }
    const hoja = hoja_('sorteos', COLUMNAS);
    let nuevos = 0;
    for (const n of faltan.slice(0, MAX_POR_EJECUCION)) {
      if (Date.now() - inicio > LIMITE_MS) break;
      try {
        const filas = [];
        let error = '';
        for (const tipo of ['Baloto', 'Revancha']) {
          Utilities.sleep(PAUSA_MS);
          const d = leerDetalle(descargar_('/resultados-' + tipo.toLowerCase() + '/' + n));
          error = validar(d, n);
          if (error) { error = tipo + ': ' + error; break; }
          if (!hay.has(n + '|' + tipo)) filas.push([d.fecha, n, tipo].concat(d.numeros, d.superbalota));
        }
        if (error) { log_('completar', n, 'omitido', error); continue; }  // los dos o ninguno
        hoja.getRange(hoja.getLastRow() + 1, 1, filas.length, COLUMNAS.length).setValues(filas);
        nuevos++;
      } catch (e) {
        log_('completar', n, 'error', e.message);
      }
    }
    if (nuevos) {
      hoja.getRange(2, 1, hoja.getLastRow() - 1, COLUMNAS.length)
        .sort([{ column: 2, ascending: true }, { column: 3, ascending: true }]);
    }
    log_('completar', ultimo, 'ok', nuevos + ' nuevos de ' + faltan.length + ' faltantes');
  } catch (e) {
    log_('completar', '', 'error', e.message);
    throw e;   // Google avisa por correo cuando falla un activador
  } finally {
    candado.releaseLock();
  }
}

function instalarActivadores() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'completarFaltantes')
    .forEach(t => ScriptApp.deleteTrigger(t));
  const nuevo = () => ScriptApp.newTrigger('completarFaltantes').timeBased().inTimezone('America/Bogota');
  [ScriptApp.WeekDay.MONDAY, ScriptApp.WeekDay.WEDNESDAY, ScriptApp.WeekDay.SATURDAY]
    .forEach(dia => nuevo().onWeekDay(dia).atHour(23).nearMinute(45).create());
  nuevo().everyDays(1).atHour(7).create();   // respaldo
}

/* ---------- Instalación ---------- */

/** Ejecutar una sola vez desde el editor: carga el histórico, lo completa y programa las actualizaciones. */
function instalar() {
  crearHojas();
  const hoja = hoja_('sorteos', COLUMNAS);
  if (hoja.getLastRow() === 1) {
    const csv = UrlFetchApp.fetch('https://straikker98.github.io/baloto-historico/sorteos.csv').getContentText();
    const filas = Utilities.parseCsv(csv.trim()).slice(1)
      .map(f => f.map((v, i) => (i === 0 || i === 2 ? v : Number(v))));
    hoja.getRange(2, 1, filas.length, COLUMNAS.length).setValues(filas);
  }
  completarFaltantes();
  instalarActivadores();
  Logger.log('Listo: ' + (hoja.getLastRow() - 1) + ' filas en la hoja.');
}

/* ---------- API de solo lectura ---------- */

function doGet() {
  const sorteos = leerSorteos_();
  const actualizado = sorteos.reduce((m, s) => (s.fecha > m ? s.fecha : m), '');
  return ContentService.createTextOutput(JSON.stringify({ actualizado: actualizado, sorteos: sorteos }))
    .setMimeType(ContentService.MimeType.JSON);
}
