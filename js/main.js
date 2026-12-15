import { ARCHETYPES, HYBRID_IMAGE, QUESTIONS, SCALE } from "./data/quizData.js";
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

function createElement(tagName, className = "", textContent) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (textContent !== undefined) element.textContent = textContent;
  return element;
}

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
  const topline = createElement("div", "quiz-topline");
  topline.append(
    createElement("span", "", "Tu recorrido"),
    createElement("span", "", `Pregunta ${index + 1} de ${QUESTIONS.length}`)
  );

  const progressTrack = createElement("div", "progress-track");
  progressTrack.setAttribute("role", "progressbar");
  progressTrack.setAttribute("aria-label", "Progreso del test");
  progressTrack.setAttribute("aria-valuemin", "0");
  progressTrack.setAttribute("aria-valuemax", "100");
  progressTrack.setAttribute("aria-valuenow", String(progress));
  const progressFill = createElement("div", "progress-fill");
  progressFill.style.width = `${progress}%`;
  progressTrack.append(progressFill);

  const quizCard = createElement("div", "quiz-card");
  quizCard.append(createElement("p", "question-kicker", `PREGUNTA ${String(index + 1).padStart(2, "0")}`));

  const questionTitle = createElement("h2", "question-title", question.prompt);
  questionTitle.id = "question-title";
  quizCard.append(questionTitle);

  const fieldset = createElement("fieldset");
  fieldset.setAttribute("aria-labelledby", "question-title");
  fieldset.style.border = "0";
  fieldset.style.margin = "0";
  fieldset.style.padding = "0";
  fieldset.append(createElement("legend", "sr-only", "Selecciona cuánto te representa"));

  const scaleLabels = createElement("div", "scale-labels");
  scaleLabels.append(
    createElement("span", "", "No me representa"),
    createElement("span", "", "Me representa")
  );
  fieldset.append(scaleLabels);

  const answerOptions = createElement("div", "answer-options");
  SCALE.forEach(({ value, label }) => {
    const option = createElement("div");
    const input = createElement("input", "answer-input");
    input.type = "radio";
    input.name = "answer";
    input.id = `answer-${value}`;
    input.value = String(value);
    input.checked = selected === value;

    const optionLabel = createElement("label", "answer-option");
    optionLabel.htmlFor = input.id;
    optionLabel.append(
      createElement("strong", "", String(value)),
      createElement("span", "", label)
    );
    option.append(input, optionLabel);
    answerOptions.append(option);
  });
  fieldset.append(answerOptions);
  quizCard.append(fieldset);

  const validationMessage = createElement("p", "validation-message");
  validationMessage.id = "validation-message";
  validationMessage.setAttribute("aria-live", "polite");
  quizCard.append(validationMessage);

  const quizActions = createElement("div", "quiz-actions");
  const backButton = createElement("button", "button button-secondary", "← Anterior");
  backButton.id = "back-button";
  backButton.type = "button";
  backButton.disabled = index === 0;

  const nextButton = createElement("button", "button button-primary");
  nextButton.id = "next-button";
  nextButton.type = "button";
  nextButton.append(document.createTextNode(
    index === QUESTIONS.length - 1 ? "Ver mi resultado " : "Siguiente "
  ));
  const nextArrow = createElement("span", "", "→");
  nextArrow.setAttribute("aria-hidden", "true");
  nextButton.append(nextArrow);
  quizActions.append(backButton, nextButton);
  quizCard.append(quizActions);

  quizView.replaceChildren(topline, progressTrack, quizCard);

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

  const resultCard = createElement("div", "result-card");
  resultCard.append(createElement("p", "result-kicker", "TU ADN DE JUGADOR"));

  const characterArt = createElement("div", "character-art");
  const image = createElement("img");
  image.src = result.isTie ? HYBRID_IMAGE : primary.image;
  image.alt = result.isTie ? "Ilustración del ADN híbrido" : `Ilustración del arquetipo ${primary.name}`;
  const fallback = createElement("span", "character-fallback", primary.icon);
  fallback.setAttribute("aria-hidden", "true");
  fallback.hidden = true;
  characterArt.append(image, fallback);
  resultCard.append(characterArt);

  resultCard.append(
    createElement("h2", "result-title", result.isTie ? "ADN híbrido" : primary.name),
    createElement("p", "result-subtitle", result.isTie ? tiedNames.join(" + ") : primary.subtitle),
    createElement(
      "p",
      "result-description",
      result.isTie
        ? `Tu forma de jugar combina la curiosidad de ${tiedNames.join(" y ")}. No tienes un solo estilo: tu mezcla te hace único.`
        : primary.description
    )
  );

  const scoreChip = createElement("div", "score-chip");
  const scoreSeparator = createElement("span", "", "·");
  scoreSeparator.setAttribute("aria-hidden", "true");
  scoreChip.append(
    createElement("span", "", result.level.label),
    scoreSeparator,
    createElement("strong", "", `${primary.score}% de afinidad`)
  );
  resultCard.append(scoreChip);

  const secondaryArchetypes = createElement("p", "secondary-archetypes");
  secondaryArchetypes.append(
    document.createTextNode("También hay algo de "),
    createElement("strong", "", otherTop.join(" y ")),
    document.createTextNode(" en ti.")
  );
  resultCard.append(secondaryArchetypes);

  const resultActions = createElement("div", "result-actions");
  const restartButton = createElement("button", "button button-primary");
  restartButton.id = "restart-button";
  restartButton.type = "button";
  restartButton.append(document.createTextNode("Volver a jugar "));
  const restartIcon = createElement("span", "", "↻");
  restartIcon.setAttribute("aria-hidden", "true");
  restartButton.append(restartIcon);

  const shareButton = createElement("button", "button button-secondary");
  shareButton.id = "share-button";
  shareButton.type = "button";
  shareButton.append(document.createTextNode("Compartir resultado "));
  const shareIcon = createElement("span", "", "↗");
  shareIcon.setAttribute("aria-hidden", "true");
  shareButton.append(shareIcon);
  resultActions.append(restartButton, shareButton);
  resultCard.append(resultActions);

  const resultNotice = createElement("p", "result-notice");
  resultNotice.id = "result-notice";
  resultNotice.setAttribute("aria-live", "polite");
  resultCard.append(resultNotice);

  resultView.replaceChildren(resultCard);

  image.addEventListener("error", () => {
    image.hidden = true;
    fallback.hidden = false;
  }, { once: true });
  image.addEventListener("load", () => {
    fallback.hidden = true;
  }, { once: true });
  restartButton.addEventListener("click", () => {
    setView("intro");
    announce("Inicio del test.");
  });
  shareButton.addEventListener("click", shareResult);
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
