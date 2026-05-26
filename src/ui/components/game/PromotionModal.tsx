import React from 'react';
import { PieceType } from '../../../engine/types';

interface PromotionModalProps {
  isOpen: boolean;
  onSelect: (pieceType: PieceType) => void;
}

export const PromotionModal: React.FC<PromotionModalProps> = ({ isOpen, onSelect }) => {
  if (!isOpen) return null;

  const options: PieceType[] = ['queen', 'rook', 'bishop', 'knight'];

  return (
    <div className="promotion-modal-overlay">
      <div className="promotion-modal">
        <h3>Promote Pawn</h3>
        <div className="promotion-options">
          {options.map(type => (
            <button key={type} onClick={() => onSelect(type)}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
