/** @param {boolean[]} board @param {number} index @returns {boolean[]} */
export function toggle(board, index) {
  if (board.length !== 9 || !Number.isInteger(index) || index < 0 || index > 8) throw new Error('Invalid garden move');
  return board.map((blooming, cell) => {
    const distance = Math.abs(Math.floor(cell / 3) - Math.floor(index / 3)) + Math.abs(cell % 3 - index % 3);
    return distance <= 1 ? !blooming : blooming;
  });
}

/** @returns {boolean[]} */
export function newGarden() {
  return [0, 2, 4, 6].reduce(toggle, Array(9).fill(true));
}

/** @param {boolean[]} board */
export function isComplete(board) { return board.length === 9 && board.every(Boolean); }
