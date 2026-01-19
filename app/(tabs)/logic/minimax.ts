export function minimax(board: (string|null)[], isMax: boolean): number {
  const winner = checkWinner(board);
  if (winner === "O") return 10;
  if (winner === "X") return -10;
  if (board.every(c => c)) return 0;

  const scores: number[] = [];

  board.forEach((cell, i) => {
    if (!cell) {
      board[i] = isMax ? "O" : "X";
      scores.push(minimax(board, !isMax));
      board[i] = null;
    }
  });

  return isMax ? Math.max(...scores) : Math.min(...scores);
}

export function bestMove(board: (string|null)[]) {
  let bestScore = -Infinity;
  let move = -1;

  board.forEach((cell, i) => {
    if (!cell) {
      board[i] = "O";
      const score = minimax(board, false);
      board[i] = null;
      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  });

  return move;
}

function checkWinner(b:(string|null)[]) {
  const wins = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6],
  ];
  for (let [a,b1,c] of wins) {
    if (b[a] && b[a] === b[b1] && b[a] === b[c]) return b[a];
  }
  return null;
}
