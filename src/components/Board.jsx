import { Fragment } from "react";
import { LETTERS, COLORS, INK } from "../bingo.js";

/** Tablero grande con los 75 números; se iluminan los que ya salieron. */
export default function Board({ drawnSet, last }) {
  return (
    <div className="board">
      {LETTERS.map((L, row) => (
        <Fragment key={L}>
          <div className="board-letter" style={{ background: COLORS[L], color: INK[L] }}>{L}</div>
          {Array.from({ length: 15 }, (_, k) => {
            const n = row * 15 + k + 1;
            const cls = ["board-num", drawnSet.has(n) && "on", n === last && "last"].filter(Boolean).join(" ");
            return (
              <div key={n} className={cls} style={{ "--ball-color": COLORS[L], "--ball-ink": INK[L] }}>{n}</div>
            );
          })}
        </Fragment>
      ))}
    </div>
  );
}
