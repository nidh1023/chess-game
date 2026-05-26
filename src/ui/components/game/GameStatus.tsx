import React from 'react';
import { GameStateStatus, Color } from '../../../engine/types';

interface GameStatusProps {
  turn: Color;
  status: GameStateStatus;
}

export const GameStatus: React.FC<GameStatusProps> = ({ turn, status }) => {
  let message = `Current Turn: ${turn.charAt(0).toUpperCase() + turn.slice(1)}`;

  if (status === 'checkmate') {
    message = `Checkmate! ${turn === 'white' ? 'Black' : 'White'} wins!`;
  } else if (status === 'stalemate') {
    message = 'Stalemate!';
  } else if (status === 'draw') {
    message = 'Draw!';
  }

  return <div className="game-status">{message}</div>;
};
