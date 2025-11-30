import React, { useState, useCallback, useEffect } from 'react';
import { getInitialState, checkWinner, getValidMoves, reconstructState } from './utils/gameLogic';
import { getAIMove } from './utils/ai';
import { GameState, Move, Player, Difficulty, GameMode, SavedGame } from './types';
import { SubBoard } from './components/SubBoard';
import { History } from './components/History';
import { SavedGamesList } from './components/SavedGamesList';
import { RotateCcw, Trophy, AlertCircle, Cpu, User, Play, ChevronLeft, Save } from 'lucide-react';

type ViewMode = 'menu' | 'game' | 'replay';

const App: React.FC = () => {
  // Navigation & Config
  const [view, setView] = useState<ViewMode>('menu');
  const [mounted, setMounted] = useState(false);
  const [gameMode, setGameMode] = useState<GameMode>('PvP');
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [names, setNames] = useState({ X: 'Player 1', O: 'Player 2 (AI)' });
  
  // Game State
  const [gameState, setGameState] = useState<GameState>(getInitialState());
  const [savedGames, setSavedGames] = useState<SavedGame[]>([]);

  // Replay State
  const [replayMoves, setReplayMoves] = useState<Move[]>([]);
  const [replayIndex, setReplayIndex] = useState(0);

  // Load Saved Games on Mount
  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem('super_ttt_saves');
    if (saved) {
      try {
        setSavedGames(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved games", e);
      }
    }
  }, []);

  // Save Games to Storage when updated
  useEffect(() => {
    if (mounted) {
      localStorage.setItem('super_ttt_saves', JSON.stringify(savedGames));
    }
  }, [savedGames, mounted]);

  // AI Turn Effect
  useEffect(() => {
    if (view === 'game' && !gameState.gameWinner && gameMode === 'PvAI' && gameState.currentPlayer === 'O') {
      const timer = setTimeout(() => {
        const move = getAIMove(gameState, difficulty);
        if (move) {
          handleMove(move.boardIndex, move.cellIndex);
        }
      }, 600); // Slight delay for realism
      return () => clearTimeout(timer);
    }
  }, [gameState, view, gameMode, difficulty]);

  // Core Game Logic for Handling Moves
  const handleMove = useCallback((boardIndex: number, cellIndex: number) => {
    setGameState(prev => {
      if (prev.gameWinner) return prev;

      const newBoards = [...prev.boards];
      newBoards[boardIndex] = [...newBoards[boardIndex]];
      newBoards[boardIndex][cellIndex] = prev.currentPlayer;

      const newGlobalBoard = [...prev.globalBoard];
      const localWinner = checkWinner(newBoards[boardIndex]);
      if (localWinner) {
        newGlobalBoard[boardIndex] = localWinner;
      }

      const gameWinner = checkWinner(newGlobalBoard);
      let nextActiveBoardIndex: number | null = cellIndex;
      if (newGlobalBoard[nextActiveBoardIndex] !== null) {
        nextActiveBoardIndex = null;
      }

      const newMove: Move = {
        player: prev.currentPlayer,
        boardIndex,
        cellIndex,
        moveNumber: prev.history.length + 1,
        timestamp: new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
      };

      const newState = {
        ...prev,
        boards: newBoards,
        globalBoard: newGlobalBoard,
        currentPlayer: prev.currentPlayer === 'X' ? 'O' : 'X',
        activeBoardIndex: nextActiveBoardIndex,
        gameWinner: gameWinner,
        history: [...prev.history, newMove],
        lastMove: { boardIndex, cellIndex }
      };

      // Auto-save on Game Over
      if (gameWinner) {
        const record: SavedGame = {
          id: Date.now().toString(),
          date: new Date().toLocaleString(),
          playerX: prev.playerNames.X,
          playerO: prev.playerNames.O,
          winner: gameWinner,
          moves: newState.history,
          mode: gameMode,
          difficulty: gameMode === 'PvAI' ? difficulty : undefined
        };
        setSavedGames(current => [...current, record]);
      }

      return newState;
    });
  }, [gameMode, difficulty]);

  const startGame = () => {
    setGameState(getInitialState(names.X, names.O));
    setView('game');
  };

  const loadReplay = (game: SavedGame) => {
    setNames({ X: game.playerX, O: game.playerO });
    setReplayMoves(game.moves);
    setReplayIndex(0); // Start at beginning
    setGameMode(game.mode);
    setView('replay');
  };

  const handleDeleteGame = (id: string) => {
    setSavedGames(prev => prev.filter(g => g.id !== id));
  };

  const handleReplayStep = (step: number) => {
    if (step < 0 || step > replayMoves.length) return;
    setReplayIndex(step);
  };

  // Determine which state to render (Active Game or Replay)
  const displayState = view === 'replay' 
    ? reconstructState(replayMoves.slice(0, replayIndex), names.X, names.O)
    : gameState;

  if (!mounted) return null;

  // --- MENU VIEW ---
  if (view === 'menu') {
    return (
      <div className="min-h-screen bg-game-dark text-slate-100 flex items-center justify-center p-4">
        <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* LEFT: New Game Configuration */}
          <div className="bg-game-panel p-8 rounded-2xl border border-slate-700 shadow-2xl space-y-8">
            <div>
              <h1 className="text-4xl font-extrabold bg-gradient-to-r from-blue-400 to-pink-400 bg-clip-text text-transparent">
                Super TTT
              </h1>
              <p className="text-slate-400 mt-2">Configure your match</p>
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-bold text-slate-300 uppercase tracking-wider">Game Mode</label>
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => { setGameMode('PvP'); setNames(n => ({ ...n, O: 'Player 2' })); }}
                  className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${gameMode === 'PvP' ? 'bg-blue-500/20 border-blue-500 text-white' : 'bg-slate-800 border-slate-600 text-slate-400 hover:bg-slate-700'}`}
                >
                  <User size={24} />
                  <span className="font-bold">Human vs Human</span>
                </button>
                <button 
                  onClick={() => { setGameMode('PvAI'); setNames(n => ({ ...n, O: 'AI Bot' })); }}
                  className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${gameMode === 'PvAI' ? 'bg-pink-500/20 border-pink-500 text-white' : 'bg-slate-800 border-slate-600 text-slate-400 hover:bg-slate-700'}`}
                >
                  <Cpu size={24} />
                  <span className="font-bold">Human vs AI</span>
                </button>
              </div>
            </div>

            {gameMode === 'PvAI' && (
              <div className="space-y-4 animate-in slide-in-from-top-2">
                <label className="block text-sm font-bold text-slate-300 uppercase tracking-wider">AI Difficulty</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['baby', 'normal', 'cooked'] as Difficulty[]).map(d => (
                    <button
                      key={d}
                      onClick={() => setDifficulty(d)}
                      className={`p-2 rounded-lg border text-sm font-bold capitalize transition-all ${difficulty === d ? 'bg-slate-100 text-slate-900 border-white' : 'bg-slate-800 text-slate-400 border-slate-600'}`}
                    >
                      {d === 'cooked' ? 'Cooked 💀' : d}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-4">
              <label className="block text-sm font-bold text-slate-300 uppercase tracking-wider">Player Names</label>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-player-x font-bold w-4">X</span>
                  <input 
                    value={names.X}
                    onChange={(e) => setNames({...names, X: e.target.value})}
                    className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 focus:border-blue-400 outline-none"
                    placeholder="Player X Name"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-player-o font-bold w-4">O</span>
                  <input 
                    value={names.O}
                    onChange={(e) => setNames({...names, O: e.target.value})}
                    className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 focus:border-pink-400 outline-none"
                    placeholder="Player O Name"
                  />
                </div>
              </div>
            </div>

            <button 
              onClick={startGame}
              className="w-full py-4 bg-gradient-to-r from-blue-500 to-pink-500 rounded-xl font-bold text-lg hover:shadow-lg hover:shadow-blue-500/20 hover:scale-[1.02] transition-all"
            >
              Start Battle
            </button>
          </div>

          {/* RIGHT: History List */}
          <div className="bg-game-panel p-8 rounded-2xl border border-slate-700 shadow-2xl flex flex-col">
            <h2 className="text-xl font-bold text-slate-200 mb-6 flex items-center gap-2">
              <Trophy className="text-yellow-500" /> Match History
            </h2>
            <div className="flex-1 overflow-hidden">
              <SavedGamesList 
                games={savedGames} 
                onSelectGame={loadReplay}
                onDeleteGame={handleDeleteGame}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- GAME / REPLAY VIEW ---
  return (
    <div className="min-h-screen bg-game-dark text-slate-100 flex items-center justify-center p-4 lg:p-8">
      <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 h-[90vh] lg:h-auto">
        
        {/* LEFT COLUMN: Header & Info */}
        <div className="lg:col-span-3 flex flex-col gap-6 order-2 lg:order-1">
          <button 
            onClick={() => setView('menu')}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors font-semibold"
          >
            <ChevronLeft size={20} /> Back to Menu
          </button>

          <div className="bg-game-panel p-6 rounded-xl border border-slate-700 shadow-xl">
            <h1 className="text-2xl font-bold text-white mb-2">
              {view === 'replay' ? 'Replay Mode' : 'Match in Progress'}
            </h1>
            
            <div className="flex flex-col gap-2 mb-6">
              <div className="flex justify-between items-center text-sm">
                 <span className="text-player-x font-bold">{names.X}</span>
                 <span className="text-slate-500 text-xs">vs</span>
                 <span className="text-player-o font-bold">{names.O}</span>
              </div>
              {gameMode === 'PvAI' && (
                <div className="text-xs px-2 py-1 bg-slate-800 rounded self-start border border-slate-600">
                  AI: {difficulty.toUpperCase()}
                </div>
              )}
            </div>
            
            {!displayState.gameWinner && view === 'game' ? (
              <div className="flex items-center gap-4 p-4 bg-slate-800 rounded-lg border border-slate-700">
                <div className="text-sm text-slate-400 uppercase tracking-wider font-semibold">Current Turn</div>
                <div className={`text-2xl font-bold flex items-center gap-2 ${displayState.currentPlayer === 'X' ? 'text-player-x' : 'text-player-o'}`}>
                   {displayState.currentPlayer === 'X' ? names.X : names.O}
                </div>
              </div>
            ) : displayState.gameWinner ? (
              <div className="p-4 bg-slate-800 rounded-lg border border-slate-700 animate-pulse">
                <div className="text-sm text-yellow-500 uppercase tracking-wider font-semibold flex items-center gap-2">
                  <Trophy size={16} /> Game Over
                </div>
                <div className="text-xl font-bold text-white mt-1">
                  {displayState.gameWinner === 'D' ? "It's a Draw!" : `${displayState.gameWinner === 'X' ? names.X : names.O} Wins!`}
                </div>
              </div>
            ) : null}
            
            {view === 'game' && (
              <button 
                onClick={startGame}
                className="mt-6 w-full py-3 px-4 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
              >
                <RotateCcw size={18} />
                Restart Match
              </button>
            )}
          </div>

          <div className="hidden lg:block bg-game-panel p-6 rounded-xl border border-slate-700 shadow-xl flex-1">
            <div className="flex items-center gap-2 mb-4 text-slate-300">
              <AlertCircle size={20} />
              <h3 className="font-bold">Active Rules</h3>
            </div>
            <ul className="space-y-3 text-sm text-slate-400 list-disc pl-4">
              <li>{names.X} plays X, {names.O} plays O.</li>
              <li>Win 3 small boards in a line to win.</li>
              {gameMode === 'PvAI' && difficulty === 'cooked' && (
                 <li className="text-red-400">Warning: The AI is trying to win.</li>
              )}
            </ul>
          </div>
        </div>

        {/* CENTER COLUMN: The Game Board */}
        <div className="lg:col-span-6 flex items-center justify-center order-1 lg:order-2">
          <div className="relative w-full max-w-[600px] aspect-square">
            {/* Global Grid Container */}
            <div className="w-full h-full grid grid-cols-3 gap-2 bg-slate-900 p-2 rounded-xl shadow-2xl border-4 border-slate-700">
              {displayState.boards.map((cells, boardIdx) => (
                <SubBoard
                  key={boardIdx}
                  boardIndex={boardIdx}
                  cells={cells}
                  winner={displayState.globalBoard[boardIdx]}
                  isActive={displayState.activeBoardIndex === boardIdx}
                  canPlayAnywhere={displayState.activeBoardIndex === null}
                  onCellClick={view === 'game' ? handleMove : () => {}}
                  lastMoveCellIndex={displayState.lastMove?.boardIndex === boardIdx ? displayState.lastMove.cellIndex : null}
                />
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: History */}
        <div className="lg:col-span-3 h-[400px] lg:h-auto order-3">
          <History 
            moves={view === 'replay' ? replayMoves : displayState.history}
            isReplayMode={view === 'replay'}
            currentReplayIndex={replayIndex}
            onReplayStep={handleReplayStep}
            playerNames={names}
          />
        </div>

      </div>
    </div>
  );
};

export default App;