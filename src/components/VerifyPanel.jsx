import { useEffect, useState } from "react";
import { PATTERNS, MAX_CARDS, cardFromBatch, normalizeCode, winningShape, missingFor } from "../bingo.js";
import CardView from "./CardView.jsx";

/**
 * Verifica si una tarjeta impresa ganó, a partir del código de lote y su número.
 * El formulario ocupa una sola fila; el resultado se abre en una ventana emergente.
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

  // Cerrar la ventana con Escape.
  useEffect(() => {
    if (!result) return;
    const onKey = e => e.key === "Escape" && setResult(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [result]);

  const shape = result && winningShape(result.card, pattern, drawnSet);
  const missing = result && !shape ? missingFor(result.card, pattern, drawnSet) : 0;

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
        <div className="modal" role="dialog" aria-modal="true" onClick={() => setResult(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <p className={`msg ${shape ? "good" : "bad"}`}>
              {shape
                ? `✅ ¡Bingo válido! La tarjeta ${result.card.id} completó "${PATTERNS[pattern].short}".`
                : `❌ Todavía no. Le ${missing === 1 ? "falta 1 número" : `faltan ${missing} números`} para "${PATTERNS[pattern].short}".`}
            </p>
            <div className="verify-card">
              <CardView card={result.card} code={result.code} drawnSet={drawnSet} winShape={shape} />
            </div>
            <button className="btn" onClick={() => setResult(null)} autoFocus>Cerrar</button>
          </div>
        </div>
      )}
    </section>
  );
}
