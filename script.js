const testDurationSeconds = 5 * 60;
const questionAdvanceDelayMs = 200;
const inputLockoutDurationMs = 350;

const startButton = document.getElementById("start");
const introPanel = document.getElementById("intro");
const countdownPanel = document.getElementById("countdown");
const countdownDisplay = document.getElementById("countdown-display");
const testPanel = document.getElementById("test");
const keypad = document.querySelector(".keys");
const keypadButtons = keypad.querySelectorAll("button");
const firstOperandDisplay = document.getElementById("first-operand");
const secondOperandDisplay = document.getElementById("second-operand");
const answerDisplay = document.getElementById("answer");
const progress = document.getElementById("progress");
const timerDisplay = document.getElementById("timer");
const resultPanel = document.getElementById("result");
const resultDisplay = document.getElementById("result-display");

const numberFormatter = new Intl.NumberFormat("en-GB", {
    maximumFractionDigits: 2
});

const question = {
    firstOperand: 0,
    secondOperand: 0,
    answer: 0,
    input: ""
};

const score = {
    correct: 0,
    incorrect: 0
};

let inputLocked = true;
let testEnded = false;
let endTime;
let timerInterval;

function formatDuration(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const parts = [];

    if (minutes > 0) {
        parts.push(`${minutes} ${minutes === 1 ? "minute" : "minutes"}`);
    }

    if (seconds > 0) {
        parts.push(`${seconds} ${seconds === 1 ? "second" : "seconds"}`);
    }

    return parts.join(" ");
}

function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

document.getElementById("test-duration").textContent = formatDuration(testDurationSeconds);
progress.max = testDurationSeconds;
timerDisplay.textContent = formatTime(testDurationSeconds);

function startCountdown() {
    introPanel.hidden = true;
    countdownPanel.hidden = false;
    showCountdown(3);
}

function showCountdown(seconds) {
    if (seconds === 0) {
        startTest();
        return;
    }

    countdownDisplay.textContent = seconds;
    window.setTimeout(() => showCountdown(seconds - 1), 1000);
}

function startTest() {
    countdownPanel.hidden = true;
    testPanel.hidden = false;

    score.correct = 0;
    score.incorrect = 0;
    inputLocked = false;
    testEnded = false;

    generateQuestion();
    endTime = Date.now() + testDurationSeconds * 1000;
    timerInterval = window.setInterval(updateTimer, 1000);
    updateTimer();
}

function generateQuestion() {
    question.firstOperand = Math.floor(Math.random() * 20) + 1;
    question.secondOperand = Math.floor(Math.random() * 20) + 1;
    question.answer = question.firstOperand + question.secondOperand;
    question.input = "";

    firstOperandDisplay.textContent = question.firstOperand;
    secondOperandDisplay.textContent = question.secondOperand;
    answerDisplay.textContent = "";
    answerDisplay.classList.remove("is-wrong", "is-right");
}

function updateTimer() {
    const remainingSeconds = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));

    timerDisplay.textContent = formatTime(remainingSeconds);
    progress.value = remainingSeconds;

    if (remainingSeconds > 0) return;

    testEnded = true;
    inputLocked = true;
    keypadButtons.forEach((button) => {
        button.disabled = true;
    });
    window.clearInterval(timerInterval);
    showResults();
}

function showResults() {
    testPanel.hidden = true;
    resultPanel.hidden = false;

    const totalAnswered = score.correct + score.incorrect;
    if (totalAnswered === 0) {
        resultDisplay.textContent = "No questions answered";
        return;
    }

    const accuracy = (score.correct / totalAnswered) * 100;
    const averagePerMinute = totalAnswered / (testDurationSeconds / 60);

    resultDisplay.textContent = [
        `Answered ${totalAnswered} questions`,
        `Average ${numberFormatter.format(averagePerMinute)} questions per minute`,
        `${numberFormatter.format(accuracy)}% accuracy (${score.correct} correct, ${score.incorrect} wrong)`
    ].join("\n");
}

function completeQuestion(isCorrect) {
    inputLocked = true;
    answerDisplay.classList.add(isCorrect ? "is-right" : "is-wrong");
    score[isCorrect ? "correct" : "incorrect"]++;

    window.setTimeout(() => {
        if (testEnded) return;

        generateQuestion();
    }, questionAdvanceDelayMs);
    window.setTimeout(() => {
        inputLocked = testEnded;
    }, inputLockoutDurationMs);
}

function inputDigit(digit) {
    if (inputLocked || testEnded) return;

    question.input += digit;
    answerDisplay.textContent = question.input;

    const expectedAnswer = String(question.answer);
    if (!expectedAnswer.startsWith(question.input)) {
        completeQuestion(false);
    } else if (question.input.length === expectedAnswer.length) {
        completeQuestion(true);
    }
}

startButton.addEventListener("click", startCountdown);

keypad.addEventListener("click", (event) => {
    const button = event.target.closest("[data-digit]");
    if (button) inputDigit(button.dataset.digit);
});

document.addEventListener("keydown", (event) => {
    if (inputLocked || !/^\d$/.test(event.key)) return;

    event.preventDefault();
    inputDigit(event.key);
});
