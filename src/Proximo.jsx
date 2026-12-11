import Bolas from './Bolas.jsx';
import { fechaLarga } from './formato.js';
import { top5 } from './logica/top5.js';

export default function Proximo({ historia, ventana }) {
  const ultimo = historia.at(-1);

  return (
    <section aria-label="Próximo sorteo">
      {ultimo && (
        <>
          <h2>3 combinaciones para el próximo sorteo</h2>
          <p className="suave">
            Calculadas con los sorteos cargados hasta el n.º {ultimo.sorteo} ({fechaLarga(ultimo.fecha)}).
            No son una predicción.
          </p>
        </>
      )}
      <p className="aviso">
        Basado en frecuencias pasadas. Todas las combinaciones tienen la misma probabilidad: 1 en 15.401.568.
      </p>
      <ol className="jugadas">
        {top5(historia, ventana).slice(0, 3).map((c, i) => (
          <li key={c.n.join('-')}>
            <div className="puesto">
              <strong>Combinación {i + 1}</strong>
              <span>Suma de frecuencias: {c.puntaje}</span>
            </div>
            <Bolas n={c.n} sb={c.sb} />
          </li>
        ))}
      </ol>
    </section>
  );
}
