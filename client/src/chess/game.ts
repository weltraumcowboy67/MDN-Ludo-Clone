import { Chess, type Move } from "chess.js";

export type Match = { bot: boolean; moves: string[] };
export const storageKey = "brettspielzimmer:chess:v1";

export function replay(moves: string[]) {
  const game = new Chess();
  for (const move of moves) game.move(move);
  return game;
}

export function restoreMatch(): Match {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (
      typeof saved?.bot === "boolean" &&
      Array.isArray(saved.moves) &&
      saved.moves.every((m: unknown) => typeof m === "string")
    ) {
      replay(saved.moves);
      return saved;
    }
  } catch {
    /* Ignore unavailable storage and incomplete saves. */
  }
  return { bot: false, moves: [] };
}

export function status(game: Chess) {
  const white = game.turn() === "w";
  if (game.isCheckmate())
    return "Schachmatt · " + (white ? "Schwarz" : "Weiß") + " gewinnt";
  if (game.isStalemate()) return "Remis · Patt";
  if (game.isThreefoldRepetition()) return "Remis · Stellungswiederholung";
  if (game.isInsufficientMaterial()) return "Remis · Zu wenig Material";
  if (game.isDrawByFiftyMoves()) return "Remis · 50-Züge-Regel";
  return (
    (game.inCheck() ? "Schach! " : "") +
    (white ? "Weiß" : "Schwarz") +
    " am Zug"
  );
}

const values = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
function gain(move: Move) {
  if (move.san.endsWith("#")) return 1000;
  return (
    (move.captured ? values[move.captured] : 0) +
    (move.promotion ? values[move.promotion] - 1 : 0)
  );
}

// A small two-ply opponent. Prefer development and control of the centre on ties.
export function chooseMove(fen: string) {
  const game = new Chess(fen);
  let best = -Infinity;
  let choice: Move | undefined;
  for (const move of game.moves({ verbose: true })) {
    game.move(move);
    const replies = game.moves({ verbose: true });
    const risk = Math.max(0, ...replies.map(gain));
    const center = /^[c-f][3-6]$/.test(move.to) ? 0.25 : 0;
    const score =
      gain(move) -
      risk +
      center +
      (game.inCheck() ? 0.45 : 0) +
      Math.random() * 0.15;
    game.undo();
    if (score > best) {
      best = score;
      choice = move;
    }
  }
  return choice?.san;
}
