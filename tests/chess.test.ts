import test from "node:test";
import assert from "node:assert/strict";
import { Chess } from "chess.js";
import { chooseMove, replay, status } from "../client/src/chess/game";

test("Computer finds mate and cannot move after game over", () => {
  const game = replay(["f3", "e5", "g4"]);
  assert.equal(chooseMove(game.fen()), "Qh4#");
  game.move("Qh4#");
  assert.equal(status(game), "Schachmatt · Schwarz gewinnt");
  assert.equal(chooseMove(game.fen()), undefined);
});
test("Save replay retains repetition history and rejects illegal moves", () => {
  const cycle = ["Nf3", "Nf6", "Ng1", "Ng8"];
  assert.match(status(replay([...cycle, ...cycle])), /Stellungswiederholung/);
  assert.throws(() => replay(["e5"]));
});
test("Castle, en passant and underpromotion survive replay", () => {
  const castle = replay(["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "O-O"]);
  assert.equal(castle.get("f1")?.type, "r");
  assert.equal(castle.get("g1")?.type, "k");
  const capture = replay(["e4", "a6", "e5", "d5", "exd6"]);
  assert.equal(capture.get("d5"), undefined);
  assert.equal(capture.get("d6")?.color, "w");
  const promotion = replay([
    "a4",
    "h5",
    "a5",
    "h4",
    "a6",
    "h3",
    "axb7",
    "hxg2",
    "bxa8=N",
  ]);
  assert.equal(promotion.get("a8")?.type, "n");
});
test("Stalemate and bare kings have distinct draw messages", () => {
  assert.match(status(new Chess("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1")), /Patt/);
  assert.match(status(new Chess("7k/8/6K1/8/8/8/8/8 w - - 0 1")), /Material/);
});
