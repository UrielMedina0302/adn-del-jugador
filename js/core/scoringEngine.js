import { ARCHETYPES, LEVELS, QUESTIONS, SCALE } from "../data/quizData.js";

const isValidAnswer = (value) => Number.isInteger(value) && SCALE.some((option) => option.value === value);

export function calculateResult(answers, questions = QUESTIONS) {
  if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
    throw new TypeError("Las respuestas deben ser un objeto indexado por id de pregunta.");
  }

  const scores = Object.fromEntries(ARCHETYPES.map(({ id }) => [id, 0]));
  const counts = Object.fromEntries(ARCHETYPES.map(({ id }) => [id, 0]));

  for (const question of questions) {
    if (!Object.hasOwn(scores, question.archetype)) {
      throw new RangeError(`Arquetipo desconocido en la pregunta ${question.id}.`);
    }
    if (!Object.hasOwn(answers, question.id) || !isValidAnswer(answers[question.id])) {
      throw new RangeError(`Falta una respuesta válida para ${question.id}.`);
    }
    scores[question.archetype] += answers[question.id];
    counts[question.archetype] += 1;
  }

  const rankings = ARCHETYPES.map((archetype, order) => {
    const maxScore = counts[archetype.id] * Math.max(...SCALE.map(({ value }) => value));
    const rawScore = scores[archetype.id];
    return {
      ...archetype,
      rawScore,
      maxScore,
      score: maxScore === 0 ? 0 : Math.round((rawScore / maxScore) * 100),
      order
    };
  }).sort((a, b) => b.score - a.score || a.order - b.order);

  const topScore = rankings[0].score;
  const primaryArchetypes = rankings.filter(({ score }) => score === topScore);
  const level = LEVELS.find(({ min, max }) => topScore >= min && topScore <= max);

  return {
    scores: rankings.map(({ id, rawScore, maxScore, score }) => ({ id, rawScore, maxScore, score })),
    ranking: rankings.map(({ id, name, score }) => ({ id, name, score })),
    primaryArchetypes: primaryArchetypes.map(({ id }) => id),
    primary: primaryArchetypes[0],
    level,
    isTie: primaryArchetypes.length > 1
  };
}
