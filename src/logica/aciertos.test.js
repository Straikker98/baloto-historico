import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { leerCSV } from '../datos.js';
import { aciertos } from './aciertos.js';
import { delJuego } from './estadisticas.js';
import { top5 } from './top5.js';

const historia = delJuego(leerCSV(readFileSync('public/sorteos.csv', 'utf8')), 'Baloto').slice(0, 60);

describe('aciertos', () => {
  it('compara con las 3 combinaciones calculadas solo con los sorteos anteriores', () => {
    const previas = top5(historia).slice(0, 3);
    const real = { sorteo: 9999, fecha: '2030-01-01', n: previas[0].n, sb: previas[0].sb };
    const [fila] = aciertos([...historia, real], 'todo', 9999);
    expect(fila.jugadas.map((j) => j.n)).toEqual(previas.map((j) => j.n));
    expect(fila.jugadas[0].bolas).toBe(6);
  });
  it('no incluye sorteos anteriores al primero seguido', () => {
    expect(aciertos(historia)).toEqual([]);
  });
});
