import { estadisticas, porFrecuencia } from './estadisticas.js';

function combinaciones(lista, k) {
  if (k === 0) return [[]];
  return lista.flatMap((x, i) => combinaciones(lista.slice(i + 1), k - 1).map((resto) => [x, ...resto]));
}

// Índices de las 792 combinaciones de 5 entre 12: se calculan una sola vez.
const CANDIDATAS = combinaciones([...Array(12).keys()], 5);

function compararNumeros(a, b) {
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
}

export function top5(historia, ventana = 'todo') {
  const { numeros, superbalotas } = estadisticas(historia, ventana);
  const mejores = [...numeros].sort(porFrecuencia).slice(0, 12);
  const supers = [...superbalotas].sort(porFrecuencia);

  // Entre combinaciones, "más reciente" = menor suma de sorteos sin salir.
  const ordenadas = CANDIDATAS.map((indices) => {
    let puntaje = 0;
    let espera = 0;
    const n = indices.map((i) => {
      puntaje += mejores[i].f;
      espera += mejores[i].sinSalir;
      return mejores[i].valor;
    });
    n.sort((a, b) => a - b);
    return { n, puntaje, espera };
  }).sort((a, b) => b.puntaje - a.puntaje || a.espera - b.espera || compararNumeros(a.n, b.n));

  const elegidas = [];
  for (const c of ordenadas) {
    if (elegidas.some((e) => c.n.filter((x) => e.n.includes(x)).length > 3)) continue;
    elegidas.push({ n: c.n, puntaje: c.puntaje, sb: supers[elegidas.length].valor });
    if (elegidas.length === 5) break;
  }
  return elegidas;
}
