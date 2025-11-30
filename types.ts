export type Player = 'X' | 'O';
export type CellValue = Player | null;

// 'D' represents a Draw (full board with no winner)
export type BoardWinner = Player | 'D' | null;

export type Difficulty = 'baby' | 'normal' | 'cooked';
export type GameMode = 'PvP' | 'PvAI';

export interface Move {
  player: Player;
  boardIndex: number;
  cellIndex: number;
  moveNumber: number;
  timestamp: string;
}

export interface GameState {
  // 9 sub-boards, each containing 9 cells
  boards: CellValue[][];
  // The winner status of each of the 9 sub-boards
  globalBoard: BoardWinner[];
  currentPlayer: Player;
  // The index of the sub-board the current player MUST play in. 
  // null implies they can play in any active board.
  activeBoardIndex: number | null;
  gameWinner: BoardWinner;
  history: Move[];
  lastMove: { boardIndex: number; cellIndex: number } | null;
  playerNames: { X: string; O: string };
}

export interface SavedGame {
  id: string;
  date: string;
  playerX: string;
  playerO: string;
  winner: BoardWinner;
  moves: Move[];
  mode: GameMode;
  difficulty?: Difficulty;
}