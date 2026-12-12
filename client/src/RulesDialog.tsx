import { useState } from "react";
import { Modal } from "./Modal";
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
      <section className="rules-dialog">
        <div className="dialog-head">
          <div>
            <p className="eyebrow">Brettspielzimmer</p>
            <h2>Spielregeln</h2>
          </div>
          <button type="button" className="button-secondary" onClick={onClose}>
            Schließen
          </button>
        </div>
        {overview && (
          <div className="rule-tabs">
            {["Mensch ärgere dich nicht", "Schach"].map((label, i) => (
              <button
                key={label}
                aria-pressed={isChess === Boolean(i)}
                className={isChess !== Boolean(i) ? "button-secondary" : ""}
                onClick={() => setChess(Boolean(i))}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        {isChess ? (
          <ul className="rules-list">
            <li>
              Weiß beginnt. Wähle eine Figur und dann ein markiertes Zielfeld.
              Ziel ist das Schachmatt.
            </li>
            <li>
              Türme ziehen gerade, Läufer diagonal und die Dame in beide
              Richtungen. Der König zieht ein Feld und darf dabei nie im Schach
              stehen.
            </li>
            <li>
              Springer ziehen zwei Felder in eine Richtung und eins quer dazu.
              Sie dürfen über andere Figuren springen.
            </li>
            <li>
              Bauern ziehen vorwärts, beim ersten Zug auch zwei Felder. Sie
              schlagen diagonal. Nach einem gegnerischen Doppelschritt ist
              direkt danach ein Schlag im Vorbeigehen möglich (en passant).
            </li>
            <li>
              Auf der letzten Reihe wählst du eine Dame, einen Turm, einen
              Läufer oder einen Springer.
            </li>
            <li>
              Für die Rochade ziehst du den König zwei Felder zum Turm. Beide
              müssen ungezogen und der Weg frei sein. Kein Königsfeld auf dem
              Weg darf bedroht sein, auch das Startfeld nicht.
            </li>
            <li>
              Ohne legalen Zug verlierst du im Schach, sonst ist es Patt. Auch
              bei dreifacher Stellung, unzureichendem Material oder 50 Zügen je
              Seite ohne Bauernzug oder Schlag endet die Partie hier automatisch
              remis.
            </li>
          </ul>
        ) : (
          <ul className="rules-list">
            <li>Alle Spieler ziehen reihum im Uhrzeigersinn.</li>
            <li>
              Eine Sechs erlaubt das Raussetzen aus dem Start oder einen anderen
              gültigen Zug.
            </li>
            <li>
              Steht eine eigene Figur auf dem Anfangsfeld und weitere Figuren
              sind noch im Start, muss sie so bald wie möglich weiterziehen.
            </li>
            <li>Eigene und fremde Figuren dürfen übersprungen werden.</li>
            <li>Auf eigenen Figuren darf nicht gelandet werden.</li>
            <li>
              Eine gegnerische Figur auf dem Zielfeld wird geschlagen. Mit
              aktivem Schlagzwang muss ein Schlagzug genommen werden.
            </li>
            <li>
              Zielfelder brauchen die genaue Augenzahl. Wer alle vier Figuren im
              Ziel hat, gewinnt.
            </li>
            <li>
              Wer keine Figur auf der Laufbahn hat, darf bei passenden
              Zielfeldern bis zu drei Mal auf eine Sechs würfeln.
            </li>
            <li>
              Nach jeder Sechs gibt es einen weiteren Wurf, auch wenn kein Zug
              möglich war.
            </li>
          </ul>
        )}
      </section>
    </Modal>
  );
}
