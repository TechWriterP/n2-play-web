export const COLUMNS = 7;
export const ROWS = 6;

/** Boards are 42 cells, row by row from the top: 0 is empty, 1 and 2 are the players. @returns {number[]} */
export function newBoard() { return Array(COLUMNS * ROWS).fill(0); }

/** The cell a piece lands in, or -1 when the column is full. @param {number[]} board @param {number} column */
export function landing(board, column) {
  if (board.length !== COLUMNS * ROWS || !Number.isInteger(column) || column < 0 || column >= COLUMNS) throw new Error('Invalid column');
  for (let row = ROWS - 1; row >= 0; row--) if (!board[row * COLUMNS + column]) return row * COLUMNS + column;
  return -1;
}

/** @param {number[]} board @param {number} column @param {number} player @returns {number[]} */
export function drop(board, column, player) {
  const target = landing(board, column);
  if (target < 0) throw new Error('Column is full');
  return board.map((piece, cell) => cell === target ? player : piece);
}

/** Every cell that is part of four in a row, or an empty list. @param {number[]} board @returns {number[]} */
export function winningCells(board) {
  const cells = new Set();
  for (let row = 0; row < ROWS; row++) for (let column = 0; column < COLUMNS; column++) {
    const player = board[row * COLUMNS + column];
    if (!player) continue;
    for (const [down, across] of /** @type {const} */ ([[0, 1], [1, 0], [1, 1], [1, -1]])) {
      const endColumn = column + across * 3;
      if (row + down * 3 >= ROWS || endColumn < 0 || endColumn >= COLUMNS) continue;
      const line = [0, 1, 2, 3].map(step => (row + down * step) * COLUMNS + column + across * step);
      if (line.every(cell => board[cell] === player)) line.forEach(cell => cells.add(cell));
    }
  }
  return [...cells];
}

/** @param {number[]} board */
export function openColumns(board) { return Array.from({ length: COLUMNS }, (_, column) => column).filter(column => landing(board, column) >= 0); }

/**
 * A gentle opponent: it wins or blocks when it can and avoids setting up an immediate loss, but does not plan ahead.
 * @param {number[]} board @param {number} player @param {() => number} random
 */
export function chooseColumn(board, player, random) {
  const open = openColumns(board);
  if (!open.length) throw new Error('The board is full');
  /** @param {number[]} from @param {number} who */
  const wins = (from, who) => openColumns(from).filter(column => winningCells(drop(from, column, who)).length);
  const opponent = 3 - player;
  const urgent = wins(board, player)[0] ?? wins(board, opponent)[0];
  if (urgent !== undefined) return urgent;
  const safe = open.filter(column => !wins(drop(board, column, player), opponent).length);
  const choices = safe.length ? safe : open;
  return choices[Math.floor(random() * choices.length)] ?? 0;
}
