import { shoot, SHOTS, sides, spots } from './engine.js';
import { readAloud } from './speak.js';

const teams = ['Gold', 'Violet'];
const buttons = /** @type {HTMLButtonElement[]} */ ([...document.querySelectorAll('#goal button')]);
const over = /** @type {HTMLElement} */ (document.querySelector('#over'));
const score = /** @type {HTMLElement} */ (document.querySelector('#score'));
const status = /** @type {HTMLElement} */ (document.querySelector('#status'));
const pause = /** @type {HTMLButtonElement} */ (document.querySelector('#pause'));

let players = 1;
/** Spots chosen and goals scored by each team. */
let taken = /** @type {number[][]} */ ([[], []]);
let goals = [0, 0];
/** @type {{ spot: number, keeper: number, result: string } | null} */
let last = null;
let paused = false;
let message = '';

const shotsBy = (/** @type {number} */ team) => taken[team] ?? [];
const goalsBy = (/** @type {number} */ team) => goals[team] ?? 0;
const turn = () => players === 2 && shotsBy(0).length > shotsBy(1).length ? 1 : 0;
const finished = () => shotsBy(players - 1).length >= SHOTS;

function render() {
  buttons.forEach((button, spot) => {
    const ball = last?.spot === spot && last.result !== 'over';
    const keeper = last?.keeper === spot % 3;
    button.disabled = paused;
    button.toggleAttribute('data-keeper', keeper);
    button.toggleAttribute('data-ball', ball);
    const mark = button.querySelector('.mark');
    if (mark) mark.textContent = [keeper ? 'Keeper' : '', ball ? '⚽' : ''].filter(Boolean).join(' ');
  });
  over.textContent = last?.result === 'over' ? '⚽ Over the bar' : '';
  score.textContent = players === 1 ? `Goals: ${goalsBy(0)} · Shots: ${shotsBy(0).length} of ${SHOTS}`
    : teams.map((name, team) => `${name}: ${goalsBy(team)} from ${shotsBy(team).length}`).join(' · ');
  status.textContent = paused ? 'Game paused. Resume when you are ready.' : message;
  pause.textContent = paused ? 'Resume' : 'Pause';
  pause.dataset.icon = paused ? 'play' : 'pause';
}

/** @param {number} count */
function start(count) {
  players = count; taken = [[], []]; goals = [0, 0]; last = null; paused = false;
  message = players === 1 ? `You have ${SHOTS} shots. Choose a spot. Take your time.` : `${SHOTS} shots each, taking turns. Gold goes first.`;
  render();
  buttons[4]?.focus();
}

function ending() {
  if (players === 1) return `You scored ${goalsBy(0)} of ${SHOTS}. Start a new game whenever you like.`;
  if (goalsBy(0) === goalsBy(1)) return `It is a draw, ${goalsBy(0)} each! Start a new game whenever you like.`;
  const winner = goalsBy(0) > goalsBy(1) ? 0 : 1;
  return `${teams[winner]} wins ${goalsBy(winner)} to ${goalsBy(1 - winner)}! Start a new game whenever you like.`;
}

/** @param {number} spot */
function choose(spot) {
  if (paused || finished()) return;
  const team = turn();
  const { keeper, result } = shoot(spot, shotsBy(team), () => Math.random());
  shotsBy(team).push(spot);
  if (result === 'goal') goals[team] = goalsBy(team) + 1;
  last = { spot, keeper, result };
  const outcome = result === 'goal' ? 'Goal!' : result === 'saved' ? 'Saved!' : 'Over the bar!';
  const next = finished() ? ending() : players === 2 ? `${teams[turn()]}, your turn.` : 'Choose your next spot.';
  // The shot number keeps two identical results from producing the same announcement.
  message = `Shot ${shotsBy(team).length} of ${SHOTS}: ${outcome} ${players === 2 ? teams[team] : 'You'} went ${spots[spot]}. The keeper went ${sides[keeper]}. ${next}`;
  render();
}

buttons.forEach((button, spot) => button.addEventListener('click', () => choose(spot)));
document.querySelector('#goal')?.addEventListener('keydown', event => {
  if (!(event instanceof KeyboardEvent) || event.ctrlKey || event.metaKey || event.altKey) return;
  // One press is one shot, so a held Enter or Space does not use up extra shots.
  if (event.repeat && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); return; }
  const focused = buttons.findIndex(button => button === document.activeElement);
  const row = Math.floor(focused / 3) * 3;
  const target = event.key === 'ArrowLeft' ? row + (focused + 2) % 3 : event.key === 'ArrowRight' ? row + (focused + 1) % 3
    : event.key === 'ArrowUp' || event.key === 'ArrowDown' ? (focused + 3) % 6 : -1;
  if (target >= 0) { event.preventDefault(); buttons[target]?.focus(); }
});
pause.addEventListener('click', () => { paused = !paused; render(); });
document.querySelector('#one')?.addEventListener('click', () => start(1));
document.querySelector('#two')?.addEventListener('click', () => start(2));
readAloud(/** @type {HTMLButtonElement} */ (document.querySelector('#read')), () => document.querySelector('#how')?.textContent ?? '');
document.querySelector('#exit')?.addEventListener('click', () => window.location.assign('../../index.html'));
start(1);
// Setting focus can scroll a small screen past the top of the game.
window.scrollTo(0, 0);
