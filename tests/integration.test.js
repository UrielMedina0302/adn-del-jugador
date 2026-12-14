import { QUESTIONS } from "../js/data/quizData.js";
import { calculateResult } from "../js/core/scoringEngine.js";
import { createSession, getRanking, saveResult } from "../js/services/apiService.js";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function runIntegrationTest() {
  const answers = Object.fromEntries(QUESTIONS.map(({ id, archetype }) => [
    id,
    archetype === "explorador" ? 5 : 1
  ]));
  const result = calculateResult(answers);
  assert(result.primary.id === "explorador", "El motor debe identificar al explorador.");
  assert(result.primary.score === 100, "El arquetipo principal debe tener afinidad máxima.");

  const session = await createSession();
  const saved = await saveResult({
    sessionId: session.sessionId,
    primaryArchetypes: result.primaryArchetypes,
    level: result.level.id,
    scores: result.scores
  });
  const ranking = await getRanking(1);

  assert(saved.sessionId === session.sessionId, "El servicio debe conservar la sesión del motor.");
  assert(saved.primaryArchetypes[0] === result.primary.id, "El resultado persistido debe corresponder al motor.");
  assert(ranking.items[0]?.id === saved.id, "El ranking debe devolver el resultado recién guardado.");
  console.log("✓ integración motor → sesión mock → guardado → ranking");
}

runIntegrationTest().catch((error) => {
  console.error("✗ integración motor → sesión mock → guardado → ranking", error);
  process.exitCode = 1;
});
