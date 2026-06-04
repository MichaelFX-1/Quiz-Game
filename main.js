// ======================
// QUIZ STATE MANAGEMENT
// ======================

const QUESTIONS = [
  {
    question: "What is the capital of France?",
    answers: [
      { text: "London", correct: false },
      { text: "Berlin", correct: false },
      { text: "Paris", correct: true },
      { text: "Madrid", correct: false }
    ]
  },
  {
    question: "Which planet is known as the Red Planet?",
    answers: [
      { text: "Venus", correct: false },
      { text: "Mars", correct: true },
      { text: "Jupiter", correct: false },
      { text: "Saturn", correct: false }
    ]
  },
  {
    question: "What is the largest ocean?",
    answers: [
      { text: "Atlantic", correct: false },
      { text: "Indian", correct: false },
      { text: "Arctic", correct: false },
      { text: "Pacific", correct: true }
    ]
  }
];

let state = {
  questions: [],
  currentIndex: 0,
  selectedAnswers: [],
  startTime: null,
  duration: 120, // seconds
  timerInterval: null,
  completed: false
};

// ======================
// DOM
// ======================

const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");

const startBtn = document.getElementById("start-btn");
const restartBtn = document.getElementById("restart-btn");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const endBtn = document.getElementById("end-btn");

const questionText = document.getElementById("question-text");
const answersContainer = document.getElementById("answers-container");

const currentQuestionSpan = document.getElementById("current-question");
const totalQuestionsSpan = document.getElementById("total-questions");
const scoreSpan = document.getElementById("score");
const finalScoreSpan = document.getElementById("final-score");
const maxScoreSpan = document.getElementById("max-score");
const resultMessage = document.getElementById("result-message");
const progressBar = document.getElementById("progress");
const timerDisplay = document.getElementById("timer");

// ======================
// UTILS
// ======================

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function saveState() {
  localStorage.setItem("quizState", JSON.stringify(state));
}

function loadState() {
  const saved = localStorage.getItem("quizState");
  if (!saved) return false;

  state = JSON.parse(saved);

  const elapsed = Math.floor((Date.now() - state.startTime) / 1000);
  if (elapsed >= state.duration || state.completed) {
    localStorage.removeItem("quizState");
    return false;
  }
  return true;
}

// ======================
// TIMER
// ======================

function startTimer() {
  state.timerInterval = setInterval(() => {
    const now = Date.now();
    const elapsed = Math.floor((now - state.startTime) / 1000);
    const remaining = state.duration - elapsed;

    timerDisplay.textContent = remaining;

    if (remaining <= 0) {
      clearInterval(state.timerInterval);
      endQuiz();
    }
  }, 1000);
}

// ======================
// QUIZ CONTROL
// ======================

function startQuiz() {
  state.questions = shuffle([...QUESTIONS]);
  state.currentIndex = 0;
  state.selectedAnswers = new Array(state.questions.length).fill(null);
  state.startTime = Date.now();
  state.completed = false;

  totalQuestionsSpan.textContent = state.questions.length;
  maxScoreSpan.textContent = state.questions.length;

  saveState();
  startTimer();
  showScreen("quiz");
  renderQuestion();
}

function renderQuestion() {
  const q = state.questions[state.currentIndex];

  questionText.textContent = q.question;
  currentQuestionSpan.textContent = state.currentIndex + 1;

  const progress = (state.currentIndex / state.questions.length) * 100;
  progressBar.style.width = progress + "%";

  answersContainer.innerHTML = "";

  q.answers.forEach((answer, index) => {
    const btn = document.createElement("button");
    btn.textContent = answer.text;
    btn.classList.add("answer-btn");

    btn.addEventListener("click", () => {
      state.selectedAnswers[state.currentIndex] = index;
      saveState();
      renderQuestion();
    });

    if (state.selectedAnswers[state.currentIndex] === index) {
      btn.classList.add("correct");
    }

    answersContainer.appendChild(btn);
  });
}

function nextQuestion() {
  if (state.currentIndex < state.questions.length - 1) {
    state.currentIndex++;
    renderQuestion();
    saveState();
  }
}

function prevQuestion() {
  if (state.currentIndex > 0) {
    state.currentIndex--;
    renderQuestion();
    saveState();
  }
}

// ======================
// END QUIZ
// ======================

function calculateScore() {
  let score = 0;

  state.selectedAnswers.forEach((selectedIndex, i) => {
    if (selectedIndex !== null &&
        state.questions[i].answers[selectedIndex].correct) {
      score++;
    }
  });

  return score;
}

function endQuiz() {
  clearInterval(state.timerInterval);
  state.completed = true;

  const score = calculateScore();

  finalScoreSpan.textContent = score;
  scoreSpan.textContent = score;

  let percentage = (score / state.questions.length) * 100;

  if (percentage === 100) resultMessage.textContent = "Perfect!";
  else if (percentage >= 60) resultMessage.textContent = "Good job!";
  else resultMessage.textContent = "Keep practicing!";

  localStorage.removeItem("quizState");
  showScreen("result");
}

// ======================
// SCREEN SWITCH
// ======================

function showScreen(screen) {
  startScreen.classList.remove("active");
  quizScreen.classList.remove("active");
  resultScreen.classList.remove("active");

  if (screen === "start") startScreen.classList.add("active");
  if (screen === "quiz") quizScreen.classList.add("active");
  if (screen === "result") resultScreen.classList.add("active");
}

// ======================
// EVENTS
// ======================

startBtn.addEventListener("click", startQuiz);
nextBtn.addEventListener("click", nextQuestion);
prevBtn.addEventListener("click", prevQuestion);
endBtn.addEventListener("click", endQuiz);

restartBtn.addEventListener("click", () => {
  localStorage.clear();
  location.reload();
});

// ======================
// AUTO RESUME
// ======================

window.addEventListener("load", () => {
  if (loadState()) {
    totalQuestionsSpan.textContent = state.questions.length;
    maxScoreSpan.textContent = state.questions.length;
    showScreen("quiz");
    startTimer();
    renderQuestion();
  }
});