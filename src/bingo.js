// Lógica pura del bingo de 75 bolas (sin React).

export const LETTERS = ["B", "I", "N", "G", "O"];
// Paleta institucional: azul, rojo, morado, verde y amarillo.
export const COLORS = { B: "#0051c6", I: "#e52724", N: "#4c19af", G: "#249337", O: "#f8ae15" };
// Color del texto sobre cada color (contraste legible).
export const INK = { B: "#fff", I: "#fff", N: "#fff", G: "#fff", O: "#2a1a00" };
export const CENTER = 12; // casilla libre (fila 2, columna 2)
export const TOTAL_BALLS = 75;
export const MAX_CARDS = 1000;

const range5 = [0, 1, 2, 3, 4];
const idx = (row, col) => row * 5 + col;

export const LINES = [
  ...range5.map(r => range5.map(c => idx(r, c))), // filas
  ...range5.map(c => range5.map(r => idx(r, c))), // columnas
  range5.map(i => idx(i, i)),                     // diagonal ↘
  range5.map(i => idx(i, 4 - i)),                 // diagonal ↙
];

// Cada patrón es una lista de formas; se gana completando cualquiera de ellas.
export const PATTERNS = {
  line:    { name: "Línea (horizontal, vertical o diagonal)", short: "Línea", shapes: LINES },
  corners: { name: "Cuatro esquinas", short: "Cuatro esquinas", shapes: [[0, 4, 20, 24]] },
  x:       { name: "Equis (X)", short: "Equis", shapes: [[...LINES[10], ...LINES[11]]] },
  frame:   { name: "Marco", short: "Marco", shapes: [[...LINES[0], ...LINES[4], ...LINES[5], ...LINES[9]]] },
  full:    { name: "Cartón lleno", short: "Cartón lleno", shapes: [Array.from({ length: 25 }, (_, i) => i)] },
};

export const letterOf = n => LETTERS[Math.floor((n - 1) / 15)];
export const colorOf = n => COLORS[letterOf(n)];
export const label = n => `${letterOf(n)}-${n}`;

// ---------- Azar ----------

/** Generador pseudoaleatorio con semilla: el mismo código produce siempre las mismas tarjetas. */
export function seededRng(seed) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(arr, rng = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Bolsa de bolas ya mezclada: se saca en orden. */
export const makeBag = () => shuffle(Array.from({ length: TOTAL_BALLS }, (_, i) => i + 1));

// ---------- Tarjetas ----------

// Sin letras ni números que se confundan (0/O, 1/I).
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const randomBatchCode = () =>
  Array.from({ length: 5 }, () => CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]).join("");
export const normalizeCode = code => String(code).trim().toUpperCase();

export function makeCard(id, rng = Math.random) {
  const numbers = new Array(25);
  range5.forEach(col => {
    const pool = shuffle(Array.from({ length: 15 }, (_, i) => col * 15 + i + 1), rng)
      .slice(0, 5)
      .sort((a, b) => a - b);
    range5.forEach(row => { numbers[idx(row, col)] = pool[row]; });
  });
  numbers[CENTER] = null;
  return { id, numbers };
}

/** Genera un lote de tarjetas únicas a partir de su código. Es determinista. */
export function generateBatch(code, count) {
  const rng = seededRng(normalizeCode(code));
  const seen = new Set();
  const cards = [];
  while (cards.length < count) {
    const card = makeCard(cards.length + 1, rng);
    const key = card.numbers.join(",");
    if (seen.has(key)) continue; // nunca dos tarjetas iguales en un lote
    seen.add(key);
    cards.push(card);
  }
  return cards;
}

/** Reconstruye la tarjeta número n de un lote (para verificar ganadores). */
export const cardFromBatch = (code, n) => generateBatch(code, n)[n - 1];

export const padNumber = (n, total) => String(n).padStart(Math.max(3, String(total).length), "0");

// ---------- Verificación ----------

export const isCovered = (card, i, drawnSet) => i === CENTER || drawnSet.has(card.numbers[i]);

/** Devuelve la forma ganadora o null. */
export function winningShape(card, pattern, drawnSet) {
  return PATTERNS[pattern].shapes.find(shape => shape.every(i => isCovered(card, i, drawnSet))) ?? null;
}

/** Números que le faltan para la forma del patrón que tiene más cerca de completar. */
export function missingNumbersFor(card, pattern, drawnSet) {
  let best = null;
  for (const shape of PATTERNS[pattern].shapes) {
    const missing = shape.filter(i => !isCovered(card, i, drawnSet)).map(i => card.numbers[i]);
    if (!best || missing.length < best.length) best = missing;
  }
  return [...new Set(best)].sort((a, b) => a - b);
}

/** Cuántos números le faltan, como mínimo, para completar el patrón. */
export function missingFor(card, pattern, drawnSet) {
  return Math.min(
    ...PATTERNS[pattern].shapes.map(shape => shape.filter(i => !isCovered(card, i, drawnSet)).length)
  );
}
