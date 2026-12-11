import { ChartColumn, Dices, History, Target } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Aciertos from './Aciertos.jsx';
import Cargando from './Cargando.jsx';
import { cargarSorteos } from './datos.js';
import Estadisticas from './Estadisticas.jsx';
import { fechaConDia, fechaLarga } from './formato.js';
import Historico from './Historico.jsx';
import { delJuego } from './logica/estadisticas.js';
import { hoyEnColombia, proximoSorteo } from './logica/proximo.js';
import Proximo from './Proximo.jsx';
import Ventana from './Ventana.jsx';

const TIPOS = ['Baloto', 'Revancha'];
const PESTANAS = {
  proximo: ['Próximo', Dices],
  historico: ['Histórico', History],
  estadisticas: ['Estadísticas', ChartColumn],
  aciertos: ['Aciertos', Target],
};

const pestanaDelHash = () => {
  const clave = window.location.hash.slice(1);
  return Object.hasOwn(PESTANAS, clave) ? clave : 'proximo';
};

export default function App() {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');
  const [tipo, setTipo] = useState('Baloto');
  const [ventana, setVentana] = useState('todo');
  const [pestana, setPestana] = useState(pestanaDelHash);

  const cargar = useCallback(() => {
    setError('');
    cargarSorteos().then(setDatos, (e) => setError(e.message));
  }, []);
  useEffect(cargar, [cargar]);

  useEffect(() => {
    const alCambiar = () => {
      setPestana(pestanaDelHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', alCambiar);
    return () => window.removeEventListener('hashchange', alCambiar);
  }, []);

  const historia = useMemo(() => (datos ? delJuego(datos.sorteos, tipo) : []), [datos, tipo]);
  const ultima = datos?.sorteos.reduce((m, s) => (s.fecha > m ? s.fecha : m), '');

  return (
    <div className={`app ${tipo.toLowerCase()}`}>
      <header>
        <div className="contenido">
          <h1>Histórico de sorteos</h1>
          {ultima && (
            <p className="siguiente">
              Próximo sorteo
              <strong>
                {proximoSorteo(hoyEnColombia(), ultima) === hoyEnColombia() ? 'Hoy, ' : ''}
                {fechaConDia(proximoSorteo(hoyEnColombia(), ultima))}
              </strong>
            </p>
          )}
          {ultima && <p>Último sorteo cargado: {fechaLarga(ultima)}</p>}
          <div className="selector" role="group" aria-label="Juego">
            {TIPOS.map((t) => (
              <button key={t} type="button" aria-pressed={tipo === t} onClick={() => setTipo(t)}>
                {t}
              </button>
            ))}
          </div>
        </div>
      </header>

      <nav className="pestanas" aria-label="Secciones">
        {Object.entries(PESTANAS).map(([clave, [texto, Icono]]) => (
          <a key={clave} href={`#${clave}`} aria-current={pestana === clave ? 'page' : undefined}>
            <Icono size={22} aria-hidden="true" />
            {texto}
          </a>
        ))}
      </nav>

      <main className="contenido">
        {error && (
          <div className="aviso" role="alert">
            <p>No se pudieron cargar los sorteos. {error}.</p>
            <button type="button" onClick={cargar}>Reintentar</button>
          </div>
        )}

        {!datos && !error && <Cargando />}

        {datos && (
          <>
            {pestana !== 'historico' && <Ventana valor={ventana} onChange={setVentana} />}
            {pestana === 'proximo' && <Proximo historia={historia} ventana={ventana} />}
            {pestana === 'historico' && <Historico sorteos={historia} tipo={tipo} />}
            {pestana === 'estadisticas' && <Estadisticas historia={historia} ventana={ventana} />}
            {pestana === 'aciertos' && <Aciertos historia={historia} ventana={ventana} />}
          </>
        )}
      </main>
    </div>
  );
}
