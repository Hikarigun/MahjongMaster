import React from 'react';
import { TileId, parseTileInstances } from '../engine/tiles';
import { MahjongTile, TileSize } from './MahjongTile';

interface TileRowProps {
  notation?: string;
  tiles?: TileId[];
  size?: TileSize;
  showLabel?: boolean;
  className?: string;
}

export const TileRow: React.FC<TileRowProps> = ({
  notation,
  tiles,
  size = 'sm',
  showLabel = false,
  className = '',
}) => {
  if (notation) {
    const instances = parseTileInstances(notation);
    return (
      <div className={`flex flex-wrap items-center gap-0.5 ${className}`}>
        {instances.map((inst) => (
          <MahjongTile
            key={inst.uid}
            tile={inst.tile}
            isRed={inst.isRed}
            size={size}
            showLabel={showLabel}
          />
        ))}
      </div>
    );
  }
  return (
    <div className={`flex flex-wrap items-center gap-0.5 ${className}`}>
      {(tiles ?? []).map((t, idx) => (
        <MahjongTile key={`${t}-${idx}`} tile={t} size={size} showLabel={showLabel} />
      ))}
    </div>
  );
};
