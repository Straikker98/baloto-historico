import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { leerCSV } from '../datos.js';
import { delJuego, estadisticas } from './estadisticas.js';
import { top5 } from './top5.js';

const historia = delJuego(leerCSV(readFileSync('public/sorteos.csv', 'utf8')), 'Baloto');

describe('estadísticas', () => {
  const dos = [
    { sorteo: 1700, n: [1, 2, 3, 4, 5], sb: 1 },
    { sorteo: 1701, n: [1, 6, 7, 8, 9], sb: 2 },
  ];
  it('cuenta frecuencias y sorteos sin salir', () => {
    const { numeros, superbalotas } = estadisticas(dos);
    expect(numeros[0]).toEqual({ valor: 1, f: 2, sinSalir: 0 });
    expect(numeros[1]).toEqual({ valor: 2, f: 1, sinSalir: 1 });
    expect(numeros[42]).toEqual({ valor: 43, f: 0, sinSalir: 2 });
    expect(superbalotas[0]).toEqual({ valor: 1, f: 1, sinSalir: 1 });
  });
  it('la ventana limita la frecuencia', () => {
    const antes = historia.slice(-50).filter((s) => s.n.includes(7)).length;
    expect(estadisticas(historia, 50).numeros[6].f).toBe(antes);
    expect(estadisticas(historia, 50).sorteos).toBe(50);
  });
  it('ignora sorteos anteriores al formato actual y separa los juegos', () => {
    const mezcla = [
      { sorteo: 1670, tipo: 'Baloto' },
      { sorteo: 1672, tipo: 'Baloto' },
      { sorteo: 1672, tipo: 'Revancha' },
    ];
    expect(delJuego(mezcla, 'Baloto')).toEqual([mezcla[1]]);
  });
});

describe('top5', () => {
  it('da 5 combinaciones de 5 números distintos, estables con los mismos datos', () => {
    const top = top5(historia);
    expect(top).toHaveLength(5);
    for (const c of top) {
      expect(new Set(c.n).size).toBe(5);
      expect(c.n.every((x) => x >= 1 && x <= 43)).toBe(true);
    }
    expect(new Set(top.map((c) => c.sb)).size).toBe(5);
    expect(top5([...historia])).toEqual(top);
  });
  it('ninguna comparte más de 3 números con otra', () => {
    const top = top5(historia, 50);
    top.forEach((a, i) =>
      top.slice(i + 1).forEach((b) => expect(a.n.filter((x) => b.n.includes(x)).length).toBeLessThanOrEqual(3)),
    );
  });
});

