import { ARCHETYPES, QUESTIONS, SCALE } from "./data/quizData.js";
import { calculateResult } from "./core/scoringEngine.js";
import { createSession, saveResult } from "./services/apiService.js";

const intro = document.querySelector(".intro-panel");
const quizView = document.querySelector("#quiz-view");
const resultView = document.querySelector("#result-view");
const liveRegion = document.querySelector("#live-region");
const startButton = document.querySelector("#start-button");

const state = {
  answers: {},
  currentQuestion: 0,
  session: null,
  result: null
};

function announce(message) {
  liveRegion.textContent = message;
}

function setView(view) {
  intro.hidden = view !== "intro";
  quizView.hidden = view !== "quiz";
  resultView.hidden = view !== "result";
  document.querySelector("#app").focus({ preventScroll: true });
}

async function startQuiz() {
  state.answers = {};
  state.currentQuestion = 0;
  state.result = null;
  startButton.disabled = true;
  try {
    state.session = await createSession();
  } catch (error) {
    console.error("No se pudo iniciar una sesión del test.", error);
    state.session = null;
  } finally {
    startButton.disabled = false;
  }
  renderQuestion();
  setView("quiz");
}

function renderQuestion() {
  const index = state.currentQuestion;
  const question = QUESTIONS[index];
  const progress = Math.round(((index + 1) / QUESTIONS.length) * 100);
  const selected = state.answers[question.id];
  const options = SCALE.map(({ value, label }) => {
    const checked = selected === value;
    return `
      <div>
        <input class="answer-input" type="radio" name="answer" id="answer-${value}" value="${value}" ${checked ? "checked" : ""}>
        <label class="answer-option" for="answer-${value}">
          <strong>${value}</strong><span>${label}</span>
        </label>
      </div>`;
  }).join("");

  quizView.innerHTML = `
    <div class="quiz-topline"><span>Tu recorrido</span><span>Pregunta ${index + 1} de ${QUESTIONS.length}</span></div>
    <div class="progress-track" role="progressbar" aria-label="Progreso del test" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}">
      <div class="progress-fill" style="width: ${progress}%"></div>
    </div>
    <div class="quiz-card">
      <p class="question-kicker">PREGUNTA ${String(index + 1).padStart(2, "0")}</p>
      <h2 class="question-title" id="question-title">${question.prompt}</h2>
      <fieldset aria-labelledby="question-title" style="border: 0; margin: 0; padding: 0">
        <legend class="sr-only">Selecciona cuánto te representa</legend>
        <div class="scale-labels"><span>No me representa</span><span>Me representa</span></div>
        <div class="answer-options">${options}</div>
      </fieldset>
      <p class="validation-message" id="validation-message" aria-live="polite"></p>
      <div class="quiz-actions">
        <button class="button button-secondary" id="back-button" type="button" ${index === 0 ? "disabled" : ""}>← Anterior</button>
        <button class="button button-primary" id="next-button" type="button">${index === QUESTIONS.length - 1 ? "Ver mi resultado" : "Siguiente"} <span aria-hidden="true">→</span></button>
      </div>
    </div>`;

  quizView.querySelectorAll('input[name="answer"]').forEach((input) => {
    input.addEventListener("change", (event) => {
      state.answers[question.id] = Number(event.currentTarget.value);
      quizView.querySelector("#validation-message").textContent = "";
    });
  });
  quizView.querySelector("#back-button").addEventListener("click", previousQuestion);
  quizView.querySelector("#next-button").addEventListener("click", nextQuestion);
  announce(`Pregunta ${index + 1} de ${QUESTIONS.length}. ${question.prompt}`);
}

function previousQuestion() {
  if (state.currentQuestion === 0) return;
  state.currentQuestion -= 1;
  renderQuestion();
  quizView.querySelector("#question-title").focus?.();
}

function nextQuestion() {
  const question = QUESTIONS[state.currentQuestion];
  if (!Object.hasOwn(state.answers, question.id)) {
    quizView.querySelector("#validation-message").textContent = "Selecciona una opción para continuar.";
    return;
  }
  if (state.currentQuestion < QUESTIONS.length - 1) {
    state.currentQuestion += 1;
    renderQuestion();
    return;
  }
  finishQuiz();
}

async function finishQuiz() {
  state.result = calculateResult(state.answers);
  renderResult();
  setView("result");
  try {
    await saveResult({
      sessionId: state.session?.sessionId ?? null,
      primaryArchetypes: state.result.primaryArchetypes,
      level: state.result.level.id,
      scores: state.result.scores
    });
    resultView.querySelector("#result-notice").textContent = "Tu resultado está listo.";
  } catch (error) {
    console.error("No se pudo guardar el resultado.", error);
    resultView.querySelector("#result-notice").textContent = "No se pudo guardar el resultado. Puedes volver a intentarlo más tarde.";
  }
}

function renderResult() {
  const result = state.result;
  const primary = result.primary;
  const tiedNames = result.primaryArchetypes.map((id) => ARCHETYPES.find((item) => item.id === id).name);
  const otherTop = result.ranking
    .filter(({ id }) => !result.primaryArchetypes.includes(id))
    .slice(0, 2)
    .map(({ name }) => name);

  resultView.innerHTML = `
    <div class="result-card">
      <p class="result-kicker">TU ADN DE JUGADOR</p>
      <div class="character-art">
        <img src="${primary.image}" alt="Ilustración del arquetipo ${primary.name}">
        <span class="character-fallback" aria-hidden="true">${primary.icon}</span>
      </div>
      <h2 class="result-title">${result.isTie ? "ADN híbrido" : primary.name}</h2>
      <p class="result-subtitle">${result.isTie ? tiedNames.join(" + ") : primary.subtitle}</p>
      <p class="result-description">${result.isTie
        ? `Tu forma de jugar combina la curiosidad de ${tiedNames.join(" y ")}. No tienes un solo estilo: tu mezcla te hace único.`
        : primary.description}</p>
      <div class="score-chip"><span>${result.level.label}</span><span aria-hidden="true">·</span><strong>${primary.score}% de afinidad</strong></div>
      <p class="secondary-archetypes">También hay algo de <strong>${otherTop.join(" y ")}</strong> en ti.</p>
      <div class="result-actions">
        <button class="button button-primary" id="restart-button" type="button">Volver a jugar <span aria-hidden="true">↻</span></button>
        <button class="button button-secondary" id="share-button" type="button">Compartir resultado <span aria-hidden="true">↗</span></button>
      </div>
      <p class="result-notice" id="result-notice" aria-live="polite"></p>
    </div>`;

  const image = resultView.querySelector(".character-art img");
  const fallback = resultView.querySelector(".character-fallback");
  fallback.hidden = true;
  image.addEventListener("error", () => {
    image.hidden = true;
    fallback.hidden = false;
  }, { once: true });
  image.addEventListener("load", () => {
    fallback.hidden = true;
  }, { once: true });
  resultView.querySelector("#restart-button").addEventListener("click", () => {
    setView("intro");
    announce("Inicio del test.");
  });
  resultView.querySelector("#share-button").addEventListener("click", shareResult);
}

async function shareResult() {
  const text = `Mi ADN de jugador es ${state.result.primary.name} (${state.result.level.label}). ¿Cuál es el tuyo?`;
  try {
    if (navigator.share) {
      await navigator.share({ title: "ADN del Jugador", text, url: window.location.href });
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(`${text} ${window.location.href}`);
      resultView.querySelector("#result-notice").textContent = "¡Resultado copiado al portapapeles!";
    } else {
      resultView.querySelector("#result-notice").textContent = text;
    }
  } catch (error) {
    if (error.name !== "AbortError") {
      console.error("No se pudo compartir el resultado.", error);
      resultView.querySelector("#result-notice").textContent = "No se pudo compartir. Puedes copiar el texto de tu resultado.";
    }
  }
}

startButton.addEventListener("click", startQuiz);
