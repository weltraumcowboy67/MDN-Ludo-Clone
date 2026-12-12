import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, BookOpen, RefreshCw, Undo2 } from "lucide-react";
import { defaultPieces } from "react-chessboard";
import { SQUARES, type Square, type PieceSymbol } from "chess.js";
import { ConfirmDialog } from "../ConfirmDialog";
import { Modal } from "../Modal";
import { RulesDialog } from "../RulesDialog";
import { chooseMove, replay, restoreMatch, status, storageKey } from "./game";
import "./chess.css";

const names = {
  k: "König",
  q: "Dame",
  r: "Turm",
  b: "Läufer",
  n: "Springer",
  p: "Bauer",
};
export default function ChessGame({ onBack }: { onBack: () => void }) {
  const [match, setMatch] = useState(restoreMatch);
  const [selected, select] = useState<Square | null>(null);
  const [promotion, promote] = useState<Square | null>(null);
  const [flip, setFlip] = useState(false);
  const [reset, setReset] = useState<boolean | null>(null);
  const [rules, setRules] = useState(false);
  const [warning, warn] = useState("");
  const [saveError, setSaveError] = useState(false);
  const log = useRef<HTMLOListElement>(null);
  const { bot, moves } = match;
  const game = useMemo(() => replay(moves), [moves]);
  const history = useMemo(() => game.history({ verbose: true }), [game]);
  const last = history.at(-1);
  const legal = selected ? game.moves({ square: selected, verbose: true }) : [];
  const finished = game.isGameOver();
  const thinking = bot && game.turn() === "b" && !finished;
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(match));
    } catch {
      setSaveError(true);
    }
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [match]);
  useEffect(() => {
    if (!thinking || reset !== null) return;
    const timer = setTimeout(() => {
      const reply = chooseMove(game.fen());
      if (reply) setMatch({ bot, moves: [...moves, reply] });
    }, 380);
    return () => clearTimeout(timer);
  }, [thinking, game, bot, moves, reset]);

  function update(next: string[], computer = bot) {
    warn("");
    setMatch({ moves: next, bot: computer });
    select(null);
    promote(null);
    setReset(null);
  }
  function restart(computer: boolean) {
    if (!moves.length) update([], computer);
    else setReset(computer);
  }
  function navigate(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    const offsets: Record<string, number> = {
      ArrowDown: 8,
      ArrowUp: -8,
      ArrowLeft: -1,
      ArrowRight: 1,
    };
    const offset = offsets[event.key];
    if (!offset) return;
    event.preventDefault();
    const dest = index + offset;
    if (
      Math.abs(offset) === 1 &&
      Math.floor(index / 8) !== Math.floor(dest / 8)
    )
      return;
    event.currentTarget.parentElement
      ?.querySelectorAll("button")
      [dest]?.focus();
  }
  function play(square: Square, piece?: PieceSymbol) {
    if (thinking || finished) return;
    const move = legal.find(
      (m) => m.to === square && (!piece || piece === m.promotion),
    );
    warn("");
    if (!move) {
      if (game.get(square)?.color === game.turn()) {
        select(selected === square ? null : square);
      } else {
        warn(
          selected
            ? "Zug nach " +
                square +
                " nicht möglich. Wähle ein markiertes Ziel."
            : "Wähle zuerst eine eigene Figur.",
        );
      }
      return;
    }
    if (move.promotion && !piece) {
      promote(square);
      return;
    }
    update([...moves, move.san]);
  }

  const targets = new Set(legal.map((move) => move.to)).size;
  const lastMove = last
    ? names[last.piece] +
      " " +
      last.from +
      " → " +
      last.to +
      (last.captured ? " · " + names[last.captured] + " geschlagen" : "") +
      (last.promotion ? " · " + names[last.promotion] : "")
    : "";
  const feedback =
    warning ||
    (selected
      ? names[game.get(selected)!.type] +
        " auf " +
        selected +
        " · " +
        (targets === 0
          ? "Kein Zug möglich"
          : targets === 1
            ? "1 mögliches Ziel"
            : targets + " mögliche Ziele")
      : lastMove ||
        (bot
          ? "Du spielst Weiß. Wähle eine Figur."
          : "Wähle eine Figur, um ihre Ziele zu sehen."));
  return (
    <main className="chess-room">
      <div className="chess-wrap">
        <header>
          <button onClick={onBack}>
            <ArrowLeft /> Spielauswahl
          </button>
          <button onClick={() => setRules(true)}>
            <BookOpen /> Regeln
          </button>
        </header>
        <section className="chess-board" aria-label="Schachbrett">
          {(flip ? [...SQUARES].reverse() : SQUARES).map((square, index) => {
            const piece = game.get(square);
            const target = legal.find((move) => move.to === square);
            const checked =
              piece?.type === "k" &&
              piece.color === game.turn() &&
              game.inCheck();
            const label = piece
              ? (piece.color === "w" ? "Weiß " : "Schwarz ") + names[piece.type]
              : "leer";
            const color =
              (index + Math.floor(index / 8)) % 2 ? "brown" : "cream";
            return (
              <button
                key={square}
                aria-label={
                  square + " " + label + (target ? ", mögliches Ziel" : "")
                }
                aria-pressed={selected === square}
                data-square={square}
                className={[
                  color,
                  checked ? "check" : "",
                  target ? (target.captured ? "target capture" : "target") : "",
                  last?.from === square || last?.to === square ? "recent" : "",
                ].join(" ")}
                onKeyDown={(e) => navigate(e, index)}
                draggable={
                  !finished && !thinking && piece?.color === game.turn()
                }
                onDragStart={(e) => {
                  warn("");
                  select(square);
                  e.dataTransfer.setData("text/plain", square);
                }}
                onDragOver={(e) => {
                  if (selected) e.preventDefault();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (selected) play(square);
                }}
                onClick={() => play(square)}
                aria-disabled={thinking || finished}
              >
                {index % 8 === 0 && <small>{square[1]}</small>}
                {piece &&
                  defaultPieces[piece.color + piece.type.toUpperCase()]()}
                {index >= 56 && <small className="file">{square[0]}</small>}
              </button>
            );
          })}
        </section>
        <aside className="chess-panel">
          <h1>Schach</h1>
          <label>
            Spielmodus
            <select
              value={bot ? "bot" : "local"}
              onChange={(e) => restart(e.target.value === "bot")}
            >
              <option value="local">Zu zweit am Gerät</option>
              <option value="bot">Gegen den Computer</option>
            </select>
          </label>
          <h2 role="status">
            {thinking ? "Computer überlegt …" : status(game)}
          </h2>
          <div
            className="chess-feedback"
            role="status"
            data-warning={!!warning}
          >
            {feedback}
          </div>
          {selected && targets > 0 && (
            <div className="legend">
              <span>Zug</span>
              {legal.some((m) => m.captured) && <span>Schlagzug</span>}
            </div>
          )}
          <div className="tools">
            <button
              className="button-secondary"
              disabled={!moves.length}
              onClick={() =>
                update(moves.slice(0, bot && game.turn() === "w" ? -2 : -1))
              }
            >
              <Undo2 />
              Zurück
            </button>
            <button className="button-secondary" onClick={() => setFlip(!flip)}>
              <RefreshCw />
              Drehen
            </button>
          </div>
          <button className="print-action" onClick={() => restart(bot)}>
            Neue Partie
          </button>
          <div className="notation">
            <strong>Zugverlauf</strong>
            <ol ref={log}>
              {!moves.length ? (
                <li>Noch keine Züge</li>
              ) : (
                moves.map(
                  (m, i) =>
                    i % 2 === 0 && (
                      <li key={i}>
                        <span>{1 + i / 2}.</span>
                        <b>{m}</b>
                        <b>{moves[i + 1]}</b>
                      </li>
                    ),
                )
              )}
            </ol>
          </div>
          {saveError && <p role="alert">Speichern im Browser nicht möglich.</p>}
        </aside>
      </div>
      {rules && <RulesDialog chess onClose={() => setRules(false)} />}
      {reset !== null && (
        <ConfirmDialog
          title="Bisherige Schachpartie löschen und neu starten?"
          confirmLabel="Neu starten"
          onConfirm={() => update([], reset)}
          onCancel={() => setReset(null)}
        />
      )}
      {promotion && (
        <Modal label="Bauern umwandeln" onClose={() => promote(null)}>
          <section className="chess-panel">
            <h2>Bauern umwandeln</h2>
            {(["q", "r", "b", "n"] as const).map((p) => (
              <button key={p} onClick={() => play(promotion, p)}>
                {names[p]}
              </button>
            ))}
            <button className="button-secondary" onClick={() => promote(null)}>
              Abbrechen
            </button>
          </section>
        </Modal>
      )}
    </main>
  );
}
