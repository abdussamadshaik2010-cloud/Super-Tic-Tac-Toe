import React from 'react';
import { CellValue, Player } from '../types';
import { X, Circle } from 'lucide-react';

interface SquareProps {
  value: CellValue;
  onClick: () => void;
  disabled: boolean;
  isLastMove: boolean;
  isValidTarget: boolean; // Is this a square the player *could* move to (hinting)
}

export const Square: React.FC<SquareProps> = ({ value, onClick, disabled, isLastMove, isValidTarget }) => {
  
  const baseClasses = "w-full h-full flex items-center justify-center text-2xl transition-all duration-200 border border-slate-700/50";
  
  let stateClasses = "";
  if (!value && !disabled) {
    stateClasses = "hover:bg-slate-700/50 cursor-pointer";
    if (isValidTarget) {
      stateClasses += " bg-slate-800/30 shadow-[inset_0_0_10px_rgba(255,255,255,0.05)]";
    }
  } else if (disabled) {
    stateClasses = "cursor-default";
  }

  if (isLastMove) {
    stateClasses += " bg-yellow-500/10 shadow-[inset_0_0_15px_rgba(234,179,8,0.2)]";
  }

  return (
    <div 
      className={`${baseClasses} ${stateClasses}`}
      onClick={!disabled ? onClick : undefined}
    >
      {value === 'X' && <X className="text-player-x w-3/4 h-3/4 animate-in zoom-in duration-200" strokeWidth={3} />}
      {value === 'O' && <Circle className="text-player-o w-3/4 h-3/4 animate-in zoom-in duration-200" strokeWidth={3} />}
    </div>
  );
};