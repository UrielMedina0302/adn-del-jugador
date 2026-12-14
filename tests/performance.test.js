import { performance } from "node:perf_hooks";
import { QUESTIONS } from "../js/data/quizData.js";
import { calculateResult } from "../js/core/scoringEngine.js";

const ITERATIONS = 1000;
const MAX_P95_MS = 50;
const answers = Object.fromEntries(QUESTIONS.map(({ id }, index) => [id, index % 6]));
const samples = [];
const suiteStart = performance.now();

for (let index = 0; index < ITERATIONS; index += 1) {
  const start = performance.now();
  const result = calculateResult(answers);
  samples.push(performance.now() - start);
  if (!result.primary || result.scores.length !== 6) {
    throw new Error("El motor no devolvió un resultado completo durante el benchmark.");
  }
}

samples.sort((a, b) => a - b);
const p50 = samples[Math.floor(samples.length * 0.5)];
const p95 = samples[Math.floor(samples.length * 0.95)];
const totalMs = performance.now() - suiteStart;

console.log(`Benchmark motor: n=${ITERATIONS}, p50=${p50.toFixed(3)} ms, p95=${p95.toFixed(3)} ms, total=${totalMs.toFixed(1)} ms.`);
if (p95 > MAX_P95_MS) {
  throw new Error(`P95 del motor (${p95.toFixed(3)} ms) supera el umbral local de ${MAX_P95_MS} ms.`);
}
console.log(`✓ performance del motor bajo umbral p95=${MAX_P95_MS} ms`);
