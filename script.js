const startBtn = document.getElementById("start");
const intro = document.getElementById("intro");
const countdownSection = document.getElementById("countdown");
const countdownElement = document.getElementById("countdown-display");
const test = document.getElementById("test");
const keys = document.querySelector(".keys");
const answerElement = document.getElementById("answer");
const progressElement = document.getElementById("progress");
const timerElement = document.getElementById("timer");
const result = document.getElementById("result");
const resultElement = document.getElementById("result-display");

const maxTime = 5 * 60;
let endTime = null;

const question = {
    numA: 0,
    numB: 0,
    operator: "+",
    answer: 0,
    input: ""
};

const stats = {
    total: 0,
    right: 0,
    wrong: 0,
    average: 0,
    accuracy: 1
};

let inputLocked = true;
let testEnded = false;

let timerInterval = null;

function startCountdown() {
    intro.hidden = true;
    countdownSection.hidden = false;
    countdown(3);
}

function countdown(num) {
    if (num == 0) {
        start();
        return;
    }

    countdownElement.innerHTML = num;
    setTimeout(countdown, 1000, num - 1);
}

function start() {
    countdownSection.hidden = true;
    test.hidden = false;

    stats.total = 0;
    stats.right = 0;
    stats.wrong = 0;

    inputLocked = false;
    generateQuestion();
    endTime = Date.now() + maxTime * 1000;
    progressElement.max = maxTime;
    updateTimer();
    timerInterval = setInterval(updateTimer, 1000);
}

function generateQuestion() {
    question.numA = Math.floor(Math.random() * 20) + 1;
    question.numB = Math.floor(Math.random() * 20) + 1;
    question.answer = question.numA + question.numB;
    question.input = "";

    document.getElementById("num1").textContent = question.numA;
    document.getElementById("num2").textContent = question.numB;
    document.getElementById("op").textContent = question.operator;
    answerElement.textContent = question.input;
    answerElement.classList.remove("is-wrong");
    answerElement.classList.remove("is-right");
}

function unlockInput() {
    inputLocked = testEnded;
}

function updateTimer() {
    const remainingTime = Math.max(0, (endTime - Date.now()) / 1000);
    const minutes = Math.floor(Math.ceil(remainingTime) / 60);
    const seconds = Math.ceil(remainingTime) % 60;

    timerElement.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    progressElement.value = remainingTime;

    if (remainingTime === 0) {
        testEnded = true;
        inputLocked = true;
        keys.querySelectorAll("button").forEach((button) => {
            button.disabled = true;
        });
        clearInterval(timerInterval);

        end();
    }
}

function end() {
    test.hidden = true;
    result.hidden = false;

    if (stats.total == 0) {
        resultElement.innerHTML = "No questions answered";
        return;
    }

    stats.accuracy = stats.right / stats.total;
    stats.average = stats.total / (maxTime / 60);

    const fmt = new Intl.NumberFormat("en-GB", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    });

    resultElement.innerHTML = "Answered " + stats.total + " questions <br>";
    resultElement.innerHTML += "Average " + fmt.format(stats.average) + " questions per minute <br>";
    resultElement.innerHTML += fmt.format(100 * stats.accuracy) + "% accuracy ";
    resultElement.innerHTML += "(" + stats.right + " correct, " + stats.wrong + " wrong)";
}

function inputNumber(num) {
    if (inputLocked || testEnded) return;

    question.input += num;
    answerElement.textContent = question.input;

    const expectedAnswer = String(question.answer);
    if (!expectedAnswer.startsWith(question.input)) {
        inputLocked = true;
        answerElement.classList.add("is-wrong");
        stats.total++;
        stats.wrong++;
        setTimeout(() => {
            if (!testEnded) generateQuestion();
        }, 200);
        setTimeout(unlockInput, 350)
        return;
    }

    if (question.input.length === expectedAnswer.length) {
        inputLocked = true;
        answerElement.classList.add("is-right");
        stats.total++;
        stats.right++;
        setTimeout(() => {
            if (!testEnded) generateQuestion();
        }, 200);
        setTimeout(unlockInput, 350)
    }
}

startBtn.addEventListener('click', startCountdown);

keys.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;

    const { num } = btn.dataset;

    if (num !== undefined) inputNumber(num);
});

document.addEventListener("keydown", keyboardInputHandler);

function keyboardInputHandler(e) {
    if (inputLocked) {
        return;
    }

    if (/^\d$/.test(e.key)) {
        e.preventDefault();
        inputNumber(e.key);
    }
}
