import { useState } from "react";
import {
  ArrowRightLeft,
  Crown,
  Dice6,
  Flag,
  Footprints,
  Shield,
  Swords,
  X,
} from "lucide-react";
import { Modal } from "./Modal";

const ludoRules = [
  [
    Dice6,
    "Raus mit der Sechs",
    "Ihr würfelt reihum im Uhrzeigersinn. Mit einer 6 darfst du eine Figur starten oder eine andere ziehen. Danach würfelst du erneut, auch wenn kein Zug möglich war.",
  ],
  [
    Footprints,
    "Auf der Laufbahn",
    "Überspringen ist erlaubt. Auf einer eigenen Figur darfst du nicht landen. Ist dein Startfeld besetzt und warten noch Figuren, ziehe die eigene Startfigur so bald wie möglich weiter.",
  ],
  [
    Swords,
    "Figuren schlagen",
    "Landest du auf einer fremden Figur, muss sie zurück in die Basis. Bei aktiviertem Schlagzwang musst du einen möglichen Schlagzug wählen.",
  ],
  [
    Flag,
    "Ab ins Ziel",
    "Ziehe mit der genauen Augenzahl in die farbige Zielreihe. Wer zuerst alle vier Figuren ins Ziel bringt, gewinnt.",
  ],
] as const;
const chessRules = [
  [
    Crown,
    "Ziel und Spielbeginn",
    "Weiß beginnt. Setze den gegnerischen König schachmatt. Dein eigener König darf nach keinem Zug im Schach stehen.",
  ],
  [
    ArrowRightLeft,
    "So ziehen die Figuren",
    "Der König geht ein Feld. Der Turm zieht gerade, der Läufer diagonal und die Dame beides. Der Springer zieht zwei Felder in eine Richtung und eins quer. Nur er darf andere Figuren überspringen.",
  ],
  [
    Footprints,
    "Bauern und Umwandlung",
    "Bauern ziehen ein Feld vorwärts, vom Start aus auch zwei. Sie schlagen schräg vorwärts. Auf der letzten Reihe wählst du Dame, Turm, Läufer oder Springer.",
  ],
  [
    Shield,
    "Rochade",
    "Ziehe den König zwei Felder zum Turm. Beide müssen ungezogen sein und der Weg frei. Der König darf weder im Schach stehen noch ein bedrohtes Feld überqueren oder betreten.",
  ],
  [
    Swords,
    "En passant",
    "Zieht ein gegnerischer Bauer zwei Felder neben deinen Bauern, darfst du ihn direkt im nächsten Zug so schlagen, als wäre er nur ein Feld vorgerückt.",
  ],
  [
    Flag,
    "Matt oder Remis",
    "Ohne legalen Zug im Schach verlierst du. Ohne Schach ist es Patt. Auch bei dreifacher Stellung, unzureichendem Material oder 50 Zügen je Seite ohne Bauernzug oder Schlag endet das Spiel hier automatisch remis.",
  ],
] as const;

export function RulesDialog({
  onClose,
  overview = false,
  chess = false,
}: {
  overview?: boolean;
  chess?: boolean;
  onClose: () => void;
}) {
  const [isChess, setChess] = useState(chess);
  return (
    <Modal label="Spielregeln" onClose={onClose}>
      <section className="guide">
        <header>
          <div>
            <p className="eyebrow">
              {isChess ? "Schach" : "Mensch ärgere dich nicht"}
            </p>
            <h2>Spielregeln</h2>
          </div>
          <button aria-label="Schließen" onClick={onClose}>
            <X />
          </button>
        </header>
        {overview && (
          <div className="rule-tabs">
            {["Mensch ärgere dich nicht", "Schach"].map((label, i) => (
              <button
                key={label}
                aria-pressed={isChess === Boolean(i)}
                onClick={() => setChess(Boolean(i))}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        <ol>
          {(isChess ? chessRules : ludoRules).map(([Icon, title, body]) => (
            <li key={title}>
              <Icon aria-hidden="true" />
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            </li>
          ))}
        </ol>
        <footer>
          {isChess
            ? "Tippe auf eine Figur. Punkte zeigen freie Ziele, rote Ringe markieren Schlagzüge."
            : "Keine Figur auf der Laufbahn? Sind die Zielfelder von hinten lückenlos belegt oder noch leer, hast du bis zu drei Würfe für eine 6."}
        </footer>
      </section>
    </Modal>
  );
}
