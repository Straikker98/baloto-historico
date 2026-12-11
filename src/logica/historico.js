// donde: 'cualquiera' | 'principal' | 'sb'
export function filtrar(sorteos, { tipo, desde = '', hasta = '', numero = '', donde = 'cualquiera' }) {
  const num = Number(numero);
  return sorteos
    .filter((s) => {
      if (s.tipo !== tipo) return false;
      if (desde && s.fecha < desde) return false;
      if (hasta && s.fecha > hasta) return false;
      if (!numero) return true;
      const enPrincipal = donde !== 'sb' && s.n.includes(num);
      const enSuper = donde !== 'principal' && s.sb === num;
      return enPrincipal || enSuper;
    })
    .sort((a, b) => b.sorteo - a.sorteo);
}
