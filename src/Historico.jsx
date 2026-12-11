import { useState } from 'react';
import Bolas from './Bolas.jsx';
import { filtrar }from './logica/historico.js';
import { fechaLarga } from './formato.js';

const POR_PAGINA = 25;
const SIN_FILTROS = { desde: '', hasta: '', numero: '', donde: 'cualquiera' };

export default function Historico({ sorteos, tipo }) {
  const [filtros, setFiltros] = useState(SIN_FILTROS);
  const [pagina, setPagina] = useState(1);
  const [tipoVisto, setTipoVisto] = useState(tipo);

  if (tipo !== tipoVisto) {
    setTipoVisto(tipo);
    setPagina(1);
  }

  const filas = filtrar(sorteos, { ...filtros, tipo });
  const paginas = Math.max(1, Math.ceil(filas.length / POR_PAGINA));
  const actual = Math.min(pagina, paginas);
  const visibles = filas.slice((actual - 1) * POR_PAGINA, actual * POR_PAGINA);

  const cambiar = (campo) => (e) => {
    setFiltros({ ...filtros, [campo]: e.target.value });
    setPagina(1);
  };

  return (
    <section aria-label="Histórico">
      <form className="filtros" onSubmit={(e) => e.preventDefault()}>
        <label>
          Desde
          <input type="date" value={filtros.desde} onChange={cambiar('desde')} />
        </label>
        <label>
          Hasta
          <input type="date" value={filtros.hasta} onChange={cambiar('hasta')} />
        </label>
        <label>
          Número
          <input type="number" inputMode="numeric" min="1" max="43" value={filtros.numero} onChange={cambiar('numero')} />
        </label>
        <label>
          Buscar en
          <select value={filtros.donde} onChange={cambiar('donde')}>
            <option value="cualquiera">Cualquiera</option>
            <option value="principal">Principales</option>
            <option value="sb">Superbalota</option>
          </select>
        </label>
        <button type="button" onClick={() => { setFiltros(SIN_FILTROS); setPagina(1); }}>
          Limpiar filtros
        </button>
      </form>

      <p className="suave" aria-live="polite">{filas.length.toLocaleString('es-CO')} sorteos</p>

      {visibles.length === 0 ? (
        <p>Ningún sorteo coincide con los filtros.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th scope="col">Sorteo</th>
              <th scope="col">Números y superbalota</th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((s) => (
              <tr key={s.sorteo}>
                <th scope="row">
                  {s.sorteo}
                  <span className="suave">{fechaLarga(s.fecha)}</span>
                </th>
                <td>
                  <Bolas n={s.n} sb={s.sb} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <nav className="paginas" aria-label="Páginas">
        <button type="button" disabled={actual === 1} onClick={() => setPagina(actual - 1)}>Anterior</button>
        <span>Página {actual} de {paginas}</span>
        <button type="button" disabled={actual === paginas} onClick={() => setPagina(actual + 1)}>Siguiente</button>
      </nav>
    </section>
  );
}
