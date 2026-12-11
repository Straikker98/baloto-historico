// Ambas fuentes devuelven [{ fecha, sorteo, tipo, n: [5 números], sb }].

export function leerCSV(texto) {
  return texto.trim().split(/\r?\n/).slice(1).map((linea) => {
    const [fecha, sorteo, tipo, ...bolas] = linea.split(',');
    const numeros = bolas.map(Number);
    return { fecha, sorteo: Number(sorteo), tipo, n: numeros.slice(0, 5), sb: numeros[5] };
  });
}

export async function cargarSorteos(apiUrl = import.meta.env.VITE_API_URL) {
  const url = apiUrl || `${import.meta.env.BASE_URL}sorteos.csv`;
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error(`El servidor respondió ${respuesta.status}`);
  const sorteos = apiUrl ? (await respuesta.json()).sorteos : leerCSV(await respuesta.text());
  if (!sorteos?.length) throw new Error('La fuente no trajo sorteos');
  return { sorteos };
}
