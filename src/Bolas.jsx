// Color por decena: 1-9, 10-19, 20-29, 30-39 y 40-43.
export const decena = (n) => `d${Math.floor(n / 10)}`;

export default function Bolas({ n, sb }) {
  return (
    <ul className="bolas">
      {n.map((x, i) => <li key={x} className={`bola ${decena(x)}`} style={{ '--i': i }}>{x}</li>)}
      <li className="bola sb" style={{ '--i': 5 }} aria-label={`Superbalota ${sb}`}>{sb}</li>
    </ul>
  );
}
