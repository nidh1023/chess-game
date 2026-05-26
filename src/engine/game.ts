import { Board } from './board';
import { MoveGenerator } from './move-generator';
import { GameState, Color, Square, Move, GameStateStatus } from './types';

export class Game {
  private board: Board;
  private turn: Color = 'white';
  private moveHistory: Move[] = [];
  private status: GameStateStatus = 'ongoing';
  private castlingRights = {
    white: { king: true, queen: true },
    black: { king: true, queen: true },
  };
  private enPassantTarget: Square | null = null;
  private halfMoveClock: number = 0;

  constructor() {
    this.board = new Board('standard');
  }

  public getCurrentState(): GameState {
    return {
      board: this.board.getGrid(),
      turn: this.turn,
      moveHistory: [...this.moveHistory],
      status: this.status,
      castlingRights: { ...this.castlingRights },
      enPassantTarget: this.enPassantTarget,
      halfMoveClock: this.halfMoveClock,
    };
  }

  public getLegalMoves(square: Square): Move[] {
    const context = {
      castlingRights: this.castlingRights,
      enPassantTarget: this.enPassantTarget,
    };
    const pseudoLegalMoves = MoveGenerator.getPseudoLegalMoves(this.board, square, context);
    return pseudoLegalMoves.filter(move => this.isLegalMove(move));
  }

  private isLegalMove(move: Move): boolean {
    const boardClone = this.cloneBoard(this.board);

    // Special handling for En Passant in simulation
    if (move.isEnPassant) {
      const [targetRow, targetCol] = boardClone.squareToCoords(move.to);
      const captureRow = targetRow + (this.turn === 'white' ? 1 : -1);
      boardClone.setPiece([captureRow, targetCol], null);
    }

    boardClone.movePiece(move.from, move.to);

    if (this.isKingInCheck(boardClone, this.turn)) {
      return false;
    }

    return true;
  }

  public isKingInCheck(board: Board, color: Color): boolean {
    const kingSquare = this.findKingSquare(board, color);
    if (!kingSquare) return false;

    const context = {
      castlingRights: this.castlingRights,
      enPassantTarget: this.enPassantTarget,
    };

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const square = board.coordsToSquare(r, c);
        const piece = board.getPiece(square);
        if (piece && piece.color !== color) {
          const moves = MoveGenerator.getPseudoLegalMoves(board, square, context);
          if (moves.some(m => m.to === kingSquare)) {
            return true;
          }
        }
      }
    }
    return false;
  }

  private findKingSquare(board: Board, color: Color): Square | null {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const square = board.coordsToSquare(r, c);
        const piece = board.getPiece(square);
        if (piece && piece.type === 'king' && piece.color === color) {
          return square;
        }
      }
    }
    return null;
  }

  public makeMove(from: Square, to: Square, promotionPiece?: PieceType): boolean {
    const legalMoves = this.getLegalMoves(from);
    const move = legalMoves.find(m => m.to === to);

    if (!move) return false;

    // Handle En Passant capture
    if (move.isEnPassant) {
      const [targetRow, targetCol] = this.board.squareToCoords(to);
      const captureRow = targetRow + (this.turn === 'white' ? 1 : -1);
      this.board.setPiece([captureRow, targetCol], null);
    }

    // Handle Castling piece move
    if (move.isCastling) {
      const [row, col] = this.board.squareToCoords(to);
      const rookCol = col === 6 ? 7 : 0;
      const newRookCol = col === 6 ? 5 : 3;
      const rookPiece = this.board.getPiece(this.board.coordsToSquare(row, rookCol));
      if (rookPiece) {
        this.board.movePiece(this.board.coordsToSquare(row, rookCol), this.board.coordsToSquare(row, newRookCol));
      }
    }

    this.board.movePiece(from, to);

    // Handle Promotion
    const [toRow, toCol] = this.board.squareToCoords(to);
    if (move.pieceMoved.type === 'pawn' && (toRow === 0 || toRow === 7)) {
      const promotedPiece: Piece = {
        type: promotionPiece || 'queen',
        color: this.turn
      };
      this.board.setPiece([toRow, toCol], promotedPiece);
    }

    this.updateStateAfterMove(move);
    this.moveHistory.push(move);
    this.turn = this.turn === 'white' ? 'black' : 'white';
    this.updateGameState();

    return true;
  }

  private updateStateAfterMove(move: Move) {
    const { from, to, pieceMoved } = move;
    const [fromRow, fromCol] = this.board.squareToCoords(from);
    const [toRow, toCol] = this.board.squareToCoords(to);

    // Update Castling Rights
    if (pieceMoved.type === 'king') {
      this.castlingRights[this.turn] = { king: false, queen: false };
    } else if (pieceMoved.type === 'rook') {
      if (fromCol === 0) this.castlingRights[this.turn].queen = false;
      if (fromCol === 7) this.castlingRights[this.turn].king = false;
    }

    // Update En Passant target
    if (pieceMoved.type === 'pawn' && Math.abs(fromRow - toRow) === 2) {
      const epRow = (fromRow + toRow) / 2;
      this.enPassantTarget = this.board.coordsToSquare(epRow, toCol);
    } else {
      this.enPassantTarget = null;
    }

    // Half-move clock for 50-move rule
    if (pieceMoved.type === 'pawn' || move.pieceCaptured) {
      this.halfMoveClock = 0;
    } else {
      this.halfMoveClock++;
    }
  }

  private updateGameState() {
    const anyLegalMoves = this.hasAnyLegalMoves(this.turn);
    const inCheck = this.isKingInCheck(this.board, this.turn);

    if (!anyLegalMoves) {
      this.status = inCheck ? 'checkmate' : 'stalemate';
    } else {
      this.status = 'ongoing';
    }

    if (this.halfMoveClock >= 100 || this.checkInsufficientMaterial()) {
      this.status = 'draw';
    }
  }

  private checkInsufficientMaterial(): boolean {
    const pieces = this.board.getGrid().flat().filter(p => p !== null);
    const colors = { white: 0, black: 0, material: 0 };

    pieces.forEach(p => {
      if (p) {
        if (p.color === 'white') colors.white++;
        else colors.black++;
        if (p.type !== 'king') colors.material++;
      }
    });

    // King vs King
    if (colors.material === 0) return true;

    // King + Bishop/Knight vs King
    if (colors.material === 1) {
      const totalPieces = colors.white + colors.black;
      if (totalPieces === 3) return true;
    }

    return false;
  }

  private hasAnyLegalMoves(color: Color): boolean {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const square = this.board.coordsToSquare(r, c);
        const piece = this.board.getPiece(square);
        if (piece && piece.color === color) {
          if (this.getLegalMoves(square).length > 0) {
            return true;
          }
        }
      }
    }
    return false;
  }

  private cloneBoard(board: Board): Board {
    const newBoard = new Board();
    const grid = board.getGrid();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        newBoard.setPiece([r, c], grid[r][c]);
      }
    }
    return newBoard;
  }
}
