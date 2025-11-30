import React from 'react';
import { CellValue, BoardWinner, Player } from '../types';
import { Square } from './Square';
import { X, Circle, Minus } from 'lucide-react';

interface SubBoardProps {
  boardIndex: number;
  cells: CellValue[];
  winner: BoardWinner;
  isActive: boolean; // Is this board legally playable right now?
  canPlayAnywhere: boolean; // If true, and this board isn't full, it's playable
  onCellClick: (boardIndex: number, cellIndex: number) => void;
  lastMoveCellIndex: number | null;
}

export const SubBoard: React.FC<SubBoardProps> = ({
  boardIndex,
  cells,
  winner,
  isActive,
  canPlayAnywhere,
  onCellClick,
  lastMoveCellIndex,
}) => {
  
  // A board is playable if:
  // 1. It has no winner yet.
  // 2. AND (It is the specifically active board OR we are in "free play" mode).
  const isPlayable = !winner && (isActive || canPlayAnywhere);

  return (
    <div className={`relative aspect-square grid grid-cols-3 grid-rows-3 gap-0.5 bg-slate-800 border-2 transition-all duration-300
      ${isActive && !winner ? 'border-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)] z-10 scale-[1.02]' : 'border-slate-600'}
      ${winner ? 'opacity-80' : ''}
    `}>
      {/* Overlay for Won State */}
      {winner && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-900/60 backdrop-blur-[1px] animate-in fade-in">
          {winner === 'X' && <X className="w-24 h-24 text-player-x drop-shadow-lg" strokeWidth={4} />}
          {winner === 'O' && <Circle className="w-20 h-20 text-player-o drop-shadow-lg" strokeWidth={4} />}
          {winner === 'D' && <span className="text-4xl font-bold text-slate-400">DRAW</span>}
        </div>
      )}

      {cells.map((cell, idx) => (
        <Square
          key={idx}
          value={cell}
          disabled={!isPlayable || cell !== null}
          onClick={() => onCellClick(boardIndex, idx)}
          isLastMove={lastMoveCellIndex === idx}
          isValidTarget={isPlayable && cell === null}
        />
      ))}
    </div>
  );
};