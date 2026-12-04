let testDurationSeconds = 5 * 60;
const questionAdvanceDelayMs = 200;
const inputLockoutDurationMs = 350;

const startButton = document.getElementById("start");
const introPanel = document.getElementById("intro");
const operationInput = document.getElementById("operation");
const durationInput = document.getElementById("duration");
const minimumNumberInput = document.getElementById("min-number");
const maximumNumberInput = document.getElementById("max-number");
const countdownPanel = document.getElementById("countdown");
const countdownDisplay = document.getElementById("countdown-display");
const testPanel = document.getElementById("test");
const keypad = document.querySelector(".keys");
const keypadButtons = keypad.querySelectorAll("button");
const firstOperandDisplay = document.getElementById("first-operand");
const operatorDisplay = document.getElementById("operator-display");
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
let selectedOperation = "addition";
let minimumNumber = 1;
let maximumNumber = 20;
let divisionQuotients = [];

const operationSymbols = {
    addition: "+",
    subtraction: "−",
    multiplication: "×",
    division: "÷"
};

function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

progress.max = testDurationSeconds;
timerDisplay.textContent = formatTime(testDurationSeconds);

function getSettings() {
    const inputs = [operationInput, durationInput, minimumNumberInput, maximumNumberInput];
    inputs.forEach((input) => input.setCustomValidity(""));

    const invalidInput = inputs.find((input) => !input.checkValidity());
    if (invalidInput) {
        invalidInput.reportValidity();
        return null;
    }

    const durationMinutes = Number(durationInput.value);
    const minimum = Number(minimumNumberInput.value);
    const maximum = Number(maximumNumberInput.value);

    if (minimum > maximum) {
        maximumNumberInput.setCustomValidity("The upper number must be at least the lower number.");
        maximumNumberInput.reportValidity();
        return null;
    }

    const divisionOptions = operationInput.value === "division"
        ? createDivisionQuotients(minimum, maximum)
        : [];
    if (operationInput.value === "division" && divisionOptions.length === 0) {
        maximumNumberInput.setCustomValidity(
            "The selected range cannot make a division with both a quotient and divisor greater than 1. Try a wider range."
        );
        maximumNumberInput.reportValidity();
        return null;
    }

    return {
        operation: operationInput.value,
        durationSeconds: durationMinutes * 60,
        minimum,
        maximum,
        divisionOptions
    };
}

function createDivisionQuotients(minimum, maximum) {
    const options = [];
    const minimumDivisor = Math.max(2, minimum);

    for (let quotient = 2; quotient <= maximum; quotient++) {
        const smallestDivisor = Math.max(minimumDivisor, Math.ceil(minimum / quotient));
        const largestDivisor = Math.min(maximum, Math.floor(maximum / quotient));

        if (smallestDivisor <= largestDivisor) {
            options.push({ quotient, smallestDivisor, largestDivisor });
        }
    }

    return options;
}

function startCountdown() {
    const settings = getSettings();
    if (!settings) return;

    selectedOperation = settings.operation;
    testDurationSeconds = settings.durationSeconds;
    minimumNumber = settings.minimum;
    maximumNumber = settings.maximum;
    progress.max = testDurationSeconds;
    timerDisplay.textContent = formatTime(testDurationSeconds);
    divisionQuotients = settings.divisionOptions;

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
    if (selectedOperation === "division") {
        const option = divisionQuotients[randomInteger(0, divisionQuotients.length - 1)];
        question.answer = option.quotient;
        question.secondOperand = randomInteger(option.smallestDivisor, option.largestDivisor);
        question.firstOperand = question.answer * question.secondOperand;
    } else {
        question.firstOperand = randomInteger(minimumNumber, maximumNumber);
        question.secondOperand = randomInteger(minimumNumber, maximumNumber);

        if (selectedOperation === "subtraction" && question.firstOperand < question.secondOperand) {
            [question.firstOperand, question.secondOperand] = [question.secondOperand, question.firstOperand];
        }

        switch (selectedOperation) {
            case "subtraction":
                question.answer = question.firstOperand - question.secondOperand;
                break;
            case "multiplication":
                question.answer = question.firstOperand * question.secondOperand;
                break;
            default:
                question.answer = question.firstOperand + question.secondOperand;
        }
    }

    question.input = "";

    firstOperandDisplay.textContent = question.firstOperand;
    operatorDisplay.textContent = operationSymbols[selectedOperation];
    secondOperandDisplay.textContent = question.secondOperand;
    answerDisplay.textContent = "";
    answerDisplay.classList.remove("is-wrong", "is-right");
}

function randomInteger(minimum, maximum) {
    return Math.floor(Math.random() * (maximum - minimum + 1)) + minimum;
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
