import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { leerCSV } from '../datos.js';
import { filtrar } from './historico.js';

const sorteos = leerCSV(readFileSync('public/sorteos.csv', 'utf8'));

describe('datos', () => {
  it('trae todos los sorteos desde el 1671, sin huecos y con los dos juegos', () => {
    const ultimo = Math.max(...sorteos.map((s) => s.sorteo));
    expect(ultimo).toBeGreaterThanOrEqual(2746);
    expect(new Set(sorteos.map((s) => `${s.sorteo}|${s.tipo}`)).size).toBe((ultimo - 1670) * 2);
    expect(sorteos).toHaveLength((ultimo - 1670) * 2);
    expect(sorteos[0]).toEqual({ fecha: '2017-04-22', sorteo: 1671, tipo: 'Baloto', n: [15, 28, 36, 37, 41], sb: 10 });
  });
});

describe('filtrar', () => {
  const base = [
    { fecha: '2026-01-01', sorteo: 1, tipo: 'Baloto', n: [1, 2, 3, 4, 5], sb: 9 },
    { fecha: '2026-02-01', sorteo: 2, tipo: 'Baloto', n: [9, 10, 11, 12, 13], sb: 1 },
    { fecha: '2026-02-01', sorteo: 2, tipo: 'Revancha', n: [9, 10, 11, 12, 13], sb: 1 },
  ];
  const ids = (f) => filtrar(base, { tipo: 'Baloto', ...f }).map((s) => s.sorteo);

  it('separa por tipo y ordena del más reciente al más antiguo', () => {
    expect(ids({})).toEqual([2, 1]);
  });
  it('filtra por rango de fechas, incluyendo los extremos', () => {
    expect(ids({ desde: '2026-02-01' })).toEqual([2]);
    expect(ids({ hasta: '2026-01-01' })).toEqual([1]);
  });
  it('filtra por número principal o superbalota', () => {
    expect(ids({ numero: '9' })).toEqual([2, 1]);
    expect(ids({ numero: '9', donde: 'principal' })).toEqual([2]);
    expect(ids({ numero: '9', donde: 'sb' })).toEqual([1]);
  });
});
