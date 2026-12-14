import logo from "../../gear.png";
import centerLogo from "../../logo.png";
import { LETTERS, COLORS, INK, CENTER, padNumber, isCovered } from "../bingo.js";

/**
 * Una tarjeta de bingo. Sirve para imprimir (sin drawnSet) y para verificar
 * (con drawnSet: marca los números que salieron y resalta la forma ganadora).
 */
export default function CardView({ card, code, total, title, drawnSet, winShape }) {
  return (
    <div className="card-view">
      <div className="cv-top">
        <img src={logo} alt="" className="cv-logo" />
        {title && <div className="cv-title">{title}</div>}
      </div>

      <div className="cv-grid">
        {LETTERS.map(L => (
          <div key={L} className="cv-head" style={{ background: COLORS[L], color: INK[L] }}>{L}</div>
        ))}
        {card.numbers.map((n, i) => {
          const cls = [
            "cv-cell",
            i === CENTER && "free",
            drawnSet && isCovered(card, i, drawnSet) && "marked",
            winShape?.includes(i) && "win",
          ].filter(Boolean).join(" ");
          return (
            <div key={i} className={cls}>
              {i === CENTER ? <img src={centerLogo} alt="Casilla libre" className="cv-free-logo" /> : n}
            </div>
          );
        })}
      </div>

      <div className="cv-footer">
        <span>Tarjeta N.º <strong>{padNumber(card.id, total ?? card.id)}</strong></span>
        <span>Lote {code}</span>
      </div>
    </div>
  );
}
