export const WIDTH = 600;
export const HEIGHT = 360;
export const RADIUS = 13;
export const PADDLE = { width: 130, height: 18, y: 326 };
/** Ball speeds in pixels per second. */
export const speeds = { slow: 130, medium: 200, fast: 290 };
const PADDLE_SPEED = 420;

/** Four rows of six bricks. */
export const bricks = Array.from({ length: 24 }, (_, index) => ({ x: 15 + index % 6 * 96, y: 20 + Math.floor(index / 6) * 36, width: 90, height: 30 }));

/** @typedef {{ paddle: number, served: boolean, ball: { x: number, y: number, dx: number, dy: number }, standing: boolean[] }} Game */

/** The paddle position is its center. The ball rests on the paddle until it is served. @returns {Game} */
export function newGame() {
  return { paddle: WIDTH / 2, served: false, ball: { x: WIDTH / 2, y: PADDLE.y - RADIUS, dx: 0, dy: 0 }, standing: bricks.map(() => true) };
}

/** @param {Game} game @param {number} x */
export function movePaddle(game, x) {
  game.paddle = Math.max(PADDLE.width / 2, Math.min(WIDTH - PADDLE.width / 2, x));
  if (!game.served) { game.ball.x = game.paddle; game.ball.y = PADDLE.y - RADIUS; }
}

/** @param {Game} game */
export function serve(game) {
  if (game.served || !game.standing.includes(true)) return false;
  game.served = true;
  aim(game.ball, 0.35);
  return true;
}

/** Sends the ball up, tilted by where it met the paddle: -1 is the left end and 1 is the right end. @param {Game['ball']} ball @param {number} offset */
function aim(ball, offset) {
  const angle = Math.max(-1, Math.min(1, offset)) * Math.PI / 3;
  ball.dx = Math.sin(angle); ball.dy = -Math.cos(angle);
}

/**
 * Moves the game forward in place. Short steps keep the ball from skipping through bricks.
 * @param {Game} game @param {number} seconds @param {number} direction -1, 0, or 1 while an arrow key is held. @param {number} speed
 * @returns {'missed' | 'cleared' | null}
 */
export function advance(game, seconds, direction, speed) {
  const steps = Math.ceil(seconds * 120);
  for (let step = 0; step < steps; step++) {
    const time = seconds / steps;
    if (direction) movePaddle(game, game.paddle + direction * PADDLE_SPEED * time);
    if (!game.served) continue;
    const ball = game.ball;
    ball.x += ball.dx * speed * time; ball.y += ball.dy * speed * time;
    if (ball.x < RADIUS) ball.dx = Math.abs(ball.dx);
    if (ball.x > WIDTH - RADIUS) ball.dx = -Math.abs(ball.dx);
    if (ball.y < RADIUS) ball.dy = Math.abs(ball.dy);
    if (ball.dy > 0 && ball.y + RADIUS >= PADDLE.y && ball.y < PADDLE.y + PADDLE.height && Math.abs(ball.x - game.paddle) <= PADDLE.width / 2 + RADIUS) aim(ball, (ball.x - game.paddle) / (PADDLE.width / 2));
    hitBrick(game);
    if (!game.standing.includes(true)) { game.served = false; movePaddle(game, game.paddle); return 'cleared'; }
    if (ball.y > HEIGHT + RADIUS) { game.served = false; movePaddle(game, game.paddle); return 'missed'; }
  }
  return null;
}

/** Removes the first brick the ball touches and bounces away from its nearest side. @param {Game} game */
function hitBrick({ ball, standing }) {
  const index = bricks.findIndex((brick, cell) => {
    const x = ball.x - Math.max(brick.x, Math.min(brick.x + brick.width, ball.x));
    const y = ball.y - Math.max(brick.y, Math.min(brick.y + brick.height, ball.y));
    return standing[cell] && x * x + y * y < RADIUS * RADIUS;
  });
  const brick = bricks[index];
  if (!brick) return;
  standing[index] = false;
  const x = ball.x - (brick.x + brick.width / 2); const y = ball.y - (brick.y + brick.height / 2);
  if (brick.width / 2 - Math.abs(x) < brick.height / 2 - Math.abs(y)) ball.dx = Math.sign(x) * Math.abs(ball.dx);
  else ball.dy = (Math.sign(y) || 1) * Math.abs(ball.dy);
}
