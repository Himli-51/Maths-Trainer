# Maths Trainer

A browser-based prototype for practising mental arithmetic.
Play it at https://himli-51.github.io/Maths-Trainer.

## Features
- Five-minute test with a short countdown
- Addition questions using numbers from 1 to 20
- Immediate input checking: an incorrect digit ends that attempt
- On-screen keypad and keyboard number input
- Results showing attempts, accuracy, and average questions per minute

## Run locally
No build step or dependencies are required. Open `index.html` in a modern browser.

Inter is loaded from Google Fonts; the app falls back to a system sans-serif font if it is unavailable.

## How to play
Select **Start test**, then enter each answer using the keypad or number keys. The results appear when time runs out. Reloading the page loses the current test.

## Customising the test
The duration is set in `maxTime` in [script.js](./script.js), in seconds. The intro text currently says five minutes, so update it too if you change the duration.

## Project files
- [index.html](./index.html) — page structure and keypad
- [style.css](./style.css) — layout and styling
- [script.js](./script.js) — questions, input checking, timer, and results

## Status
This is a prototype. Test results are not saved between page loads.

## License
This project is licensed under the MIT License - see the [LICENSE](./LICENSE.md) file for details.