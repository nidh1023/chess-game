import React from 'react';
import { Square as SquareType, Piece as PieceType } from '../../../engine/types';
import { Piece } from './Piece';

interface SquareProps {
  square: SquareType;
  piece: Piece | null;
  isSelected: boolean;
  isValidMove: boolean;
  onClick: (square: SquareType) => void;
}

export const Square: React.FC<SquareProps> = ({ square, piece, isSelected, isValidMove, onClick }) => {
  const [colChar] = square;
  const row = parseInt(square[1]);
  const isDark = (colChar.charCodeAt(0) - 97 + row) % 2 === 0; // Simplified dark square logic

  return (
    <div
      className={`square ${isDark ? 'dark' : 'light'} ${isSelected ? 'selected' : ''} ${isValidMove ? 'valid-move' : ''}`}
      onClick={() => onClick(square)}
    >
      {piece && <Piece piece={piece} />}
    </div>
  );
};
