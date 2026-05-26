export type Color = 'white' | 'black';
export type PieceType = 'pawn' | 'knight' | 'bishop' | 'rook' | 'queen' | 'king';

export interface Piece {
  type: PieceType;
  color: Color;
}

export type Square = string; // e.g., 'a1', 'h8'

export interface Move {
  from: Square;
  to: Square;
  pieceMoved: Piece;
  pieceCaptured?: Piece;
  isCastling?: boolean;
  isEnPassant?: boolean;
  promotionPiece?: PieceType;
}

export type GameStateStatus = 'ongoing' | 'checkmate' | 'stalemate' | 'draw';

export interface GameState {
  board: Piece[][] | null; // Using 2D array for internal logic, mapping to Square for API
  turn: Color;
  moveHistory: Move[];
  castlingRights: {
    white: { king: boolean; queen: boolean };
    black: { king: boolean; queen: boolean };
  };
  enPassantTarget: Square | null;
  halfMoveClock: number;
  status: GameStateStatus;
}

export interface BoardPosition {
  [key: string]: Piece | null;
}
