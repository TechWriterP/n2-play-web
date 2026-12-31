import { addTile, canMove, changed, newBoard, slide } from './engine.js';
import { readAloud } from './speak.js';

/** @typedef {import('./engine.js').Direction} Direction */
/** @type {Record<string, Direction>} */
const keys = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
const welcome = 'Join matching numbers. Take your time.';
const random = () => Math.random();
const cells = [...document.querySelectorAll('#board td')];
const moves = /** @type {HTMLButtonElement[]} */ ([...document.querySelectorAll('[data-direction]')]);
const status = /** @type {HTMLElement} */ (document.querySelector('#status'));
const pause = /** @type {HTMLButtonElement} */ (document.querySelector('#pause'));

let board = newBoard(random);
let paused = false;
let won = false;
let message = welcome;

function render() {
  cells.forEach((cell, index) => {
    cell.textContent = board[index] ? String(board[index]) : '';
    cell.setAttribute('data-value', String(Math.min(board[index] ?? 0, 2048)));
  });
  for (const button of moves) button.disabled = paused;
  status.textContent = paused ? 'Game paused. Resume when you are ready.' : message;
  pause.textContent = paused ? 'Resume' : 'Pause';
  pause.dataset.icon = paused ? 'play' : 'pause';
}

/** @param {Direction} direction */
function move(direction) {
  if (paused) return;
  const moved = slide(board, direction);
  if (changed(board, moved)) {
    board = addTile(moved, random);
    const added = board.findIndex((tile, cell) => tile !== moved[cell]);
    message = `Moved ${direction}. New ${board[added]} in row ${Math.floor(added / 4) + 1}, column ${added % 4 + 1}.`;
    if (!won && board.some(tile => tile >= 2048)) { won = true; message = 'You made 2048. Well done! Keep going, or restart whenever you like.'; }
  } else message = `Nothing can move ${direction}. Try another direction.`;
  if (!canMove(board)) message = `No moves left. Your largest number is ${Math.max(...board)}. Choose Restart to play again.`;
  render();
}

for (const button of moves) button.addEventListener('click', () => move(/** @type {Direction} */ (button.dataset.direction)));
document.addEventListener('keydown', event => {
  // A held Enter or Space must not press a button again, including one that just received focus.
  if (event.repeat && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); return; }
  const direction = keys[event.key];
  if (!direction || event.ctrlKey || event.metaKey || event.altKey) return;
  event.preventDefault();
  // One press is one move, so a key held too long does not play extra turns.
  if (!event.repeat) move(direction);
});
/** @type {{ x: number, y: number } | null} */
let swipe = null;
document.querySelector('#board')?.addEventListener('pointerdown', event => { if (event instanceof PointerEvent && event.isPrimary) swipe = { x: event.clientX, y: event.clientY }; });
document.addEventListener('pointercancel', () => { swipe = null; });
document.addEventListener('pointerup', event => {
  if (!swipe || !event.isPrimary) return;
  const x = event.clientX - swipe.x; const y = event.clientY - swipe.y;
  swipe = null;
  // Ignore small movements, so a tap or a shaky finger does not play a turn.
  if (Math.max(Math.abs(x), Math.abs(y)) < 30) return;
  move(Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : (y < 0 ? 'up' : 'down'));
});
pause.addEventListener('click', () => { paused = !paused; render(); });
document.querySelector('#restart')?.addEventListener('click', () => { board = newBoard(random); paused = false; won = false; message = welcome; render(); moves[0]?.focus(); });
readAloud(/** @type {HTMLButtonElement} */ (document.querySelector('#read')), () => document.querySelector('#how')?.textContent ?? '');
document.querySelector('#exit')?.addEventListener('click', () => window.location.assign('../../index.html'));
render();
moves[0]?.focus();
// Setting focus can scroll a small screen past the top of the game.
window.scrollTo(0, 0);
