import React from 'react';
import { SavedGame } from '../types';
import { PlayCircle, User, Cpu, Trash2, Trophy } from 'lucide-react';

interface SavedGamesListProps {
  games: SavedGame[];
  onSelectGame: (game: SavedGame) => void;
  onDeleteGame: (gameId: string) => void;
}

export const SavedGamesList: React.FC<SavedGamesListProps> = ({ games, onSelectGame, onDeleteGame }) => {
  if (games.length === 0) {
    return (
      <div className="text-center p-8 text-slate-500 bg-slate-800/50 rounded-lg border border-slate-700 border-dashed">
        <div className="mb-2">No past games found.</div>
        <div className="text-xs">Play a match to see your history here!</div>
      </div>
    );
  }

  return (
    <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
      {games.slice().reverse().map(game => (
        <div 
          key={game.id} 
          className="group relative bg-slate-800 hover:bg-slate-750 p-4 rounded-lg border border-slate-700 hover:border-slate-500 transition-all cursor-pointer flex flex-col gap-2"
          onClick={() => onSelectGame(game)}
        >
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
              <span>{game.date}</span>
              {game.difficulty && (
                <span className={`px-1.5 py-0.5 rounded ${game.difficulty === 'cooked' ? 'bg-red-900/50 text-red-400' : 'bg-slate-700 text-slate-300'}`}>
                  {game.difficulty.toUpperCase()}
                </span>
              )}
            </div>
            <button 
              onClick={(e) => { e.stopPropagation(); onDeleteGame(game.id); }}
              className="text-slate-600 hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              title="Delete Game"
            >
              <Trash2 size={16} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-center">
                <span className={`font-bold ${game.winner === 'X' ? 'text-player-x' : 'text-slate-400'}`}>{game.playerX}</span>
                <span className="text-[10px] text-slate-600">X</span>
              </div>
              <span className="text-slate-600 font-bold text-xs">VS</span>
              <div className="flex flex-col items-center">
                <span className={`font-bold ${game.winner === 'O' ? 'text-player-o' : 'text-slate-400'}`}>{game.playerO}</span>
                <span className="text-[10px] text-slate-600">O</span>
              </div>
            </div>
            
            {game.winner && game.winner !== 'D' && (
              <div className="flex items-center gap-1.5 px-2 py-1 bg-yellow-500/10 rounded border border-yellow-500/20">
                <Trophy size={14} className="text-yellow-500" />
                <span className="text-xs font-bold text-yellow-500">
                  {game.winner === 'X' ? game.playerX : game.playerO} Won
                </span>
              </div>
            )}
            {game.winner === 'D' && (
              <div className="px-2 py-1 bg-slate-700 rounded text-xs text-slate-300">Draw</div>
            )}
          </div>

          <div className="absolute right-4 bottom-4 opacity-0 group-hover:opacity-100 transition-opacity text-blue-400 flex items-center gap-1 text-sm font-bold">
            <PlayCircle size={16} /> Replay
          </div>
        </div>
      ))}
    </div>
  );
};