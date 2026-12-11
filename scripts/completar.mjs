// Completa sorteos.csv con lo que falte en baloto.com. Uso: npm run completar
// Usa el mismo lector del backend (apps-script/Code.gs).
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { setTimeout as esperar } from 'node:timers/promises';
import { leerCSV } from '../src/datos.js';

const { ultimoSorteo, leerDetalle, validar } = new Function(
  `${readFileSync('apps-script/Code.gs', 'utf8')}\nreturn { ultimoSorteo, leerDetalle, validar };`,
)();

async function descargar(ruta) {
  await esperar(2000);
  const respuesta = await fetch(`https://www.baloto.com${ruta}`);
  if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status} en ${ruta}`);
  return respuesta.text();
}

const sorteos = leerCSV(readFileSync('sorteos.csv', 'utf8'));
const hay = new Set(sorteos.map((s) => s.sorteo));
const ultimo = ultimoSorteo(await descargar('/resultados'));
let nuevos = 0;

for (let n = 1671; n <= ultimo; n += 1) {
  if (hay.has(n)) continue;
  const par = [];
  for (const tipo of ['Baloto', 'Revancha']) {
    const d = leerDetalle(await descargar(`/resultados-${tipo.toLowerCase()}/${n}`));
    const error = validar(d, n);
    if (error) {
      console.log(`${n} ${tipo}: omitido (${error})`);
      break;
    }
    par.push({ fecha: d.fecha, sorteo: n, tipo, n: d.numeros, sb: d.superbalota });
  }
  if (par.length !== 2) continue; // los dos o ninguno
  sorteos.push(...par);
  nuevos += 1;
  console.log(`${n} ${par[0].fecha}: ok`);
}

sorteos.sort((a, b) => a.sorteo - b.sorteo || a.tipo.localeCompare(b.tipo));
const filas = sorteos.map((s) => [s.fecha, s.sorteo, s.tipo, ...s.n, s.sb].join(','));
writeFileSync('sorteos.csv', `fecha,sorteo,tipo,n1,n2,n3,n4,n5,superbalota\n${filas.join('\n')}\n`);
copyFileSync('sorteos.csv', 'public/sorteos.csv');
console.log(`Último publicado: ${ultimo}. Sorteos nuevos: ${nuevos}. Filas: ${filas.length}.`);
