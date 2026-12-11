import { top5 } from './top5.js';

export const PRIMER_SEGUIDO = 2747; // primer sorteo que se compara (12-dic-2026)

// historia: ordenada de antiguo a reciente. Cada sorteo usa solo los anteriores,
// o sea las mismas 3 combinaciones que "Próximo" mostraba antes de jugarse.
export function aciertos(historia, ventana = 'todo', desde = PRIMER_SEGUIDO) {
  return historia
    .flatMap((real, i) => {
      if (real.sorteo < desde) return [];
      const jugadas = top5(historia.slice(0, i), ventana).slice(0, 3).map((j) => {
        const bolas = j.n.filter((x) => real.n.includes(x)).length + (j.sb === real.sb ? 1 : 0);
        return { n: j.n, sb: j.sb, bolas };
      });
      return [{ real, jugadas }];
    })
    .reverse();
}
