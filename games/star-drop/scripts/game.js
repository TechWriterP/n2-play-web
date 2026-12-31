import { chooseColumn, COLUMNS, drop, newBoard, openColumns, winningCells } from './engine.js';
import { readAloud } from './speak.js';

const names = ['', 'Stars', 'Moons'];
const symbols = ['', '★', '●'];
const labels = ['empty', 'star', 'moon'];
const cells = [...document.querySelectorAll('#board td')];
const columns = /** @type {HTMLButtonElement[]} */ ([...document.querySelectorAll('#columns button')]);
const status = /** @type {HTMLElement} */ (document.querySelector('#status'));
const pause = /** @type {HTMLButtonElement} */ (document.querySelector('#pause'));

let board = newBoard();
let players = 1;
let turn = 1;
let last = -1;
let over = false;
let paused = false;
let message = '';

function render() {
  const winning = winningCells(board);
  cells.forEach((cell, index) => {
    const piece = board[index] ?? 0;
    cell.textContent = symbols[piece] ?? '';
    cell.setAttribute('aria-label', `${labels[piece]}${winning.includes(index) ? ', winning' : ''}`);
    cell.setAttribute('data-piece', String(piece));
    cell.toggleAttribute('data-last', index === last);
    cell.toggleAttribute('data-winning', winning.includes(index));
  });
  for (const button of columns) button.disabled = paused;
  status.textContent = paused ? 'Game paused. Resume when you are ready.' : message;
  pause.textContent = paused ? 'Resume' : 'Pause';
  pause.dataset.icon = paused ? 'play' : 'pause';
}

/** @param {number} count */
function start(count) {
  board = newBoard(); players = count; turn = 1; last = -1; over = false; paused = false;
  message = players === 1 ? 'You are Stars. Choose a column. Take your time.' : 'Two players, taking turns. Stars go first.';
  render();
  columns[3]?.focus();
}

/** @param {number} column */
function place(column) {
  const next = drop(board, column, turn);
  last = next.findIndex((piece, cell) => piece !== board[cell]);
  board = next;
  if (winningCells(board).length) {
    over = true;
    message = players === 2 ? `${names[turn]} win with four in a row! Start a new game whenever you like.`
      : turn === 1 ? 'You made four in a row. Well done! Start a new game whenever you like.'
        : `The computer chose column ${column + 1} and made four in a row. Good game! Start a new game whenever you like.`;
  } else if (!openColumns(board).length) {
    over = true;
    message = 'The board is full. It is a draw! Start a new game whenever you like.';
  } else {
    turn = 3 - turn;
    message = players === 2 ? `${names[3 - turn]} chose column ${column + 1}. ${names[turn]}, your turn.` : `The computer chose column ${column + 1}. Your turn.`;
  }
}

/** @param {number} column */
function choose(column) {
  if (paused || over) return;
  if (!openColumns(board).includes(column)) message = `Column ${column + 1} is full. Choose another column.`;
  else {
    place(column);
    if (players === 1 && !over) place(chooseColumn(board, turn, () => Math.random()));
  }
  render();
}

columns.forEach((button, column) => button.addEventListener('click', () => choose(column)));
// Shortcuts work only while a column button has focus, so they never surprise someone elsewhere on the page.
document.querySelector('#columns')?.addEventListener('keydown', event => {
  if (!(event instanceof KeyboardEvent) || event.ctrlKey || event.metaKey || event.altKey) return;
  // One press is one move, so a held Enter, Space, or number key does not drop extra pieces.
  if (event.repeat && !event.key.startsWith('Arrow') && event.key !== 'Tab') { event.preventDefault(); return; }
  const step = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
  const focused = columns.findIndex(button => button === document.activeElement);
  if (step) { event.preventDefault(); columns[(focused + step + COLUMNS) % COLUMNS]?.focus(); }
  else if (/^[1-7]$/.test(event.key)) { columns[Number(event.key) - 1]?.focus(); choose(Number(event.key) - 1); }
});
pause.addEventListener('click', () => { paused = !paused; render(); });
document.querySelector('#one')?.addEventListener('click', () => start(1));
document.querySelector('#two')?.addEventListener('click', () => start(2));
readAloud(/** @type {HTMLButtonElement} */ (document.querySelector('#read')), () => document.querySelector('#how')?.textContent ?? '');
document.querySelector('#exit')?.addEventListener('click', () => window.location.assign('../../index.html'));
start(1);
// Setting focus can scroll a small screen past the top of the game.
window.scrollTo(0, 0);
