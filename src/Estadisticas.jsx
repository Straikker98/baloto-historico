import { useState } from 'react';
import { decena } from './Bolas.jsx';
import { estadisticas, porFrecuencia } from './logica/estadisticas.js';

const ORDENES = {
  numero: ['Número', (a, b) => a.valor - b.valor],
  frecuencia: ['Más veces', porFrecuencia],
  espera: ['Más tiempo sin salir', (a, b) => b.sinSalir - a.sinSalir || a.valor - b.valor],
};

// La barra va del que menos salió al que más salió.
function Mosaico({ titulo, filas, clase }) {
  const veces = filas.map((x) => x.f);
  const minimo = Math.min(...veces);
  const rango = Math.max(...veces) - minimo || 1;

  return (
    <>
      <h2>{titulo}</h2>
      <ul className="mosaico">
        {filas.map((x) => (
          <li key={x.valor} className={clase(x.valor)}>
            <strong className="bola">{x.valor}</strong>
            <span className="veces">{x.f} veces</span>
            <span className="nivel" aria-hidden="true">
              <span style={{ width: `${12 + ((x.f - minimo) / rango) * 88}%` }} />
            </span>
            <span className="suave">hace {x.sinSalir}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Estadisticas({ historia, ventana }) {
  const [orden, setOrden] = useState('numero');
  const datos = estadisticas(historia, ventana);
  const ordenar = (lista) => [...lista].sort(ORDENES[orden][1]);

  return (
    <section aria-label="Estadísticas">
      <label className="orden">
        Ordenar por
        <select value={orden} onChange={(e) => setOrden(e.target.value)}>
          {Object.entries(ORDENES).map(([clave, [texto]]) => <option key={clave} value={clave}>{texto}</option>)}
        </select>
      </label>
      <p className="suave">
        Sobre {datos.sorteos.toLocaleString('es-CO')} sorteos. La barra más larga es del número que más salió.
        “Hace 3” indica los sorteos que lleva sin salir (en todo el histórico).
      </p>
      <Mosaico titulo="Números (1 a 43)" filas={ordenar(datos.numeros)} clase={decena} />
      <Mosaico titulo="Superbalota (1 a 16)" filas={ordenar(datos.superbalotas)} clase={() => 'sb'} />
    </section>
  );
}
