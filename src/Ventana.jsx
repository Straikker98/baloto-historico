const OPCIONES = [[50, 'Últimos 50'], [100, 'Últimos 100'], ['todo', 'Todo']];

export default function Ventana({ valor, onChange }) {
  return (
    <div className="ventana" role="group" aria-label="Sorteos que se cuentan">
      {OPCIONES.map(([v, texto]) => (
        <button key={v} type="button" aria-pressed={valor === v} onClick={() => onChange(v)}>
          {texto}
        </button>
      ))}
    </div>
  );
}
