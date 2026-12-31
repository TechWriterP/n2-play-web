import { advance, bricks, HEIGHT, movePaddle, newGame, PADDLE, RADIUS, serve, speeds, WIDTH } from './engine.js';
import { readAloud } from './speak.js';

const colors = ['#ff7ab8', '#ffa53b', '#ffe14d', '#5fe3c0'];
const ink = '#1c1038';
const canvas = /** @type {HTMLCanvasElement} */ (document.querySelector('#play'));
const context = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
const score = /** @type {HTMLElement} */ (document.querySelector('#score'));
const status = /** @type {HTMLElement} */ (document.querySelector('#status'));
const launch = /** @type {HTMLButtonElement} */ (document.querySelector('#launch'));
const pause = /** @type {HTMLButtonElement} */ (document.querySelector('#pause'));
const speedButtons = /** @type {HTMLButtonElement[]} */ ([...document.querySelectorAll('[data-speed]')]);
const welcome = 'Launch the ball when you are ready.';

let game = newGame();
let speed = speeds.slow;
let direction = 0;
let paused = false;
let previous = 0;
let message = welcome;

function render() {
  const left = game.standing.filter(Boolean).length;
  score.textContent = left === 1 ? '1 brick left' : `${left} bricks left`;
  const text = paused ? 'Game paused. Resume when you are ready.' : message;
  if (status.textContent !== text) status.textContent = text;
  pause.textContent = paused ? 'Resume' : 'Pause';
  pause.dataset.icon = paused ? 'play' : 'pause';
}

/** @param {number} x @param {number} y @param {number} size */
function face(x, y, size) {
  context.fillStyle = ink; context.strokeStyle = ink; context.lineWidth = size * 0.45; context.lineCap = 'round';
  for (const side of [-1, 1]) { context.beginPath(); context.arc(x + side * size * 1.6, y - size * 0.6, size * 0.6, 0, Math.PI * 2); context.fill(); }
  context.beginPath(); context.arc(x, y, size * 1.1, 0.2 * Math.PI, 0.8 * Math.PI); context.stroke();
}

/** @param {string} color @param {number} x @param {number} y @param {number} width @param {number} height */
function block(color, x, y, width, height) {
  context.fillStyle = color; context.beginPath(); context.roundRect(x, y, width, height, 10); context.fill();
}

function draw() {
  context.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
  context.clearRect(0, 0, WIDTH, HEIGHT);
  bricks.forEach((brick, index) => {
    if (!game.standing[index]) return;
    block(colors[Math.floor(index / 6)] ?? ink, brick.x, brick.y, brick.width, brick.height);
    face(brick.x + brick.width / 2, brick.y + brick.height / 2, 4.5);
  });
  block('#fff', game.paddle - PADDLE.width / 2, PADDLE.y, PADDLE.width, PADDLE.height);
  context.fillStyle = '#ffcf3f'; context.beginPath(); context.arc(game.ball.x, game.ball.y, RADIUS, 0, Math.PI * 2); context.fill();
  face(game.ball.x, game.ball.y, 3);
}

/** @param {number} now */
function frame(now) {
  // A long gap, such as a hidden window, counts as one short step.
  const seconds = Math.min((now - previous) / 1000, 0.1);
  previous = now;
  if (!paused) {
    const result = advance(game, seconds, direction, speed);
    if (result === 'missed') message = 'Oops! The ball is back on your paddle. Launch it when you are ready.';
    if (result === 'cleared') message = 'You cleared every brick. Well done! Choose Restart to play again.';
    render();
  }
  draw();
  window.requestAnimationFrame(frame);
}

function start() {
  if (!paused && serve(game)) { message = 'Here it goes! Keep the ball up.'; render(); }
}

launch.addEventListener('click', start);
// Any empty space launches, because the pointer is often outside the play area.
document.addEventListener('click', event => { if (event.target instanceof HTMLElement && !event.target.closest('button')) start(); });
// The mouse steers from anywhere, so slipping past the edge never loses the paddle. A finger steers only on the play area, so the page can still scroll.
for (const type of /** @type {const} */ (['pointerdown', 'pointermove'])) document.addEventListener(type, event => {
  if (paused || (event.pointerType === 'touch' && event.target !== canvas)) return;
  const area = canvas.getBoundingClientRect();
  movePaddle(game, (event.clientX - area.left) / area.width * WIDTH);
});
document.addEventListener('keydown', event => {
  // A held Enter or Space must not press a button again, including one that just received focus.
  if (event.repeat && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); return; }
  const side = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
  if (!side || event.ctrlKey || event.metaKey || event.altKey) return;
  event.preventDefault();
  // Each tap makes a useful move, so nobody has to hold a key.
  if (!event.repeat && !paused) movePaddle(game, game.paddle + side * 30);
  direction = side;
});
document.addEventListener('keyup', event => {
  if (event.key === (direction < 0 ? 'ArrowLeft' : 'ArrowRight')) direction = 0;
});
window.addEventListener('blur', () => { direction = 0; });
for (const button of speedButtons) button.addEventListener('click', () => {
  speed = speeds[/** @type {keyof typeof speeds} */ (button.dataset.speed)];
  for (const other of speedButtons) other.setAttribute('aria-pressed', String(other === button));
});
pause.addEventListener('click', () => { paused = !paused; render(); });
document.querySelector('#restart')?.addEventListener('click', () => { game = newGame(); paused = false; message = welcome; render(); launch.focus(); });
// The desktop app has its own fullscreen control, and iPhones do not offer this one.
const full = /** @type {HTMLButtonElement} */ (document.querySelector('#full'));
full.hidden = window.location.protocol === 'game:' || !document.fullscreenEnabled;
full.addEventListener('click', () => { void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); });
document.addEventListener('fullscreenchange', () => { full.textContent = document.fullscreenElement ? 'Leave full screen' : 'Full screen'; });
readAloud(/** @type {HTMLButtonElement} */ (document.querySelector('#read')), () => document.querySelector('#how')?.textContent ?? '');
document.querySelector('#exit')?.addEventListener('click', () => window.location.assign('../../index.html'));
render();
launch.focus();
// Setting focus can scroll a small screen past the top of the game.
window.scrollTo(0, 0);
window.requestAnimationFrame(frame);
