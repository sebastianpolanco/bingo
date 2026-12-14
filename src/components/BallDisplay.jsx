import { TOTAL_BALLS, colorOf, label, letterOf } from "../bingo.js";

/** Bola actual en grande, contador y las bolas anteriores. */
export default function BallDisplay({ drawn, last }) {
  const recent = drawn.slice(-7, -1).reverse();

  return (
    <>
      <div className="ball-wrap">
        {last ? (
          // La key cambia con cada bola y así se repite la animación.
          <div key={last} className="ball pop" style={{ "--ball-color": colorOf(last) }}>
            <span className="ball-letter">{letterOf(last)}</span>
            <span className="ball-num">{last}</span>
          </div>
        ) : (
          <div className="ball empty">—</div>
        )}
      </div>
      <p className="ball-count">Bola {drawn.length} de {TOTAL_BALLS}</p>

      <div className="recent" aria-label="Bolas anteriores">
        {recent.map(n => (
          <div key={n} className="mini-ball" style={{ "--ball-color": colorOf(n) }}>{label(n)}</div>
        ))}
      </div>
    </>
  );
}
