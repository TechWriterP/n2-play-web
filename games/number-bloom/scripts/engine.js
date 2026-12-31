/** @typedef {'up' | 'down' | 'left' | 'right'} Direction */
/** @type {Direction[]} */
export const directions = ['up', 'down', 'left', 'right'];

/** @param {number[]} board @param {Direction} direction @returns {number[]} */
export function slide(board, direction) {
  if (board.length !== 16 || !directions.includes(direction)) throw new Error('Invalid move');
  const next = Array(16).fill(0);
  for (let line = 0; line < 4; line++) {
    // Cell indexes for this line, starting at the edge the tiles move toward.
    const cells = [0, 1, 2, 3].map(step => direction === 'left' || direction === 'right' ? line * 4 + step : step * 4 + line);
    if (direction === 'right' || direction === 'down') cells.reverse();
    const tiles = cells.map(cell => board[cell] ?? 0).filter(Boolean);
    for (const cell of cells) {
      const tile = tiles.shift() ?? 0;
      // A merged tile is placed immediately, so it cannot merge twice in one move.
      next[cell] = tile && tile === tiles[0] ? tile + (tiles.shift() ?? 0) : tile;
    }
  }
  return next;
}

/** @param {number[]} before @param {number[]} after */
export function changed(before, after) { return before.some((tile, cell) => tile !== after[cell]); }

/** @param {number[]} board */
export function canMove(board) { return directions.some(direction => changed(board, slide(board, direction))); }

/** @param {number[]} board @param {() => number} random @returns {number[]} */
export function addTile(board, random) {
  const empty = board.flatMap((tile, cell) => tile ? [] : [cell]);
  if (!empty.length) throw new Error('The board is full');
  const target = empty[Math.floor(random() * empty.length)];
  const value = random() < 0.9 ? 2 : 4;
  return board.map((tile, cell) => cell === target ? value : tile);
}

/** @param {() => number} random */
export function newBoard(random) { return addTile(addTile(Array(16).fill(0), random), random); }
