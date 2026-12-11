// Color por decena: 1-9, 10-19, 20-29, 30-39 y 40-43.
export const decena = (n) => `d${Math.floor(n / 10)}`;

// Con `real` (el sorteo jugado), las bolas que no coinciden salen apagadas.
export default function Bolas({ n, sb, real }) {
  const falla = (acierta) => (real && !acierta ? ' falla' : '');
  return (
    <ul className="bolas">
      {n.map((x, i) => (
        <li key={x} className={`bola ${decena(x)}${falla(real?.n.includes(x))}`} style={{ '--i': i }}>{x}</li>
      ))}
      <li className={`bola sb${falla(real?.sb === sb)}`} style={{ '--i': 5 }} aria-label={`Superbalota ${sb}`}>{sb}</li>
    </ul>
  );
}
