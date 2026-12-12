import test from "node:test";
import assert from "node:assert/strict";
import {
  createInitialSnapshot,
  createPieces,
  getLegalMoves,
} from "../shared/src/rules";
import { hint } from "../client/src/PlayFeedback";

function freshTurn() {
  const state = createInitialSnapshot("ABC");
  state.status = "playing";
  state.players.push({
    name: "Ada",
    id: "a",
    color: "red",
    customColor: "",
    connected: true,
    isBot: false,
    ready: true,
    pieces: createPieces("red"),
  });
  return state;
}
test("Attempt hint follows the three-roll rule and the active player", () => {
  const state = freshTurn();
  assert.match(hint(state, "a"), /1 von 3/);
  state.rollAttempts = 2;
  assert.match(hint(state, "a"), /3 von 3/);
  assert.equal(hint(state, "b"), "Ada ist am Zug.");
  state.players[0].pieces[0].position = 2;
  assert.doesNotMatch(hint(state, "a"), /Versuch/);
  state.status = "paused";
  assert.equal(hint(state, "a"), "Partie pausiert");
});
test("A six gives separate instructions for tapping and dragging", () => {
  const state = freshTurn();
  state.diceRolled = true;
  state.diceValue = 6;
  state.legalMoves = getLegalMoves(state);
  assert.match(hint(state, "a"), /Tippe/);
  assert.match(hint(state, "a", true), /Ziehe/);
});
