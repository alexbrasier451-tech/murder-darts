import assert from "node:assert/strict";
import test from "node:test";
import { getLexGraphic, lexSceneAsset } from "../src/lex-mode.js";

const specials = [
  [19, "N-N-N-N Nineteen", "nineteen", "nineteen-19"],
  [26, "Bed and Breakfast", "breakfast", "bed-breakfast-26"],
  [30, "Dirty 30", "dirty", "dirty-30"],
  [40, "Naughty 40", "naughty", "naughty-40"],
  [50, "Nifty 50", "nifty", "nifty-50"]
];

test("maps new Lex scores to their dedicated scenes", () => {
  for (const [score, title, scene, asset] of specials) {
    const graphic = getLexGraphic(score);
    assert.equal(graphic.title, title);
    assert.equal(graphic.scene, scene);
    assert.equal(lexSceneAsset(scene), asset);
  }
});

test("keeps ordinary scores quiet in Lex mode", () => {
  assert.equal(getLexGraphic(41), null);
  assert.equal(lexSceneAsset("unknown"), "darts-great");
});
