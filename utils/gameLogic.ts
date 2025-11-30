import { CellValue, BoardWinner, GameState, Move, Player } from '../types';

const WIN_PATTERNS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
  [0, 4, 8], [2, 4, 6]             // Diagonals
];

export const checkWinner = (cells: CellValue[] | BoardWinner[]): BoardWinner => {
  for (const pattern of WIN_PATTERNS) {
    const [a, b, c] = pattern;
    if (cells[a] && cells[a] === cells[b] && cells[a] === cells[c]) {
      return cells[a] as BoardWinner;
    }
  }
  
  // Check for draw (full board)
  // We treat 'D' as a filled cell in the global board context, but distinct from a player
  if (cells.every(cell => cell !== null)) {
    return 'D';
  }
  
  return null;
};

export const getInitialState = (playerXName = 'Player X', playerOName = 'Player O'): GameState => ({
  boards: Array(9).fill(null).map(() => Array(9).fill(null)),
  globalBoard: Array(9).fill(null),
  currentPlayer: 'X',
  activeBoardIndex: null, 
  gameWinner: null,
  history: [],
  lastMove: null,
  playerNames: { X: playerXName, O: playerOName }
});

export const getBoardLabel = (index: number): string => {
  const row = Math.floor(index / 3);
  const col = index % 3;
  const v = row === 0 ? 'Top' : row === 1 ? 'Center' : 'Bottom';
  const h = col === 0 ? 'Left' : col === 1 ? 'Center' : 'Right';
  if (v === 'Center' && h === 'Center') return 'Center';
  return `${v}-${h}`;
};

// Helper to get all valid moves for AI
export const getValidMoves = (boards: CellValue[][], globalBoard: BoardWinner[], activeBoardIndex: number | null): {boardIndex: number, cellIndex: number}[] => {
  const moves: {boardIndex: number, cellIndex: number}[] = [];

  // Helper to check if a board is playable
  const isBoardPlayable = (bIdx: number) => globalBoard[bIdx] === null;

  // Determine which boards are targets
  let targetBoards: number[] = [];
  
  if (activeBoardIndex !== null && isBoardPlayable(activeBoardIndex)) {
    targetBoards = [activeBoardIndex];
  } else {
    // Free play: any board that isn't won/full
    for (let i = 0; i < 9; i++) {
      if (isBoardPlayable(i)) targetBoards.push(i);
    }
  }

  // Collect empty cells from target boards
  for (const bIdx of targetBoards) {
    for (let cIdx = 0; cIdx < 9; cIdx++) {
      if (boards[bIdx][cIdx] === null) {
        moves.push({ boardIndex: bIdx, cellIndex: cIdx });
      }
    }
  }

  return moves;
};

// Reconstruct state from a list of moves (for Replay)
export const reconstructState = (moves: Move[], playerXName: string, playerOName: string): GameState => {
  let currentState = getInitialState(playerXName, playerOName);

  for (const move of moves) {
    const { boardIndex, cellIndex, player } = move;
    
    // Apply move
    const newBoards = currentState.boards.map(row => [...row]);
    newBoards[boardIndex] = [...newBoards[boardIndex]];
    newBoards[boardIndex][cellIndex] = player;

    const newGlobalBoard = [...currentState.globalBoard];
    const localWinner = checkWinner(newBoards[boardIndex]);
    if (localWinner) {
      newGlobalBoard[boardIndex] = localWinner;
    }

    const gameWinner = checkWinner(newGlobalBoard);

    let nextActive = cellIndex;
    if (newGlobalBoard[nextActive] !== null) {
      nextActive = null as any; // Cast to null type compatible
    }

    currentState = {
      ...currentState,
      boards: newBoards,
      globalBoard: newGlobalBoard,
      currentPlayer: player === 'X' ? 'O' : 'X',
      activeBoardIndex: nextActive,
      gameWinner: gameWinner,
      history: [...currentState.history, move],
      lastMove: { boardIndex, cellIndex }
    };
  }

  return currentState;
};