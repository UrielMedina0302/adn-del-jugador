import { createSession, getRanking, saveResult } from "../js/services/apiService.js";

const tests = [];

function test(name, callback) {
  tests.push({ name, callback });
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

let session;
let olderResult;
let newerResult;

test("crea una sesión anónima en modo mock", async () => {
  session = await createSession();
  assert(typeof session.sessionId === "string" && session.sessionId.length > 0, "La sesión debe tener un ID.");
  assert(session.mode === "mock", "La sesión debe indicar modo mock.");
  assert(!Number.isNaN(Date.parse(session.createdAt)), "La sesión debe incluir una fecha válida.");
});

test("guarda resultados mock con IDs y conserva su payload", async () => {
  const payload = {
    sessionId: session.sessionId,
    primaryArchetypes: ["explorador"],
    level: "dominante",
    scores: [{ id: "explorador", rawScore: 15, maxScore: 15, score: 100 }]
  };
  olderResult = await saveResult(payload);
  assert(typeof olderResult.id === "string" && olderResult.id.length > 0, "El resultado debe tener un ID.");
  assert(olderResult.sessionId === payload.sessionId, "El resultado debe conservar la sesión.");
  assert(olderResult.primaryArchetypes[0] === "explorador", "El resultado debe conservar el arquetipo.");
  assert(!Number.isNaN(Date.parse(olderResult.createdAt)), "El resultado debe incluir una fecha válida.");

  newerResult = await saveResult({
    ...payload,
    primaryArchetypes: ["pensador"],
    level: "emergente"
  });
  assert(newerResult.id !== olderResult.id, "Cada resultado debe tener un ID distinto.");
});

test("el ranking mock ordena por recientes y respeta el límite", async () => {
  const ranking = await getRanking(1);
  assert(ranking.mode === "mock", "El ranking debe indicar modo mock.");
  assert(ranking.items.length === 1, "El límite solicitado debe acotar el ranking.");
  assert(ranking.items[0].id === newerResult.id, "El resultado más reciente debe aparecer primero.");

  const fullRanking = await getRanking();
  assert(fullRanking.items.some(({ id }) => id === olderResult.id), "El ranking debe incluir resultados guardados.");
  assert(fullRanking.items.some(({ id }) => id === newerResult.id), "El ranking debe incluir el resultado reciente.");
});

test("normaliza límites cero y negativos al mínimo, y no numéricos al predeterminado", async () => {
  const zeroLimit = await getRanking(0);
  assert(zeroLimit.items.length === 1, "Un límite cero debe normalizarse a uno.");
  const negativeLimit = await getRanking(-3);
  assert(negativeLimit.items.length === 1, "Un límite negativo debe normalizarse a uno.");
  const invalidLimit = await getRanking(Number.NaN);
  assert(invalidLimit.items.length >= 2, "Un límite no numérico debe usar el predeterminado.");
});

let failures = 0;
for (const { name, callback } of tests) {
  try {
    await callback();
    console.log(`✓ ${name}`);
  } catch (error) {
    failures += 1;
    console.error(`✗ ${name}`, error);
  }
}

if (failures > 0) {
  throw new Error(`${failures} de ${tests.length} pruebas del servicio fallaron.`);
}

console.log(`${tests.length} pruebas del servicio aprobadas.`);
