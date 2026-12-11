import Bolas from './Bolas.jsx';
import { fechaLarga } from './formato.js';
import { aciertos, PRIMER_SEGUIDO } from './logica/aciertos.js';

const porciento = (x) => x.toLocaleString('es-CO', { style: 'percent', maximumFractionDigits: 1 });
// Bolas acertadas de 6 que se esperan escogiendo al azar: 5 números y 1 superbalota.
const AZAR = (25 / 43 + 1 / 16) / 6;

export default function Aciertos({ historia, ventana }) {
  const filas = aciertos(historia, ventana);

  if (!filas.length) {
    return (
      <section aria-label="Aciertos">
        <h2>Todavía no hay resultados</h2>
        <p className="aviso">
          El seguimiento empieza en el sorteo {PRIMER_SEGUIDO}. Cuando se cargue su resultado, aquí verás
          cuánto acertó cada una de las 3 combinaciones.
        </p>
      </section>
    );
  }

  const total = filas.reduce((s, f) => s + f.jugadas.reduce((t, j) => t + j.bolas, 0), 0);

  return (
    <section aria-label="Aciertos">
      <h2>Acierto acumulado: {porciento(total / (filas.length * 18))}</h2>
      <p className="suave">
        Bolas acertadas de 6 (5 números y superbalota) desde el sorteo {PRIMER_SEGUIDO}. Escogiendo al azar
        se espera {porciento(AZAR)}.
      </p>
      <ol className="seguimiento">
        {filas.map(({ real, jugadas }) => (
          <li key={real.sorteo}>
            <h3>Sorteo {real.sorteo} · {fechaLarga(real.fecha)}</h3>
            <p>Salió</p>
            <Bolas n={real.n} sb={real.sb} />
            {jugadas.map((j, i) => (
              <div key={j.n.join('-')}>
                <p>Combinación {i + 1}: <strong>{porciento(j.bolas / 6)}</strong> ({j.bolas} de 6)</p>
                <Bolas n={j.n} sb={j.sb} real={real} />
              </div>
            ))}
          </li>
        ))}
      </ol>
    </section>
  );
}
