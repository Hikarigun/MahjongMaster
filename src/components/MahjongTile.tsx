import React from 'react';
import {
  TileId,
  tileNumber,
  tileSuit,
  tileToCompactLabel,
  tileNamePt,
} from '../engine/tiles';

export type TileSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface MahjongTileProps {
  tile?: TileId;
  isRed?: boolean;
  faceDown?: boolean;
  size?: TileSize;
  rotated?: boolean;
  selected?: boolean;
  highlighted?: boolean;
  safeBadge?: boolean;
  dangerBadge?: boolean;
  dimmed?: boolean;
  showLabel?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  title?: string;
}

const SIZE_DIMS: Record<TileSize, { w: number; h: number }> = {
  xs: { w: 28, h: 38 },
  sm: { w: 36, h: 48 },
  md: { w: 46, h: 62 },
  lg: { w: 54, h: 74 },
  xl: { w: 62, h: 84 },
};

const MANZU_KANJI = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const WIND_KANJI = ['', '東', '南', '西', '北'];

function PinCircle({
  cx,
  cy,
  r,
  color,
}: {
  cx: number;
  cy: number;
  r: number;
  color: string;
}) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={color} />
      <circle cx={cx} cy={cy} r={r * 0.62} fill="none" stroke="#fdfbf7" strokeWidth={Math.max(1.2, r * 0.18)} />
      <circle cx={cx} cy={cy} r={r * 0.24} fill="#fdfbf7" />
    </g>
  );
}

function BambooStick({
  x,
  y,
  w = 7,
  h = 20,
  color,
  rotate = 0,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  color: string;
  rotate?: number;
}) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  return (
    <g transform={rotate ? `rotate(${rotate} ${cx} ${cy})` : undefined}>
      <rect x={x} y={y} width={w} height={h} rx={w / 2} fill={color} />
      <line
        x1={x + w * 0.15}
        y1={y + h * 0.5}
        x2={x + w * 0.85}
        y2={y + h * 0.5}
        stroke="#fdfbf7"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx={cx} cy={y + h * 0.25} r={w * 0.14} fill="#fdfbf7" opacity="0.7" />
      <circle cx={cx} cy={y + h * 0.75} r={w * 0.14} fill="#fdfbf7" opacity="0.7" />
    </g>
  );
}

function renderFaceArt(tile: TileId, isRed: boolean) {
  const suit = tileSuit(tile);
  const num = tileNumber(tile);

  const inkDark = '#182230';
  const inkRed = '#c81e1e';
  const inkGreen = '#0e7c4b';
  const inkBlue = '#1d4ed8';

  // MANZU (Caracteres)
  if (suit === 'm') {
    return (
      <g>
        <text
          x="32"
          y="36"
          textAnchor="middle"
          fill={isRed ? inkRed : inkDark}
          fontSize="26"
          fontWeight="800"
          fontFamily="'Noto Serif JP', 'Yu Mincho', 'MS Mincho', Georgia, serif"
        >
          {MANZU_KANJI[num]}
        </text>
        <text
          x="32"
          y="69"
          textAnchor="middle"
          fill={inkRed}
          fontSize="27"
          fontWeight="800"
          fontFamily="'Noto Serif JP', 'Yu Mincho', 'MS Mincho', Georgia, serif"
        >
          萬
        </text>
        {isRed && <circle cx="51" cy="18" r="3.2" fill={inkRed} />}
      </g>
    );
  }

  // PINZU (Círculos)
  if (suit === 'p') {
    const c1 = isRed ? inkRed : inkBlue;
    const c2 = isRed ? inkRed : inkGreen;
    const c3 = inkRed;

    if (num === 1) {
      return (
        <g>
          <circle cx="32" cy="45" r="21" fill={inkBlue} />
          <circle cx="32" cy="45" r="16.5" fill="none" stroke="#fdfbf7" strokeWidth="1.8" strokeDasharray="3 2.5" />
          <circle cx="32" cy="45" r="11.5" fill={inkRed} />
          <circle cx="32" cy="45" r="6.5" fill="none" stroke="#fdfbf7" strokeWidth="1.5" />
          <circle cx="32" cy="45" r="2.8" fill="#fdfbf7" />
        </g>
      );
    }
    if (num === 2) {
      return (
        <g>
          <PinCircle cx={32} cy={27} r={11.5} color={c2} />
          <PinCircle cx={32} cy={63} r={11.5} color={c1} />
        </g>
      );
    }
    if (num === 3) {
      return (
        <g>
          <PinCircle cx={19} cy={23} r={9.5} color={c1} />
          <PinCircle cx={32} cy={45} r={9.5} color={c3} />
          <PinCircle cx={45} cy={67} r={9.5} color={c2} />
        </g>
      );
    }
    if (num === 4) {
      return (
        <g>
          <PinCircle cx={20} cy={27} r={9.8} color={c1} />
          <PinCircle cx={44} cy={27} r={9.8} color={c2} />
          <PinCircle cx={20} cy={63} r={9.8} color={c2} />
          <PinCircle cx={44} cy={63} r={9.8} color={c1} />
        </g>
      );
    }
    if (num === 5) {
      return (
        <g>
          <PinCircle cx={19} cy={24} r={8.8} color={c1} />
          <PinCircle cx={45} cy={24} r={8.8} color={c2} />
          <PinCircle cx={32} cy={45} r={8.8} color={c3} />
          <PinCircle cx={19} cy={66} r={8.8} color={c2} />
          <PinCircle cx={45} cy={66} r={8.8} color={c1} />
        </g>
      );
    }
    if (num === 6) {
      return (
        <g>
          <PinCircle cx={20} cy={22} r={8.5} color={c2} />
          <PinCircle cx={44} cy={22} r={8.5} color={c2} />
          <PinCircle cx={20} cy={48} r={8.5} color={c3} />
          <PinCircle cx={44} cy={48} r={8.5} color={c3} />
          <PinCircle cx={20} cy={68} r={8.5} color={c3} />
          <PinCircle cx={44} cy={68} r={8.5} color={c3} />
        </g>
      );
    }
    if (num === 7) {
      return (
        <g>
          <PinCircle cx={17} cy={20} r={7.2} color={c2} />
          <PinCircle cx={32} cy={26} r={7.2} color={c2} />
          <PinCircle cx={47} cy={32} r={7.2} color={c2} />
          <PinCircle cx={20} cy={52} r={7.8} color={c3} />
          <PinCircle cx={44} cy={52} r={7.8} color={c3} />
          <PinCircle cx={20} cy={70} r={7.8} color={c3} />
          <PinCircle cx={44} cy={70} r={7.8} color={c3} />
        </g>
      );
    }
    if (num === 8) {
      return (
        <g>
          {[19, 36.5, 54, 71.5].map((y, idx) => (
            <React.Fragment key={idx}>
              <PinCircle cx={21} cy={y} r={7.4} color={c1} />
              <PinCircle cx={43} cy={y} r={7.4} color={c1} />
            </React.Fragment>
          ))}
        </g>
      );
    }
    // 9p
    return (
      <g>
        {[22, 45, 68].map((y, row) =>
          [16.5, 32, 47.5].map((x, col) => (
            <PinCircle
              key={`${row}-${col}`}
              cx={x}
              cy={y}
              r={7.1}
              color={row === 0 ? c1 : row === 1 ? c3 : c2}
            />
          ))
        )}
      </g>
    );
  }

  // SOUZU (Bambus)
  if (suit === 's') {
    const gCol = isRed ? inkRed : inkGreen;
    const bCol = isRed ? inkRed : inkBlue;
    const rCol = inkRed;

    if (num === 1) {
      // Pássaro tradicional do 1-Sou
      return (
        <g>
          {/* Cauda em leque */}
          <path d="M32 48 L15 72 L24 74 L32 56 L40 74 L49 72 Z" fill={inkGreen} />
          <path d="M32 52 L22 73 L32 76 L42 73 Z" fill={inkRed} />
          {/* Corpo */}
          <ellipse cx="32" cy="43" rx="12" ry="15" fill={inkGreen} />
          {/* Asas */}
          <path d="M20 40 C13 30 16 20 26 27 C24 34 25 40 20 40 Z" fill={inkBlue} />
          <path d="M44 40 C51 30 48 20 38 27 C40 34 39 40 44 40 Z" fill={inkBlue} />
          {/* Peito */}
          <ellipse cx="32" cy="46" rx="6.5" ry="8" fill="#fef3c7" />
          {/* Cabeça e crista */}
          <circle cx="32" cy="24" r="7.5" fill={inkGreen} />
          <path d="M29 17 L32 11 L35 17 Z" fill={inkRed} />
          <circle cx="29.5" cy="23" r="1.4" fill="#fdfbf7" />
          <circle cx="34.5" cy="23" r="1.4" fill="#fdfbf7" />
          <polygon points="32,26 29.5,29.5 34.5,29.5" fill="#d97706" />
        </g>
      );
    }
    if (num === 2) {
      return (
        <g>
          <BambooStick x={28} y={16} w={8} h={25} color={bCol} />
          <BambooStick x={28} y={48} w={8} h={25} color={gCol} />
        </g>
      );
    }
    if (num === 3) {
      return (
        <g>
          <BambooStick x={28.5} y={16} w={7} h={24} color={bCol} />
          <BambooStick x={17} y={47} w={7} h={25} color={gCol} />
          <BambooStick x={40} y={47} w={7} h={25} color={gCol} />
        </g>
      );
    }
    if (num === 4) {
      return (
        <g>
          <BambooStick x={17} y={16} w={7.5} h={25} color={gCol} />
          <BambooStick x={39.5} y={16} w={7.5} h={25} color={bCol} />
          <BambooStick x={17} y={48} w={7.5} h={25} color={bCol} />
          <BambooStick x={39.5} y={48} w={7.5} h={25} color={gCol} />
        </g>
      );
    }
    if (num === 5) {
      return (
        <g>
          <BambooStick x={14} y={16} w={6.8} h={24} color={gCol} />
          <BambooStick x={43} y={16} w={6.8} h={24} color={bCol} />
          <BambooStick x={28.6} y={33} w={6.8} h={24} color={rCol} />
          <BambooStick x={14} y={49} w={6.8} h={24} color={bCol} />
          <BambooStick x={43} y={49} w={6.8} h={24} color={gCol} />
        </g>
      );
    }
    if (num === 6) {
      return (
        <g>
          {[15, 28.5, 42].map((x, idx) => (
            <React.Fragment key={idx}>
              <BambooStick x={x} y={16} w={6.8} h={25} color={gCol} />
              <BambooStick x={x} y={48} w={6.8} h={25} color={bCol} />
            </React.Fragment>
          ))}
        </g>
      );
    }
    if (num === 7) {
      return (
        <g>
          <BambooStick x={28.6} y={12} w={6.8} h={18} color={rCol} />
          {[15, 28.6, 42.2].map((x, idx) => (
            <React.Fragment key={idx}>
              <BambooStick x={x} y={34} w={6.6} h={18} color={gCol} />
              <BambooStick x={x} y={56} w={6.6} h={18} color={bCol} />
            </React.Fragment>
          ))}
        </g>
      );
    }
    if (num === 8) {
      return (
        <g>
          {/* Topo em M */}
          <BambooStick x={13} y={15} w={6.2} h={24} color={gCol} />
          <BambooStick x={22} y={15} w={6.2} h={22} color={gCol} rotate={-25} />
          <BambooStick x={35.8} y={15} w={6.2} h={22} color={gCol} rotate={25} />
          <BambooStick x={44.8} y={15} w={6.2} h={24} color={gCol} />
          {/* Base em W */}
          <BambooStick x={13} y={50} w={6.2} h={24} color={bCol} />
          <BambooStick x={22} y={52} w={6.2} h={22} color={bCol} rotate={25} />
          <BambooStick x={35.8} y={52} w={6.2} h={22} color={bCol} rotate={-25} />
          <BambooStick x={44.8} y={50} w={6.2} h={24} color={bCol} />
        </g>
      );
    }
    // 9s
    return (
      <g>
        {[14, 36, 58].map((y, row) =>
          [15, 28.6, 42.2].map((x, col) => (
            <BambooStick
              key={`${row}-${col}`}
              x={x}
              y={y}
              w={6.6}
              h={18}
              color={col === 1 ? rCol : row === 0 ? gCol : bCol}
            />
          ))
        )}
      </g>
    );
  }

  // HONRAS (Ventos 1..4 e Dragões 5..7)
  if (num <= 4) {
    return (
      <text
        x="32"
        y="60"
        textAnchor="middle"
        fill={inkDark}
        fontSize="40"
        fontWeight="800"
        fontFamily="'Noto Serif JP', 'Yu Mincho', 'MS Mincho', Georgia, serif"
      >
        {WIND_KANJI[num]}
      </text>
    );
  }
  if (num === 5) {
    // Haku (Dragão Branco) — moldura clássica elegante
    return (
      <g>
        <rect
          x="13"
          y="16"
          width="38"
          height="58"
          rx="4"
          fill="none"
          stroke="#2563eb"
          strokeWidth="2.6"
        />
        <rect
          x="17"
          y="20"
          width="30"
          height="50"
          rx="2"
          fill="none"
          stroke="#60a5fa"
          strokeWidth="1.2"
          strokeDasharray="3 2"
        />
      </g>
    );
  }
  if (num === 6) {
    // Hatsu (Dragão Verde)
    return (
      <text
        x="32"
        y="60"
        textAnchor="middle"
        fill={inkGreen}
        fontSize="40"
        fontWeight="800"
        fontFamily="'Noto Serif JP', 'Yu Mincho', 'MS Mincho', Georgia, serif"
      >
        發
      </text>
    );
  }
  // Chun (Dragão Vermelho)
  return (
    <text
      x="32"
      y="60"
      textAnchor="middle"
      fill={inkRed}
      fontSize="42"
      fontWeight="800"
      fontFamily="'Noto Serif JP', 'Yu Mincho', 'MS Mincho', Georgia, serif"
    >
      中
    </text>
  );
}

export const MahjongTile: React.FC<MahjongTileProps> = ({
  tile = 0,
  isRed = false,
  faceDown = false,
  size = 'md',
  rotated = false,
  selected = false,
  highlighted = false,
  safeBadge = false,
  dangerBadge = false,
  dimmed = false,
  showLabel = false,
  onClick,
  disabled = false,
  className = '',
  title,
}) => {
  const { w, h } = SIZE_DIMS[size];
  const interactive = Boolean(onClick) && !disabled;

  const boxW = rotated ? h : w;
  const boxH = rotated ? w : h;

  const ringClass = selected
    ? 'ring-2 ring-amber-400 -translate-y-2 shadow-lg shadow-amber-500/25'
    : highlighted
      ? 'ring-2 ring-emerald-400 shadow-lg shadow-emerald-500/30'
      : safeBadge
        ? 'ring-2 ring-sky-400'
        : dangerBadge
          ? 'ring-2 ring-rose-500'
          : '';

  return (
    <button
      type="button"
      onClick={interactive ? onClick : undefined}
      disabled={!interactive}
      title={title ?? (faceDown ? 'Peça oculta' : tileNamePt(tile))}
      style={{ width: boxW, height: boxH }}
      className={`relative inline-flex items-center justify-center rounded-md select-none transition-all duration-150 ${
        interactive
          ? 'cursor-pointer hover:-translate-y-1.5 active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400'
          : 'cursor-default'
      } ${ringClass} ${dimmed ? 'opacity-65' : ''} ${className}`}
    >
      <svg
        viewBox="0 0 64 88"
        width={w}
        height={h}
        style={rotated ? { transform: 'rotate(90deg)' } : undefined}
        className="drop-shadow-[0_3px_4px_rgba(0,0,0,0.45)] shrink-0"
      >
        {faceDown ? (
          <g>
            {/* Base 3D marfim */}
            <rect x="2" y="4" width="60" height="82" rx="8" fill="#d6d0c4" />
            {/* Costas verde jade */}
            <rect x="2" y="1" width="60" height="79" rx="8" fill="#0f766e" stroke="#0b4f4a" strokeWidth="2" />
            <rect x="8" y="7" width="48" height="67" rx="5" fill="none" stroke="#2dd4bf" strokeWidth="1.2" opacity="0.35" />
          </g>
        ) : (
          <g>
            {/* Camada traseira verde-esmeralda (profundidade 3D real de peça japonesa) */}
            <rect x="2" y="5" width="60" height="82" rx="8" fill="#15803d" />
            <rect x="2" y="3" width="60" height="81" rx="8" fill="#d8d1c2" />
            {/* Face marfim */}
            <rect
              x="2"
              y="1"
              width="60"
              height="78"
              rx="7.5"
              fill={isRed ? '#fff7f7' : '#fdfbf7'}
              stroke={isRed ? '#fca5a5' : '#cfc7b8'}
              strokeWidth="1.5"
            />
            {/* Brilho sutil superior */}
            <path
              d="M10 3 H54"
              stroke="#ffffff"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.9"
            />
            {renderFaceArt(tile, isRed)}
          </g>
        )}
      </svg>

      {/* Mini etiqueta auxiliar opcional (ex: 1m, 5p, E) */}
      {!faceDown && showLabel && !rotated && size !== 'xs' && (
        <span
          className={`pointer-events-none absolute -top-1 -left-1 rounded px-1 py-0 text-[9px] font-bold leading-tight shadow-sm ${
            isRed
              ? 'bg-rose-600 text-white'
              : 'bg-stone-950/90 text-stone-100 border border-stone-700/80'
          }`}
        >
          {tileToCompactLabel(tile)}
        </span>
      )}

      {/* Indicador de destaque do Coach */}
      {highlighted && !faceDown && (
        <span className="pointer-events-none absolute -top-2 right-0.5 rounded-full bg-emerald-500 px-1.5 py-0.5 text-[9px] font-bold text-stone-950 shadow">
          ★
        </span>
      )}
    </button>
  );
};
