import React from 'react';
import { Move } from '../../../engine/types';

interface MoveLogProps {
  history: Move[];
}

export const MoveLog: React.FC<MoveLogProps> = ({ history }) => {
  return (
    <div className="move-log">
      <h3>Move History</h3>
      <div className="history-list">
        {history.map((move, index) => (
          <div key={index} className="move-item">
            {Math.floor(index / 2) + 1}. {index % 2 === 0 ? 'White' : 'Black'}: {move.from} → {move.to}
          </div>
        ))}
      </div>
    </div>
  );
};
