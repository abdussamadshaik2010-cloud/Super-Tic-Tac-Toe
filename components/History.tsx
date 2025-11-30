import React, { useRef, useEffect } from 'react';
import { Move } from '../types';
import { getBoardLabel } from '../utils/gameLogic';
import { History as HistoryIcon, ChevronLeft, ChevronRight, Play, Pause, FastForward } from 'lucide-react';

interface HistoryProps {
  moves: Move[];
  isReplayMode?: boolean;
  currentReplayIndex?: number;
  onReplayStep?: (step: number) => void;
  playerNames: { X: string; O: string };
}

export const History: React.FC<HistoryProps> = ({ 
  moves, 
  isReplayMode = false, 
  currentReplayIndex = 0, 
  onReplayStep,
  playerNames 
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = React.useState(false);

  // Auto-scroll logic
  useEffect(() => {
    if (!isReplayMode) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else {
      // In replay mode, scroll to the active move
      const activeEl = document.getElementById(`move-${currentReplayIndex}`);
      activeEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [moves, currentReplayIndex, isReplayMode]);

  // Auto-play interval
  useEffect(() => {
    let interval: any;
    if (isPlaying && isReplayMode && onReplayStep && currentReplayIndex < moves.length) {
      interval = setInterval(() => {
        onReplayStep(currentReplayIndex + 1);
      }, 1000);
    } else {
      setIsPlaying(false);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentReplayIndex, moves.length, isReplayMode, onReplayStep]);

  return (
    <div className="flex flex-col h-full bg-game-panel rounded-xl overflow-hidden border border-slate-700 shadow-xl">
      <div className="p-4 bg-slate-800 border-b border-slate-700 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <HistoryIcon size={20} className="text-slate-400" />
          <h2 className="font-bold text-slate-200">{isReplayMode ? "Replay Analysis" : "Battle Log"}</h2>
        </div>
        
        {isReplayMode && onReplayStep && (
          <div className="flex items-center justify-between mt-2 bg-slate-900/50 p-2 rounded-lg border border-slate-700">
            <button 
              onClick={() => onReplayStep(0)}
              disabled={currentReplayIndex === 0}
              className="p-2 hover:bg-slate-700 rounded disabled:opacity-30 transition-colors"
            >
              <ChevronLeft size={16} className="mr-[-6px]" /><ChevronLeft size={16} />
            </button>
            <button 
              onClick={() => onReplayStep(Math.max(0, currentReplayIndex - 1))}
              disabled={currentReplayIndex === 0}
              className="p-2 hover:bg-slate-700 rounded disabled:opacity-30 transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className={`p-2 rounded transition-colors ${isPlaying ? 'bg-red-500/20 text-red-400' : 'hover:bg-slate-700 text-slate-200'}`}
            >
              {isPlaying ? <Pause size={20} /> : <Play size={20} />}
            </button>
            <button 
              onClick={() => onReplayStep(Math.min(moves.length, currentReplayIndex + 1))}
              disabled={currentReplayIndex >= moves.length}
              className="p-2 hover:bg-slate-700 rounded disabled:opacity-30 transition-colors"
            >
              <ChevronRight size={20} />
            </button>
            <button 
              onClick={() => onReplayStep(moves.length)}
              disabled={currentReplayIndex >= moves.length}
              className="p-2 hover:bg-slate-700 rounded disabled:opacity-30 transition-colors"
            >
              <FastForward size={20} />
            </button>
          </div>
        )}
      </div>
      
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {moves.length === 0 ? (
          <div className="text-center text-slate-500 mt-10 text-sm italic">
            Waiting for moves...
          </div>
        ) : (
          moves.map((move, idx) => {
            const isFuture = isReplayMode && idx >= currentReplayIndex;
            const isCurrent = isReplayMode && idx === currentReplayIndex - 1;
            
            return (
              <div 
                key={move.moveNumber}
                id={`move-${idx + 1}`}
                className={`p-3 rounded-lg flex items-center gap-3 text-sm transition-all duration-300
                  ${move.player === 'X' ? 'border-l-2 border-player-x' : 'border-l-2 border-player-o'}
                  ${isFuture ? 'opacity-30 grayscale' : 'opacity-100'}
                  ${isCurrent ? 'bg-slate-700 ring-1 ring-white/20 scale-[1.02]' : 'bg-slate-700/30'}
                `}
              >
                <div className={`font-mono font-bold text-lg w-6 ${move.player === 'X' ? 'text-player-x' : 'text-player-o'}`}>
                  {move.player}
                </div>
                <div className="flex flex-col flex-1">
                  <span className="text-slate-300 font-medium">
                    {move.player === 'X' ? playerNames.X : playerNames.O}
                  </span>
                  <span className="text-slate-500 text-xs">
                    {getBoardLabel(move.boardIndex)} • Cell {move.cellIndex + 1}
                  </span>
                </div>
                <div className="text-xs text-slate-600 font-mono">
                  #{move.moveNumber}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};