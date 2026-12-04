# Maths Trainer

A browser-based prototype for practising mental arithmetic.
Play it at https://himli-51.github.io/Maths-Trainer.

## Features
- Timed test with a short countdown
- Addition, subtraction, multiplication, and division questions
- Customisable test duration and number range
- Division questions select a quotient first, then generate a matching divisor and dividend; both the quotient and divisor are greater than 1
- Immediate input checking: an incorrect digit ends that attempt
- On-screen keypad and keyboard number input
- Results showing attempts, accuracy, and average questions per minute

## Run locally
No build step or dependencies are required. Open `index.html` in a modern browser.

Inter is loaded from Google Fonts; the app falls back to a system sans-serif font if it is unavailable.

## How to play
Choose an operation, test duration, and number range, then select **Start test**. Enter each answer using the keypad or number keys. The results appear when time runs out. Reloading the page loses the current test.

## Customising the test
Set the operation, duration, and number range on the setup screen. The duration can be 1–60 minutes; the number range can include values from 0 to 999. For division, the selected range must allow a dividend and divisor that produce a quotient greater than 1, with the divisor also greater than 1. If it cannot, the app asks you to choose a wider range.

## Project files
- [index.html](./index.html) — page structure, setup controls, and keypad
- [style.css](./style.css) — layout and styling
- [script.js](./script.js) — questions, input checking, timer, and results

## Status
This is a prototype. Test results are not saved between page loads.

## License
This project is licensed under the MIT License - see the [LICENSE](./LICENSE.md) file for details.