const questions = (window.GAME_QUESTIONS || []).slice(0, 10);

const state = {
  rounds: [],
  currentRound: 0,
  correctCount: 0,
  wrongCount: 0,
  timerId: null,
};

const roundTextEl = document.querySelector("#round-text");
const scoreTextEl = document.querySelector("#score-text");
const questionTextEl = document.querySelector("#question-text");
const guideTextEl = document.querySelector("#guide-text");
const silhouetteImageEl = document.querySelector("#silhouette-image");
const silhouetteCoverEl = document.querySelector("#silhouette-cover");
const actionButtonsEl = document.querySelector("#action-buttons");
const feedbackCardEl = document.querySelector("#feedback-card");
const feedbackTitleEl = document.querySelector("#feedback-title");
const feedbackTextEl = document.querySelector("#feedback-text");
const resultCardEl = document.querySelector("#result-card");
const resultScoreEl = document.querySelector("#result-score");
const resultRateEl = document.querySelector("#result-rate");
const resultGradeEl = document.querySelector("#result-grade");
const startButtonEl = document.querySelector("#start-button");
const nextButtonEl = document.querySelector("#next-button");
const restartButtonEl = document.querySelector("#restart-button");
const yesButtonEl = document.querySelector("#yes-button");
const noButtonEl = document.querySelector("#no-button");
const ASSET_VERSION = "20260506-9";

function showCover(text) {
  const label = silhouetteCoverEl.querySelector("p");
  if (label && text) {
    label.textContent = text;
  }

  silhouetteCoverEl.style.display = "flex";
}

function hideCover() {
  silhouetteCoverEl.style.display = "none";
}

function createSilhouetteSvg(answer, round) {
  const shape = answer
    ? '<circle cx="160" cy="118" r="58" fill="#171311" /><path d="M88 262c20-52 60-76 72-76s52 24 72 76" fill="#171311" />'
    : '<ellipse cx="160" cy="118" rx="64" ry="54" fill="#171311" /><path d="M76 258c16-34 45-70 84-70s68 36 84 70" fill="#171311" /><rect x="124" y="74" width="72" height="18" rx="9" fill="#171311" />';

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320">
      <rect width="320" height="320" rx="36" fill="#f6e7d5" />
      <rect x="18" y="18" width="284" height="284" rx="28" fill="#ffe2c4" />
      ${shape}
      <text x="160" y="292" text-anchor="middle" font-size="22" font-weight="700" fill="#8d5c3d">
        ROUND ${round}
      </text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function getCurrentQuestion() {
  return state.rounds[state.currentRound];
}

function shuffleQuestions(list) {
  const lastQuestion = list.find((question) => question.image.includes("fake7_ai"));
  const copied = list.filter((question) => question !== lastQuestion);

  for (let index = copied.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    const temp = copied[index];
    copied[index] = copied[randomIndex];
    copied[randomIndex] = temp;
  }

  if (lastQuestion) {
    copied.push(lastQuestion);
  }

  return copied;
}

function updateStatus() {
  if (!startButtonEl.hidden && state.currentRound === 0) {
    roundTextEl.textContent = `0 / ${state.rounds.length || questions.length}`;
  } else {
    roundTextEl.textContent = `${Math.min(state.currentRound + 1, state.rounds.length || questions.length)} / ${state.rounds.length || questions.length}`;
  }

  scoreTextEl.textContent = String(state.correctCount);
}

function setFeedback(title, text, type) {
  feedbackTitleEl.textContent = title;
  feedbackTextEl.textContent = text;
  feedbackCardEl.classList.remove("is-correct", "is-wrong");

  if (type) {
    feedbackCardEl.classList.add(type);
  }
}

function hideButtons() {
  actionButtonsEl.hidden = true;
  nextButtonEl.hidden = true;
}

function showQuestion() {
  const question = getCurrentQuestion();

  updateStatus();
  hideButtons();
  resultCardEl.hidden = true;
  startButtonEl.hidden = true;
  restartButtonEl.hidden = true;

  questionTextEl.textContent = `${state.currentRound + 1}번 문제 · 난이도 ${question.difficulty}`;
  guideTextEl.textContent = "0.1초 컷입니다. 눈 크게 뜨세요.";
  silhouetteImageEl.src = `${question.image}?v=${ASSET_VERSION}`;
  silhouetteImageEl.alt = `${question.id} 실루엣`;
  silhouetteImageEl.style.visibility = "visible";
  silhouetteImageEl.classList.remove("is-original");
  silhouetteImageEl.classList.remove("is-revealing");
  void silhouetteImageEl.offsetWidth;
  silhouetteImageEl.classList.add("is-revealing");
  hideCover();
  setFeedback(
    "집중",
    question.image.includes("fake7_ai") ? "마지막 함정은 AI 카드입니다." : "지금 봐야 합니다.",
  );

  clearTimeout(state.timerId);
  state.timerId = window.setTimeout(() => {
    silhouetteImageEl.style.visibility = "hidden";
    showCover("0.1초 끝");
    actionButtonsEl.hidden = false;
    guideTextEl.textContent = "끝. 이제 찍으세요.";
    setFeedback("선택", "동훈 각인가?");
  }, 100);
}

function getGrade(rate) {
  if (rate === 100) {
    return "완벽한 동훈 감별사";
  }

  if (rate >= 80) {
    return "상위권 동훈 탐정";
  }

  if (rate >= 60) {
    return "감 좋은 관찰자";
  }

  if (rate >= 40) {
    return "조금 더 훈련이 필요해요";
  }

  return "동훈 레이더를 다시 켜보세요";
}

function showResult() {
  const total = state.rounds.length;
  const rate = total === 0 ? 0 : Math.round((state.correctCount / total) * 100);

  clearTimeout(state.timerId);
  updateStatus();
  hideButtons();
  silhouetteImageEl.style.visibility = "hidden";
  showCover("게임 종료");
  questionTextEl.textContent = "게임 종료";
  guideTextEl.textContent = "10라운드가 끝났습니다.";
  setFeedback("종료", "판결 완료.");

  resultScoreEl.textContent = `정답 ${state.correctCount}개 · 오답 ${state.wrongCount}개`;
  resultRateEl.textContent = `정답률 ${rate}%`;
  resultGradeEl.textContent = getGrade(rate);
  resultCardEl.hidden = false;
  restartButtonEl.hidden = false;
}

function submitAnswer(userAnswer) {
  const question = getCurrentQuestion();
  const isCorrect = userAnswer === question.answer;

  clearTimeout(state.timerId);
  actionButtonsEl.hidden = true;

  if (isCorrect) {
    state.correctCount += 1;
    silhouetteImageEl.style.visibility = "visible";
    silhouetteImageEl.classList.add("is-original");
    hideCover();
    setFeedback(
      "정답",
      question.image.includes("fake7_ai") ? "AI 카드 정체 공개." : "원본 공개. 이건 좀 쳤다.",
      "is-correct",
    );
  } else {
    state.wrongCount += 1;
    setFeedback("오답", question.answer ? "동훈 맞는데요?" : "그건 아니죠.", "is-wrong");
  }

  scoreTextEl.textContent = String(state.correctCount);
  nextButtonEl.hidden = false;
}

function startGame() {
  if (questions.length === 0) {
    setFeedback("문제 없음", "questions.js에 라운드 데이터를 먼저 넣어주세요.");
    return;
  }

  state.rounds = shuffleQuestions(questions);
  state.currentRound = 0;
  state.correctCount = 0;
  state.wrongCount = 0;
  silhouetteImageEl.style.visibility = "visible";
  showQuestion();
}

function goToNextRound() {
  state.currentRound += 1;

  if (state.currentRound >= state.rounds.length) {
    showResult();
    return;
  }

  showQuestion();
}

silhouetteImageEl.addEventListener("error", () => {
  silhouetteImageEl.src = createSilhouetteSvg(
    true,
    Math.max(state.currentRound + 1, 1),
  );
});

startButtonEl.addEventListener("click", startGame);
restartButtonEl.addEventListener("click", startGame);
yesButtonEl.addEventListener("click", () => submitAnswer(true));
noButtonEl.addEventListener("click", () => submitAnswer(false));
nextButtonEl.addEventListener("click", goToNextRound);

showCover("0.1초 후 선택");
silhouetteImageEl.src = createSilhouetteSvg(true, 0);
silhouetteImageEl.style.visibility = "visible";
updateStatus();
