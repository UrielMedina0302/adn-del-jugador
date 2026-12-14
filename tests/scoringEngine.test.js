import { ARCHETYPES, QUESTIONS } from "../js/data/quizData.js";
import { calculateResult } from "../js/core/scoringEngine.js";

const tests = [];

function test(name, callback) {
  tests.push({ name, callback });
}

function equal(actual, expected, message = "Los valores no coinciden") {
  if (actual !== expected) throw new Error(`${message}: esperado ${expected}, recibido ${actual}`);
}

function throws(callback, pattern) {
  let error;
  try {
    callback();
  } catch (caught) {
    error = caught;
  }
  if (!error || !pattern.test(error.message)) {
    throw new Error(`Se esperaba un error que coincida con ${pattern}.`);
  }
}

function allAnswers(value) {
  return Object.fromEntries(QUESTIONS.map(({ id }) => [id, value]));
}

test("puntúa cada arquetipo y normaliza al rango 0–100", () => {
  const answers = Object.fromEntries(QUESTIONS.map((question) => [
    question.id,
    question.archetype === "explorador" ? 5 : 0
  ]));
  const result = calculateResult(answers);
  equal(result.primary.id, "explorador");
  equal(result.primary.score, 100);
  equal(result.level.id, "dominante");
  equal(result.scores.length, ARCHETYPES.length);
});

test("detecta empates y resuelve el ranking de forma determinista", () => {
  const result = calculateResult(allAnswers(0));
  equal(result.isTie, true);
  equal(result.primaryArchetypes.length, ARCHETYPES.length);
  equal(result.ranking[0].id, ARCHETYPES[0].id);
  equal(result.level.id, "latente");
});

test("asigna el límite de nivel al rango correcto", () => {
  const questions = QUESTIONS.filter(({ archetype }) => archetype === "explorador");
  const answers = Object.fromEntries(questions.map(({ id }) => [id, 2]));
  const result = calculateResult(answers, questions);
  equal(result.primary.score, 40);
  equal(result.level.id, "emergente");
});

test("rechaza respuestas ausentes, fuera de escala y arquetipos desconocidos", () => {
  throws(() => calculateResult({}), /Falta una respuesta/);
  throws(() => calculateResult({ ...allAnswers(0), q01: 6 }), /respuesta válida/);
  throws(() => calculateResult(allAnswers(0), [{ id: "bad", archetype: "desconocido" }]), /Arquetipo desconocido/);
});

const results = tests.map(({ name, callback }) => {
  try {
    callback();
    return { name, passed: true };
  } catch (error) {
    return { name, passed: false, error };
  }
});

for (const result of results) {
  const message = `${result.passed ? "✓" : "✗"} ${result.name}`;
  if (typeof console !== "undefined") {
    (result.passed ? console.log : console.error)(message, result.error ?? "");
  }
}

const failed = results.filter(({ passed }) => !passed);
if (failed.length) {
  throw new Error(`${failed.length} de ${results.length} pruebas fallaron.`);
}
if (typeof process !== "undefined") process.stdout.write(`${results.length} pruebas aprobadas.\n`);
