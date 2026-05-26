import { Board } from './board';
import { Move, Square, Piece, Color, PieceType } from './types';

interface MoveContext {
  castlingRights: {
    white: { king: boolean; queen: boolean };
    black: { king: boolean; queen: boolean };
  };
  enPassantTarget: Square | null;
}

export class MoveGenerator {
  public static getPseudoLegalMoves(board: Board, square: Square, context: MoveContext): Move[] {
    const piece = board.getPiece(square);
    if (!piece) return [];

    const moves: Move[] = [];
    const [row, col] = board.squareToCoords(square);

    switch (piece.type) {
      case 'pawn':
        this.getPawnMoves(board, square, piece, row, col, moves, context);
        break;
      case 'knight':
        this.getKnightMoves(board, square, piece, row, col, moves);
        break;
      case 'bishop':
        this.getBishopMoves(board, square, piece, row, col, moves);
        break;
      case 'rook':
        this.getRookMoves(board, square, piece, row, col, moves);
        break;
      case 'queen':
        this.getBishopMoves(board, square, piece, row, col, moves);
        this.getRookMoves(board, square, piece, row, col, moves);
        break;
      case 'king':
        this.getKingMoves(board, square, piece, row, col, moves, context);
        break;
    }

    return moves;
  }

  private static getPawnMoves(board: Board, square: Square, piece: Piece, row: number, col: number, moves: Move[], context: MoveContext) {
    const direction = piece.color === 'white' ? -1 : 1;
    const startRow = piece.color === 'white' ? 6 : 1;

    // Forward move
    if (row + direction >= 0 && row + direction < 8 && board.isEmpty(board.coordsToSquare(row + direction, col))) {
      moves.push(this.createMove(board, square, board.coordsToSquare(row + direction, col), piece));

      // Double forward move
      if (row === startRow && (row + 2 * direction >= 0 && row + 2 * direction < 8) &&
          board.isEmpty(board.coordsToSquare(row + 2 * direction, col))) {
        moves.push(this.createMove(board, square, board.coordsToSquare(row + 2 * direction, col), piece));
      }
    }

    // Diagonal captures
    const captureCols = [col - 1, col + 1];
    for (const c of captureCols) {
      if (c >= 0 && c < 8 && row + direction >= 0 && row + direction < 8) {
        const targetSquare = board.coordsToSquare(row + direction, c);
        const targetPiece = board.getPiece(targetSquare);
        if (targetPiece && targetPiece.color !== piece.color) {
          moves.push(this.createMove(board, square, targetSquare, piece));
        }
      }
    }

    // En Passant
    if (context.enPassantTarget) {
      const [epRow, epCol] = board.squareToCoords(context.enPassantTarget);
      if (row + direction === epRow && col === epCol) {
        // Not a normal capture, but a pseudo-legal move
        moves.push({
          ...this.createMove(board, square, context.enPassantTarget, piece),
          isEnPassant: true
        });
      }
    }
  }

  private static getKnightMoves(board: Board, square: Square, piece: Piece, row: number, col: number, moves: Move[]) {
    const knightMoves = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1]
    ];

    for (const [dr, dc] of knightMoves) {
      const nr = row + dr;
      const nc = col + dc;
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const targetSquare = board.coordsToSquare(nr, nc);
        const targetPiece = board.getPiece(targetSquare);
        if (!targetPiece || targetPiece.color !== piece.color) {
          moves.push(this.createMove(board, square, targetSquare, piece));
        }
      }
    }
  }

  private static getBishopMoves(board: Board, square: Square, piece: Piece, row: number, col: number, moves: Move[]) {
    const directions = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    for (const [dr, dc] of directions) {
      let nr = row + dr;
      let nc = col + dc;
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const targetSquare = board.coordsToSquare(nr, nc);
        const targetPiece = board.getPiece(targetSquare);
        if (targetPiece) {
          if (targetPiece.color !== piece.color) {
            moves.push(this.createMove(board, square, targetSquare, piece));
          }
          break;
        }
        moves.push(this.createMove(board, square, targetSquare, piece));
        nr += dr;
        nc += dc;
      }
    }
  }

  private static getRookMoves(board: Board, square: Square, piece: Piece, row: number, col: number, moves: Move[]) {
    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (const [dr, dc] of directions) {
      let nr = row + dr;
      let nc = col + dc;
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const targetSquare = board.coordsToSquare(nr, nc);
        const targetPiece = board.getPiece(targetSquare);
        if (targetPiece) {
          if (targetPiece.color !== piece.color) {
            moves.push(this.createMove(board, square, targetSquare, piece));
          }
          break;
        }
        moves.push(this.createMove(board, square, targetSquare, piece));
        nr += dr;
        nc += dc;
      }
    }
  }

  private static getKingMoves(board: Board, square: Square, piece: Piece, row: number, col: number, moves: Move[], context: MoveContext) {
    const directions = [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1], [0, 1],
      [1, -1], [1, 0], [1, 1]
    ];

    for (const [dr, dc] of directions) {
      const nr = row + dr;
      const nc = col + dc;
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const targetSquare = board.coordsToSquare(nr, nc);
        const targetPiece = board.getPiece(targetSquare);
        if (!targetPiece || targetPiece.color !== piece.color) {
          moves.push(this.createMove(board, square, targetSquare, piece));
        }
      }
    }

    // Castling
    const rights = piece.color === 'white' ? context.castlingRights.white : context.castlingRights.black;
    if (piece.color === 'white' && row === 0 && col === 4) {
      // Kingside
      if (rights.king && board.isEmpty(board.coordsToSquare(0, 5)) && board.isEmpty(board.coordsToSquare(0, 6))) {
        moves.push({ ...this.createMove(board, square, board.coordsToSquare(0, 6), piece), isCastling: true });
      }
      // Queenside
      if (rights.queen && board.isEmpty(board.coordsToSquare(0, 3)) && board.isEmpty(board.coordsToSquare(0, 2)) && board.isEmpty(board.coordsToSquare(0, 1))) {
        moves.push({ ...this.createMove(board, square, board.coordsToSquare(0, 2), piece), isCastling: true });
      }
    } else if (piece.color === 'black' && row === 7 && col === 4) {
      // Kingside
      if (rights.king && board.isEmpty(board.coordsToSquare(7, 5)) && board.isEmpty(board.coordsToSquare(7, 6))) {
        moves.push({ ...this.createMove(board, square, board.coordsToSquare(7, 6), piece), isCastling: true });
      }
      // Queenside
      if (rights.queen && board.isEmpty(board.coordsToSquare(7, 3)) && board.isEmpty(board.coordsToSquare(7, 2)) && board.isEmpty(board.coordsToSquare(7, 1))) {
        moves.push({ ...this.createMove(board, square, board.coordsToSquare(7, 2), piece), isCastling: true });
      }
    }
  }

  private static createMove(board: Board, from: Square, to: Square, pieceMoved: Piece): Move {
    return {
      from,
      to,
      pieceMoved,
      pieceCaptured: board.getPiece(to)
    };
  }
}
