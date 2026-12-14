import { useEffect, useMemo, useReducer } from "react";
import { makeBag, TOTAL_BALLS } from "../bingo.js";

const STORAGE_KEY = "bingo-partida-v2";

function initialState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.bag) && saved.bag.length === TOTAL_BALLS) return saved;
  } catch { /* estado guardado inválido: empezamos de cero */ }
  return { bag: makeBag(), drawnCount: 0, pattern: "line" };
}

// El reductor es puro: el azar llega en el payload (la bolsa ya mezclada).
function reducer(state, action) {
  switch (action.type) {
    case "DRAW":
      return state.drawnCount >= TOTAL_BALLS ? state : { ...state, drawnCount: state.drawnCount + 1 };
    case "UNDO":
      return state.drawnCount === 0 ? state : { ...state, drawnCount: state.drawnCount - 1 };
    case "NEW_GAME":
      return { ...state, bag: action.bag, drawnCount: 0 };
    case "SET_PATTERN":
      return { ...state, pattern: action.pattern };
    default:
      return state;
  }
}

/** Estado de la partida que se canta: bolas sacadas y patrón en juego. */
export function useBingoGame() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* sin almacenamiento */ }
  }, [state]);

  const drawn = useMemo(() => state.bag.slice(0, state.drawnCount), [state.bag, state.drawnCount]);
  const drawnSet = useMemo(() => new Set(drawn), [drawn]);

  const actions = useMemo(
    () => ({
      draw: () => dispatch({ type: "DRAW" }),
      undo: () => dispatch({ type: "UNDO" }),
      newGame: () => dispatch({ type: "NEW_GAME", bag: makeBag() }),
      setPattern: pattern => dispatch({ type: "SET_PATTERN", pattern }),
    }),
    []
  );

  return {
    pattern: state.pattern,
    drawn,
    drawnSet,
    last: drawn.at(-1) ?? null,
    finished: state.drawnCount >= TOTAL_BALLS,
    actions,
  };
}
