import React from 'react';
import { Board } from './ui/components/board/Board';
import { GameStatus } from './ui/components/game/GameStatus';
import { MoveLog } from './ui/components/game/MoveLog';
import { useChessGame } from './ui/hooks/useChessGame';
import './ui/styles/chess.css';

const App: React.FC = () => {
  const { state } = useChessGame();
  // Wait, we need a second instance of the hook or state access
  // Since useChessGame creates a new Game() internally, I should've made Game a singleton or passed it as a prop.
  // Let me fix the hook first.
  return (
    <div className="app-container">
      <Board />
      <div className="game-info">
        <GameStatus turn={state.turn} status={state.status} />
        <MoveLog history={state.moveHistory} />
      </div>
    </div>
  );
};

export default App;
