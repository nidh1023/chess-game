import { useState, useEffect, useCallback } from 'react';
import { Game } from '../../engine/game';
import { GameState, Square } from '../../engine/types';

// Singleton instance for the game engine
const gameInstance = new Game();

export function useChessGame() {
  const [state, setState] = useState<GameState>(gameInstance.getCurrentState());
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [validMoves, setValidMoves] = useState<Square[]>([]);

  const refreshState = useCallback(() => {
    setState(gameInstance.getCurrentState());
  }, []);

  useEffect(() => {
    refreshState();
  }, [refreshState]);

  const handleSquareClick = (square: Square) => {
    if (selectedSquare === square) {
      setSelectedSquare(null);
      setValidMoves([]);
      return;
    }

    if (selectedSquare) {
      const success = gameInstance.makeMove(selectedSquare, square);
      if (success) {
        setSelectedSquare(null);
        setValidMoves([]);
        refreshState();
        return;
      }
    }

    const moves = gameInstance.getLegalMoves(square);
    if (moves.length > 0) {
      setSelectedSquare(square);
      setValidMoves(moves.map(m => m.to));
    } else {
      setSelectedSquare(null);
      setValidMoves([]);
    }
  };

  return {
    state,
    selectedSquare,
    validMoves,
    handleSquareClick,
    game: gameInstance
  };
}
