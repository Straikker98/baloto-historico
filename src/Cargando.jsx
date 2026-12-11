export default function Cargando() {
  return (
    <div className="cargando" role="status">
      <div className="spinner" aria-hidden="true">
        <span className="bola d4" />
      </div>
      <p>Cargando sorteos…</p>
      {[0, 1, 2].map((i) => <div key={i} className="silueta" aria-hidden="true" />)}
    </div>
  );
}
