export const PRIMER_SORTEO = 1671; // inicio del formato 5/43 + 1/16 (abril de 2017)

// Sorteos de un juego, del más antiguo al más reciente.
export function delJuego(sorteos, tipo) {
  return sorteos
    .filter((s) => s.tipo === tipo && s.sorteo >= PRIMER_SORTEO)
    .sort((a, b) => a.sorteo - b.sorteo);
}

// historia: ordenada de antiguo a reciente. ventana: 50, 100 o 'todo'.
// f = veces que salió en la ventana; sinSalir = sorteos desde la última vez (en toda la historia).
export function estadisticas(historia, ventana = 'todo') {
  const nuevas = (total) => Array.from({ length: total }, (_, i) => ({ valor: i + 1, f: 0, sinSalir: historia.length }));
  const numeros = nuevas(43);
  const superbalotas = nuevas(16);
  const inicio = ventana === 'todo' ? 0 : Math.max(0, historia.length - ventana);

  historia.forEach((s, i) => {
    const hace = historia.length - 1 - i;
    for (const item of [...s.n.map((n) => numeros[n - 1]), superbalotas[s.sb - 1]]) {
      item.sinSalir = hace;
      if (i >= inicio) item.f += 1;
    }
  });
  return { numeros, superbalotas, sorteos: historia.length - inicio };
}

// Más frecuente primero; desempata la aparición más reciente y luego el número más bajo.
export const porFrecuencia = (a, b) => b.f - a.f || a.sinSalir - b.sinSalir || a.valor - b.valor;
