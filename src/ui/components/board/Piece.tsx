import React from 'react';
import { Piece } from '../../../engine/types';

const PIECE_SYMBOLS: Record<string, string> = {
  'white-king': '♔',
  'white-queen': '♕',
  'white-rook': '♖',
  'white-bishop': '♗',
  'white-knight': '♘',
  'white-pawn': '♙',
  'black-king': '♚',
  'black-queen': '♛',
  'black-rook': '♜',
  'black-bishop': '♝',
  'black-knight': '♞',
  'black-pawn': '♟',
};

interface PieceProps {
  piece: Piece;
}

export const Piece: React.FC<PieceProps> = ({ piece }) => {
  const symbol = PIECE_SYMBOLS[`${piece.color}-${piece.type}`];
  return <div className={`piece ${piece.color}`}>{symbol}</div>;
};
