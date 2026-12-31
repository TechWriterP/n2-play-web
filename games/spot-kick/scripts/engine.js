export const SHOTS = 5;
/** Spots 0 to 2 are high and 3 to 5 are low, each from left to right. */
export const spots = ['high left', 'high center', 'high right', 'low left', 'low center', 'low right'];
export const sides = ['left', 'center', 'right'];

/**
 * Low shots are always on target but are saved when the keeper picks the same side.
 * High shots beat the keeper half the time on the same side, but one in eight goes over.
 * The keeper leans toward the sides of the shooter's last two shots.
 * @param {number} spot @param {number[]} previous Spots this shooter already chose. @param {() => number} random
 * @returns {{ keeper: number, result: 'goal' | 'saved' | 'over' }}
 */
export function shoot(spot, previous, random) {
  if (!Number.isInteger(spot) || spot < 0 || spot >= spots.length) throw new Error('Invalid spot');
  const guesses = [0, 1, 2, ...previous.slice(-2).map(shot => shot % 3)];
  const keeper = guesses[Math.floor(random() * guesses.length)] ?? 0;
  const luck = random();
  const high = spot < 3;
  if (high && luck < 0.125) return { keeper, result: 'over' };
  return { keeper, result: keeper === spot % 3 && (!high || luck < 0.5625) ? 'saved' : 'goal' };
}
