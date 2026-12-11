const DIAS_DE_SORTEO = [1, 3, 6]; // lunes, miércoles y sábado

// Fecha de hoy en Colombia, como 'aaaa-mm-dd'.
export const hoyEnColombia = (ahora = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(ahora);

// Primer día de sorteo desde hoy que todavía no tenga resultado cargado.
export function proximoSorteo(hoy, ultimoCargado = '') {
  const fecha = new Date(`${hoy}T00:00:00Z`);
  const iso = () => fecha.toISOString().slice(0, 10);
  while (!DIAS_DE_SORTEO.includes(fecha.getUTCDay()) || iso() <= ultimoCargado) {
    fecha.setUTCDate(fecha.getUTCDate() + 1);
  }
  return iso();
}
