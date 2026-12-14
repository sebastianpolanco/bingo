import { useMemo, useState } from "react";
import { MAX_CARDS, generateBatch, normalizeCode, randomBatchCode } from "../bingo.js";
import CardView from "../components/CardView.jsx";

const PAPERS = {
  letter: { name: "Carta", w: 21.59, h: 27.94 },
  a4: { name: "A4", w: 21.0, h: 29.7 },
};
const PER_PAGE = [1, 2, 4, 6];

const chunk = (arr, size) => Array.from({ length: Math.ceil(arr.length / size) }, (_, i) => arr.slice(i * size, i * size + size));

/** Módulo 2: genera un lote de tarjetas numeradas y listas para imprimir. */
export default function CardsModule({ batch, onBatchChange }) {
  // Borrador del formulario; el lote solo cambia al pulsar "Generar".
  const [draft, setDraft] = useState(batch);
  const set = (k, v) => setDraft(d => ({ ...d, [k]: v }));

  const cards = useMemo(() => generateBatch(batch.code, batch.count), [batch.code, batch.count]);
  const pages = chunk(cards, batch.perPage);
  const paper = PAPERS[batch.paper];
  const dirty = Object.keys(batch).some(k => String(draft[k]) !== String(batch[k]));

  function generate(e) {
    e.preventDefault();
    const count = Math.min(MAX_CARDS, Math.max(1, Math.floor(Number(draft.count)) || 1));
    const code = normalizeCode(draft.code) || randomBatchCode();
    const next = { ...draft, count, code };
    setDraft(next);
    onBatchChange(next);
  }

  return (
    <div className="cards-module">
      <form className="panel cards-form no-print" onSubmit={generate}>
        <h2>Generar tarjetas para imprimir</h2>

        <div className="form-grid">
          <label className="field">
            Cantidad de tarjetas
            <input type="number" min="1" max={MAX_CARDS} value={draft.count} onChange={e => set("count", e.target.value)} />
          </label>
          <label className="field">
            Tarjetas por hoja
            <select value={draft.perPage} onChange={e => set("perPage", Number(e.target.value))}>
              {PER_PAGE.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <label className="field">
            Papel
            <select value={draft.paper} onChange={e => set("paper", e.target.value)}>
              {Object.entries(PAPERS).map(([k, p]) => <option key={k} value={k}>{p.name}</option>)}
            </select>
          </label>
          <label className="field wide">
            Título en la tarjeta (opcional)
            <input value={draft.title} onChange={e => set("title", e.target.value)} placeholder="Ej. Gran Bingo Familiar 2026" maxLength={60} />
          </label>
          <label className="field">
            Código de lote
            <div className="input-row">
              <input value={draft.code} onChange={e => set("code", e.target.value)} maxLength={12} />
              <button type="button" className="btn" title="Nuevo código: tarjetas distintas" onClick={() => set("code", randomBatchCode())}>🎲</button>
            </div>
          </label>
          <label className="check">
            <input type="checkbox" checked={draft.inkSaver} onChange={e => set("inkSaver", e.target.checked)} /> Ahorrar tinta (blanco y negro)
          </label>
        </div>

        <div className="buttons">
          <button className="btn primary" type="submit">{dirty ? "Generar tarjetas" : "Generadas ✓"}</button>
          <button className="btn" type="button" onClick={() => window.print()} disabled={dirty}>🖨 Imprimir / Guardar PDF</button>
        </div>

        <p className="hint">
          {cards.length} tarjetas en {pages.length} {pages.length === 1 ? "hoja" : "hojas"} · Lote <strong>{batch.code}</strong>.
          {" "}Con el mismo código salen siempre las mismas tarjetas, así puedes verificar a los ganadores desde el módulo <em>Cantar</em>.
          {" "}Al imprimir, elige «Márgenes: ninguno» si tu navegador lo pide.
          {dirty && <strong> Tienes cambios sin generar.</strong>}
        </p>
      </form>

      {/* Tamaño de página para la impresión */}
      <style>{`@page { size: ${paper.w}cm ${paper.h}cm; margin: 0; }`}</style>

      <div className={`sheets ${batch.inkSaver ? "ink-saver" : ""}`}>
        {pages.map((page, p) => (
          <div key={p} className={`sheet per-${batch.perPage}`} style={{ width: `${paper.w}cm`, height: `${paper.h}cm` }}>
            {page.map(card => (
              <div key={card.id} className="slot">
                <CardView card={card} code={batch.code} total={batch.count} title={batch.title} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
