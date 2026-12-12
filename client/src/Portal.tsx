import { ArrowRight, BookOpen } from "lucide-react";
import type { ReactNode } from "react";
export type GameId = "mensch" | "schach";

export function Portal({
  onRules,
  onSelect,
  children,
}: {
  onRules: () => void;
  onSelect: (id: GameId) => void;
  children: ReactNode;
}) {
  return (
    <main className="felt">
      <section className="tabletop">
        <header>
          <p>✦ Brettspielzimmer ✦</p>
          <h1>
            Was spielen <em>wir?</em>
          </h1>
        </header>
        <button className="pick" onClick={() => onSelect("mensch")}>
          <span>
            Mensch ärgere dich nicht <ArrowRight />
          </span>
        </button>
        <button className="pick second" onClick={() => onSelect("schach")}>
          <span>
            Schach <ArrowRight />
          </span>
        </button>
        <nav aria-label="Spielmenü">
          <button onClick={onRules}>
            <BookOpen size={19} /> Spielregeln
          </button>
        </nav>
      </section>
      {children}
    </main>
  );
}
