import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { getLexGraphic } from "../src/lex-mode.js";

const [cli, model, ffmpeg, ...requestedScores] = process.argv.slice(2);
if (!cli || !model || !ffmpeg) {
  throw new Error("Usage: node scripts/generate-lex-voice.mjs <audio.cpp CLI> <VoiceDesign GGUF> <ffmpeg> [score ...]");
}

const scores = requestedScores.length ? requestedScores.map(Number) : Array.from({ length: 181 }, (_, score) => score);
if (scores.some((score) => !Number.isInteger(score) || score < 0 || score > 180)) {
  throw new Error("Scores must be integers from 0 to 180.");
}

const voice = "A mature adult woman from southern England with a very distinct, cultivated English accent, modern Received Pronunciation. Use the rounded cadence and crisp consonants of a classic English stage actress. Her speaking register is deep and chesty, distinctly smoky and husky with audible natural grain, warm and playfully flirtatious.";
const singleWordDelivery = " Say the single word as a slow, deliberate count: a gently stretched vowel and a clear final n, with a low falling pitch.";
const wickedDelivery = " Say the score, then run the rest together in one quick, playful rhythm. Keep the pauses between words very short.";
const delivery = " Speak clearly in a low, unhurried register. When there is a catchphrase, read the score, pause briefly, then deliver the catchphrase with a smile.";
const smallNumbers = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function numberWords(score) {
  if (score < 20) return smallNumbers[score];
  if (score < 100) {
    const remainder = score % 10;
    return tens[Math.floor(score / 10)] + (remainder ? `-${smallNumbers[remainder]}` : "");
  }
  return score === 100 ? "one hundred" : `one hundred and ${numberWords(score - 100)}`;
}

function voiceLine(score) {
  const graphic = getLexGraphic(score);
  if (score === 3) return "Three. One two three and I come with the wicked!";
  if (score === 7) return "Seven!";
  if (score === 19) return "Nineteen. N-n-n-n-nineteen!";
  if (score === 100) return "One... hundred!";
  const words = numberWords(score);
  const count = words[0].toUpperCase() + words.slice(1);
  const title = graphic?.title.replace(/\d+/g, (value) => numberWords(Number(value)));
  return title ? `${count}. ${title.replace(/[.!?]$/, "")}!` : `${count}.`;
}

function run(executable, args) {
  const result = spawnSync(executable, args, { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${executable} exited with ${result.status}\n${result.stderr}\n${result.stdout}`);
  return result.stdout;
}

const work = mkdtempSync(join(tmpdir(), "darts-lex-voice-"));
const output = fileURLToPath(new URL("../assets/lex/voice/", import.meta.url));
try {
  const source = join(work, "requests.json");
  const requests = scores.map((score) => ({
    id: `score-${score}`,
    text: voiceLine(score),
    options: { instruct: voice + (score === 1 ? singleWordDelivery : score === 3 ? wickedDelivery : delivery), language: "en", seed: 19 }
  }));
  writeFileSync(source, JSON.stringify({ requests }));
  console.log(`Rendering ${requests.length} score clips...`);
  run(resolve(cli), ["--task", "vdes", "--family", "qwen3_tts", "--model", resolve(model), "--backend", "cuda", "--request-sequence", source, "--out-dir", work]);

  for (const score of scores) {
    const wav = join(work, `score-${score}.wav`);
    if (!existsSync(wav)) throw new Error(`Missing audio output for score ${score}.`);
    run(resolve(ffmpeg), ["-v", "error", "-nostdin", "-y", "-i", wav, "-af", "loudnorm=I=-18:TP=-2:LRA=5", "-ar", "24000", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "48k", join(work, `${score}.mp3`)]);
  }

  mkdirSync(output, { recursive: true });
  for (const score of scores) copyFileSync(join(work, `${score}.mp3`), join(output, `${score}.mp3`));
  console.log(`Exported ${scores.length} MP3 clips.`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
