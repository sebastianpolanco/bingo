import { useEffect, useState } from "react";
import { doc, onSnapshot, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase.js";
import { PATTERNS, TOTAL_BALLS } from "../bingo.js";

// Cada anfitrión tiene una sola partida en vivo: games/{uid del anfitrión}.
const gameRef = gameId => doc(db, "games", gameId);

/** Solo se aceptan partidas bien formadas (mismas condiciones que firestore.rules). */
export function isValidGame(data) {
  return (
    data != null &&
    Array.isArray(data.bag) && data.bag.length === TOTAL_BALLS &&
    Number.isInteger(data.drawnCount) && data.drawnCount >= 0 && data.drawnCount <= TOTAL_BALLS &&
    Object.hasOwn(PATTERNS, data.pattern)
  );
}

/** Guarda la partida (solo los campos permitidos). */
export function writeGame(gameId, { bag, drawnCount, pattern }) {
  return setDoc(gameRef(gameId), { bag, drawnCount, pattern, updatedAt: serverTimestamp() });
}

/** Anuncia "¡Bingo!" a todos los espectadores (guarda la hora del anuncio). */
export function announceBingo(gameId) {
  return updateDoc(gameRef(gameId), { bingoAt: serverTimestamp(), updatedAt: serverTimestamp() });
}

/** Hora del último anuncio de ¡Bingo! en milisegundos (o null). */
export const bingoTime = data => data?.bingoAt?.toMillis?.() ?? null;

/**
 * Escucha en tiempo real la partida gameId.
 * status: "off" (sin id) | "loading" | "ready" | "error". data: null si no existe.
 */
export function useLiveGame(gameId) {
  const [snap, setSnap] = useState({ status: "off", data: null, error: null });

  useEffect(() => {
    if (!gameId) {
      setSnap({ status: "off", data: null, error: null });
      return;
    }
    setSnap({ status: "loading", data: null, error: null });
    return onSnapshot(
      gameRef(gameId),
      d => setSnap({ status: "ready", data: d.exists() ? d.data() : null, error: null }),
      error => setSnap({ status: "error", data: null, error })
    );
  }, [gameId]);

  return snap;
}
