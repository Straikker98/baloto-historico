import { describe, expect, it } from 'vitest';
import { hoyEnColombia, proximoSorteo } from './proximo.js';

describe('próximo sorteo', () => {
  it('salta al siguiente lunes, miércoles o sábado', () => {
    expect(proximoSorteo('2026-12-11', '2026-12-09')).toBe('2026-12-12'); // viernes
    expect(proximoSorteo('2026-12-13')).toBe('2026-12-14'); // domingo
    expect(proximoSorteo('2026-12-15')).toBe('2026-12-16'); // martes
  });
  it('el día del sorteo es hoy hasta que se cargue el resultado', () => {
    expect(proximoSorteo('2026-12-12', '2026-12-09')).toBe('2026-12-12');
    expect(proximoSorteo('2026-12-12', '2026-12-12')).toBe('2026-12-14');
  });
  it('usa la fecha de Colombia, no la UTC', () => {
    expect(hoyEnColombia(new Date('2026-12-13T03:00:00Z'))).toBe('2026-12-12');
  });
});
