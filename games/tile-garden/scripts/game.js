import { isComplete, newGarden, toggle } from './engine.js';
import { readAloud } from './speak.js';

let board = newGarden();
let paused = false;
const garden = document.querySelector('#garden');
const status = document.querySelector('#status');
const pause = document.querySelector('#pause');
if (!(garden instanceof HTMLElement) || !(status instanceof HTMLElement) || !(pause instanceof HTMLButtonElement)) throw new Error('Missing garden controls');
const gardenElement = garden;
const statusElement = status;
const pauseButton = pause;

function render() {
  for (const [index, cell] of [...gardenElement.querySelectorAll('button')].entries()) {
    cell.textContent = board[index] ? '✿' : '○';
    cell.setAttribute('aria-label', `Row ${Math.floor(index / 3) + 1}, column ${index % 3 + 1}: ${board[index] ? 'blooming' : 'resting'}`);
    cell.setAttribute('aria-pressed', String(board[index]));
    cell.disabled = paused || isComplete(board);
  }
  statusElement.textContent = paused ? 'Garden paused. Resume when you are ready.' : isComplete(board) ? 'Your garden is in full bloom. Well done! Start again whenever you like.' : 'Help every tile bloom. Take your time.';
  pauseButton.textContent = paused ? 'Resume' : 'Pause';
  pauseButton.dataset.icon = paused ? 'play' : 'pause';
}

for (let index = 0; index < 9; index++) {
  const button = document.createElement('button');
  button.type = 'button';
  button.addEventListener('click', () => { if (!paused && !isComplete(board)) { board = toggle(board, index); render(); if (isComplete(board)) document.querySelector('h1')?.focus(); } });
  gardenElement.append(button);
}
// A held Enter or Space must not press a button again, including one that just received focus.
document.addEventListener('keydown', event => { if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault(); });
pauseButton.addEventListener('click', () => { paused = !paused; render(); });
document.querySelector('#restart')?.addEventListener('click', () => { board = newGarden(); paused = false; render(); gardenElement.querySelector('button')?.focus(); });
readAloud(/** @type {HTMLButtonElement} */ (document.querySelector('#read')), () => document.querySelector('#how')?.textContent ?? '');
document.querySelector('#exit')?.addEventListener('click', () => window.location.assign('../../index.html'));
render();
gardenElement.querySelector('button')?.focus();
// Setting focus can scroll a small screen past the top of the game.
window.scrollTo(0, 0);
