import { useEffect, useState } from "react";
import { Clock3, List } from "lucide-react";
import {
  canUseThreeRollAttempts,
  isHomePosition,
} from "../../shared/src/rules";
import type { GameStateSnapshot, PlayerState } from "../../shared/src/types";
import { Pawn } from "./Pawn";

export function Seat({
  state,
  player,
  color,
  mine,
  active,
}: {
  state: GameStateSnapshot;
  player: PlayerState;
  color: string;
  mine: boolean;
  active: boolean;
}) {
  const goals = player.pieces.filter((p) =>
    isHomePosition(p.position, state.gameMode),
  ).length;
  return (
    <>
      <svg viewBox="-38 -43 80 86" aria-hidden="true">
        <Pawn color={color} />
      </svg>
      <div className="seat-info">
        <strong>{player.name}</strong>
        <div className="seat-detail">
          {mine && <b>Du</b>}
          {active ? (
            <b className="on-turn">Am Zug</b>
          ) : !player.connected && !player.isBot ? (
            <b>Offline</b>
          ) : null}
          <span aria-label={goals + " von 4 im Ziel"}>
            {player.pieces.map((p, i) => (
              <i
                key={p.id}
                style={{ background: i < goals ? color : "transparent" }}
              />
            ))}{" "}
            {goals}/4
          </span>
        </div>
      </div>
    </>
  );
}

export function Clock({ deadline }: { deadline: number }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, []);
  const seconds = Math.max(0, Math.ceil((deadline - now) / 1000));
  if (!deadline) return null;
  return (
    <span className="turn-clock" data-urgent={seconds <= 5}>
      <Clock3 size={18} />
      {seconds} s
    </span>
  );
}

export function hint(state: GameStateSnapshot, meId: string, drag = false) {
  const player = state.players[state.currentPlayerIndex];
  if (state.status === "paused") return "Partie pausiert";
  if (player?.id !== meId)
    return (player?.name ?? "Mitspieler") + " ist am Zug.";
  if (state.legalMoves.length) {
    const capture = state.legalMoves.some((move) => move.captures.length);
    return (
      (capture ? "Schlag möglich! " : "") +
      (drag
        ? "Ziehe eine leuchtende Figur zum Ziel."
        : "Tippe auf eine leuchtende Figur.")
    );
  }
  if (canUseThreeRollAttempts(player, state.gameMode))
    return (
      "Eine 6 zum Start · Versuch " +
      Math.min(state.rollAttempts + 1, 3) +
      " von 3"
    );
  return "Würfle für deinen nächsten Zug.";
}

export function PlayLog({ event }: { event: string }) {
  const [expanded, setExpanded] = useState(false);
  const [events, setEvents] = useState<string[]>([]);
  useEffect(() => {
    if (event)
      setEvents((prev) =>
        prev[0] === event ? prev : [event, ...prev.slice(0, 3)],
      );
  }, [event]);
  return (
    <section className="play-log" data-expanded={expanded}>
      {events.length > 1 && (
        <button aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? "Weniger" : "Verlauf"}
        </button>
      )}
      <h2>
        <List size={21} /> Spielverlauf
      </h2>
      <ol aria-live="polite">
        {events.map((message, i) => (
          <li key={i}>{message}</li>
        ))}
      </ol>
    </section>
  );
}
