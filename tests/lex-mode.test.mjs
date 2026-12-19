import assert from "node:assert/strict";
import { statSync } from "node:fs";
import test from "node:test";
import { getLexGraphic, lexSceneAsset } from "../src/lex-mode.js";

const specials = [
  [7, "SEVEN!", "seven", "seven-7"],
  [10, "Ten from Len", "len", "ten-from-len-10"],
  [19, "N-N-N-N Nineteen", "nineteen", "nineteen-19"],
  [26, "Bed and Breakfast", "breakfast", "bed-breakfast-26"],
  [30, "Dirty 30", "dirty", "dirty-30"],
  [40, "Naughty 40", "naughty", "naughty-40"],
  [50, "Nifty 50", "nifty", "nifty-50"],
  [66, "Clickety Click", "clickety", "clickety-click-66"]
];

test("maps new Lex scores to their dedicated scenes", () => {
  for (const [score, title, scene, asset] of specials) {
    const graphic = getLexGraphic(score);
    assert.equal(graphic.title, title);
    assert.equal(graphic.scene, scene);
    assert.equal(lexSceneAsset(scene), asset);
    assert.ok(statSync(new URL(`../assets/lex/${asset}.svg`, import.meta.url)).size > 0);
  }
});

test("leaves ordinary scores without a Lex graphic", () => {
  assert.equal(getLexGraphic(41), null);
  assert.equal(lexSceneAsset("unknown"), "darts-great");
});

test("provides a recorded announcement for every accepted X01 visit score", () => {
  const voiceDirectory = new URL("../assets/lex/voice/", import.meta.url);
  for (let score = 0; score <= 180; score += 1) {
    const audioFile = new URL(`${score}.mp3`, voiceDirectory);
    assert.ok(statSync(audioFile, { throwIfNoEntry: false })?.size > 0, `Missing voice clip for ${score}`);
  }
});
