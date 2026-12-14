import { useState } from "react";
import { PATTERNS, MAX_CARDS, cardFromBatch, colorOf, label, missingNumbersFor, normalizeCode, padNumber, winningShape } from "../bingo.js";
import CardView from "./CardView.jsx";
import Modal from "./Modal.jsx";

/**
 * Verifica si una tarjeta impresa ganó, a partir del código de lote y su número.
 * El formulario ocupa una sola fila; el resultado (tarjeta + mensaje) se abre en una ventana.
 */
export default function VerifyPanel({ drawnSet, pattern, defaultCode }) {
  const [code, setCode] = useState(defaultCode ?? "");
  const [number, setNumber] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  function verify(e) {
    e.preventDefault();
    const c = normalizeCode(code);
    const n = Number(number);
    if (!c) return setError("Falta el código de lote.");
    if (!Number.isInteger(n) || n < 1 || n > MAX_CARDS) return setError(`Número entre 1 y ${MAX_CARDS}.`);
    setError("");
    setResult({ code: c, card: cardFromBatch(c, n) });
  }

  const close = () => setResult(null);
  const shape = result && winningShape(result.card, pattern, drawnSet);
  const missing = result && !shape ? missingNumbersFor(result.card, pattern, drawnSet) : [];
  const patternName = PATTERNS[pattern].short;

  return (
    <section className="panel verify">
      <form className="verify-form" onSubmit={verify}>
        <h2>Verificar tarjeta</h2>
        <label className="inline-field">
          Lote
          <input value={code} onChange={e => setCode(e.target.value)} placeholder="K7P2Q" maxLength={12} />
        </label>
        <label className="inline-field">
          N.º
          <input type="number" min="1" max={MAX_CARDS} value={number} onChange={e => setNumber(e.target.value)} placeholder="27" />
        </label>
        <button className="btn primary" type="submit">Verificar</button>
        {error && <span className="inline-error">{error}</span>}
      </form>

      {result && (
        <Modal onClose={close} labelledBy="verifyTitle" className="verify-box">
          <div className={`verdict ${shape ? "win" : "lose"}`}>
            <h2 id="verifyTitle">{shape ? "🎉 ¡GANÓ!" : "❌ NO GANÓ"}</h2>
            <p>
              Tarjeta N.º <strong>{padNumber(result.card.id, result.card.id)}</strong> · Lote <strong>{result.code}</strong>
              {" · "}Se juega a <strong>{patternName}</strong>
            </p>
          </div>

          {!shape && (
            <div className="missing">
              <span>Le {missing.length === 1 ? "falta" : "faltan"} {missing.length}:</span>
              <div className="missing-balls">
                {missing.map(n => (
                  <span key={n} className="mini-ball" style={{ "--ball-color": colorOf(n) }}>{label(n)}</span>
                ))}
              </div>
            </div>
          )}

          <div className="verify-card">
            <CardView card={result.card} code={result.code} drawnSet={drawnSet} winShape={shape} />
          </div>
          <p className="verify-legend">
            <span className="legend-dot marked" /> Número que ya salió
            {shape && <><span className="legend-dot win" /> Casillas ganadoras</>}
          </p>

          <button className="btn" onClick={close} autoFocus>Cerrar</button>
        </Modal>
      )}
    </section>
  );
}
