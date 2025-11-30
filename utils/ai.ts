import { GameState, Difficulty, Player, BoardWinner } from '../types';
import { getValidMoves, checkWinner } from './gameLogic';

export const getAIMove = (gameState: GameState, difficulty: Difficulty): { boardIndex: number; cellIndex: number } | null => {
  const { boards, globalBoard, activeBoardIndex, currentPlayer } = gameState;
  const validMoves = getValidMoves(boards, globalBoard, activeBoardIndex);

  if (validMoves.length === 0) return null;

  // --- BABY MODE: Random ---
  if (difficulty === 'baby') {
    const randomIndex = Math.floor(Math.random() * validMoves.length);
    return validMoves[randomIndex];
  }

  const opponent: Player = currentPlayer === 'X' ? 'O' : 'X';

  // --- NORMAL MODE: Win or Block Local ---
  if (difficulty === 'normal') {
    // 1. Try to win a local board
    for (const move of validMoves) {
      const tempBoard = [...boards[move.boardIndex]];
      tempBoard[move.cellIndex] = currentPlayer;
      if (checkWinner(tempBoard) === currentPlayer) {
        return move;
      }
    }

    // 2. Block opponent from winning a local board
    for (const move of validMoves) {
      const tempBoard = [...boards[move.boardIndex]];
      tempBoard[move.cellIndex] = opponent; // Simulate opponent move
      if (checkWinner(tempBoard) === opponent) {
        return move;
      }
    }

    // 3. Random
    const randomIndex = Math.floor(Math.random() * validMoves.length);
    return validMoves[randomIndex];
  }

  // --- COOKED MODE: Heuristic Scoring ---
  if (difficulty === 'cooked') {
    let bestScore = -Infinity;
    let bestMoves: typeof validMoves = [];

    for (const move of validMoves) {
      const score = evaluateMove(gameState, move, currentPlayer, opponent);
      if (score > bestScore) {
        bestScore = score;
        bestMoves = [move];
      } else if (score === bestScore) {
        bestMoves.push(move);
      }
    }
    
    const randomIndex = Math.floor(Math.random() * bestMoves.length);
    return bestMoves[randomIndex];
  }

  return validMoves[0];
};

// Heuristic evaluation for "Cooked" mode
const evaluateMove = (gameState: GameState, move: { boardIndex: number; cellIndex: number }, me: Player, opp: Player): number => {
  let score = 0;
  const { boards, globalBoard } = gameState;
  const { boardIndex, cellIndex } = move;

  // 1. Does this move win the local board?
  const tempBoard = [...boards[boardIndex]];
  tempBoard[cellIndex] = me;
  const localWinner = checkWinner(tempBoard);
  
  if (localWinner === me) {
    score += 100;
    
    // Does winning this local board win the GAME?
    const tempGlobal = [...globalBoard];
    tempGlobal[boardIndex] = me;
    if (checkWinner(tempGlobal) === me) {
      score += 10000; // Immediate Victory
    }
  }

  // 2. Does this move block opponent from winning this local board?
  // We check if the spot was critical for opponent
  const tempBoardBlock = [...boards[boardIndex]];
  tempBoardBlock[cellIndex] = opp;
  if (checkWinner(tempBoardBlock) === opp) {
    score += 80; // Blocking is very important
  }

  // 3. Positional value within the small board
  if (cellIndex === 4) score += 5; // Center
  else if ([0, 2, 6, 8].includes(cellIndex)) score += 3; // Corners

  // 4. CONSEQUENCE: Where do we send the opponent?
  const nextTargetIndex = cellIndex;
  
  // If we send them to a board that is already Won/Full, they get "Free Play". 
  // Free Play is dangerous for us.
  if (globalBoard[nextTargetIndex] !== null || (localWinner && nextTargetIndex === boardIndex)) {
    // They can play anywhere.
    score -= 50; 
  } else {
    // We are sending them to `nextTargetIndex`.
    // Evaluate that target board from THEIR perspective.
    const targetBoardCells = boards[nextTargetIndex];

    // a. Can they win immediately in that board?
    let canOpponentWinTarget = false;
    for (let i = 0; i < 9; i++) {
      if (targetBoardCells[i] === null) {
        const testB = [...targetBoardCells];
        testB[i] = opp;
        if (checkWinner(testB) === opp) {
          canOpponentWinTarget = true;
          break;
        }
      }
    }
    if (canOpponentWinTarget) {
      score -= 60; // Bad move, we gave them a win
    }
  }

  return score;
};