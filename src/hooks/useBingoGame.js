import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { makeBag, TOTAL_BALLS } from "../bingo.js";
import { isValidGame, useLiveGame, writeGame } from "./useLiveGame.js";

const STORAGE_KEY = "bingo-partida-v2";

function initialState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (isValidGame(saved)) return saved;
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
    case "REPLACE":
      return action.state;
    default:
      return state;
  }
}

const sameGame = (a, b) =>
  a.drawnCount === b.drawnCount && a.pattern === b.pattern && a.bag.join() === b.bag.join();

/** Datos derivados que muestran el bombo y el tablero. */
export function useDerivedGame(state) {
  const drawn = useMemo(() => (state ? state.bag.slice(0, state.drawnCount) : []), [state]);
  const drawnSet = useMemo(() => new Set(drawn), [drawn]);
  return {
    drawn,
    drawnSet,
    last: drawn.at(-1) ?? null,
    finished: drawn.length >= TOTAL_BALLS,
  };
}

/**
 * Estado de la partida que se canta.
 * Sin liveId: se guarda solo en este navegador.
 * Con liveId (uid del anfitrión): se sincroniza con Firebase y los espectadores la ven en vivo.
 */
export function useBingoGame(liveId) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const [syncError, setSyncError] = useState(null);
  const remote = useLiveGame(liveId);

  const stateRef = useRef(state);
  stateRef.current = state;
  const liveRef = useRef(liveId);
  liveRef.current = liveId;

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* sin almacenamiento */ }
  }, [state]);

  useEffect(() => { setSyncError(null); }, [liveId]);
  useEffect(() => { if (remote.error) setSyncError(remote.error); }, [remote.error]);

  // Al conectarse: si ya hay partida en la nube se adopta; si no, se sube la local.
  useEffect(() => {
    if (!liveId || remote.status !== "ready") return;
    if (isValidGame(remote.data)) {
      if (!sameGame(remote.data, stateRef.current)) {
        const { bag, drawnCount, pattern } = remote.data;
        dispatch({ type: "REPLACE", state: { bag, drawnCount, pattern } });
      }
    } else {
      writeGame(liveId, stateRef.current).catch(setSyncError);
    }
  }, [liveId, remote.status, remote.data]);

  // Aplica la acción en local al instante y, si hay transmisión, la guarda en Firebase.
  const send = useCallback(action => {
    const next = reducer(stateRef.current, action);
    if (next === stateRef.current) return;
    stateRef.current = next; // evita perder clics muy seguidos
    dispatch({ type: "REPLACE", state: next });
    if (liveRef.current) {
      writeGame(liveRef.current, next).then(() => setSyncError(null), setSyncError);
    }
  }, []);

  const actions = useMemo(
    () => ({
      draw: () => send({ type: "DRAW" }),
      undo: () => send({ type: "UNDO" }),
      newGame: () => send({ type: "NEW_GAME", bag: makeBag() }),
      setPattern: pattern => send({ type: "SET_PATTERN", pattern }),
    }),
    [send]
  );

  const derived = useDerivedGame(state);

  return {
    pattern: state.pattern,
    ...derived,
    actions,
    live: Boolean(liveId),
    syncing: Boolean(liveId) && remote.status === "loading",
    syncError,
  };
}
