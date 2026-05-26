import { Piece, Square, Color, PieceType } from './types';

export class Board {
  private grid: Piece[][] = Array(8).fill(null).map(() => Array(8).fill(null));

  constructor(initialPosition?: 'standard') {
    if (initialPosition === 'standard') {
      this.setupStandardPosition();
    }
  }

  private setupStandardPosition() {
    const layout: PieceType[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];

    // Rooks, Knights, etc.
    for (let i = 0; i < 8; i++) {
      this.setPiece(this.squareToCoords(String.fromCharCode(97 + i) + '1'), { type: layout[i], color: 'black' });
      this.setPiece(this.squareToCoords(String.fromCharCode(97 + i) + '8'), { type: layout[i], color: 'white' });
    }

    // Pawns
    for (let i = 0; i < 8; i++) {
      this.setPiece(this.squareToCoords(String.fromCharCode(97 + i) + '2'), { type: 'pawn', color: 'black' });
      this.setPiece(this.squareToCoords(String.fromCharCode(97 + i) + '7'), { type: 'pawn', color: 'white' });
    }
  }

  public squareToCoords(square: Square): [number, number] {
    const col = square.charCodeAt(0) - 97; // 'a' -> 0
    const row = 8 - parseInt(square[1]); // '1' -> 7, '8' -> 0
    return [row, col];
  }

  public coordsToSquare(row: number, col: number): Square {
    const colChar = String.fromCharCode(97 + col);
    const rowChar = (8 - row).toString();
    return `${colChar}${rowChar}`;
  }

  public getPiece(square: Square): Piece | null {
    const [row, col] = this.squareToCoords(square);
    return this.grid[row][col];
  }

  public setPiece(coords: [number, number], piece: Piece | null) {
    const [row, col] = coords;
    this.grid[row][col] = piece;
  }

  public movePiece(from: Square, to: Square): void {
    const [fromRow, fromCol] = this.squareToCoords(from);
    const [toRow, toCol] = this.squareToCoords(to);
    this.grid[toRow][toCol] = this.grid[fromRow][fromCol];
    this.grid[fromRow][fromCol] = null;
  }

  public getGrid(): Piece[][] {
    return this.grid.map(row => [...row]);
  }

  public isEmpty(square: Square): boolean {
    return this.getPiece(square) === null;
  }
}
