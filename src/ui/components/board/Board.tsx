import React from 'react';
import { Square as SquareComponent } from './Square';
import { useChessGame } from '../../hooks/useChessGame';

export const Board: React.FC = () => {
  const { state, selectedSquare, validMoves, handleSquareClick } = useChessGame();

  const renderBoard = () => {
    const board = state.board;
    if (!board) return null;

    const squares = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const squareName = String.fromCharCode(97 + c) + (8 - r).toString();
        const piece = board[r][c];
        const isSelected = selectedSquare === squareName;
        const isValidMove = validMoves.includes(squareName);

        squares.push(
          <SquareComponent
            key={squareName}
            square={squareName}
            piece={piece}
            isSelected={isSelected}
            isValidMove={isValidMove}
            onClick={handleSquareClick}
          />
        );
      }
    }
    return squares;
  };

  return (
    <div className="chess-board">
      {renderBoard()}
    </div>
  );
};
