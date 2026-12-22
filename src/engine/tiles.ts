// Representação canônica das 34 peças do Riichi Mahjong (0..33)
// 0..8:  1m..9m (Manzu / Caracteres)
// 9..17: 1p..9p (Pinzu / Círculos)
// 18..26: 1s..9s (Souzu / Bambus)
// 27..30: 1z..4z (Ventos: Leste 東, Sul 南, Oeste 西, Norte 北)
// 31..33: 5z..7z (Dragões: Branco 白, Verde 發, Vermelho 中)

export type TileId = number; // 0..33
export type Suit = 'm' | 'p' | 's' | 'z';

export interface TileInstance {
  uid: number;
  tile: TileId;
  isRed?: boolean; // Aka-dora (5m, 5p, 5s vermelhos)
}

export const TOTAL_TILE_TYPES = 34;

export const YAOCHUU_TILES: readonly TileId[] = [
  0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33,
];

export const TERMINAL_TILES: readonly TileId[] = [0, 8, 9, 17, 18, 26];
export const HONOR_TILES: readonly TileId[] = [27, 28, 29, 30, 31, 32, 33];
export const WIND_TILES: readonly TileId[] = [27, 28, 29, 30];
export const DRAGON_TILES: readonly TileId[] = [31, 32, 33];
export const GREEN_TILES: readonly TileId[] = [19, 20, 21, 23, 25, 32]; // 2s, 3s, 4s, 6s, 8s, Hatsu

export const EAST_WIND: TileId = 27;
export const SOUTH_WIND: TileId = 28;
export const WEST_WIND: TileId = 29;
export const NORTH_WIND: TileId = 30;
export const HAKU_DRAGON: TileId = 31;
export const HATSU_DRAGON: TileId = 32;
export const CHUN_DRAGON: TileId = 33;

export function tileSuit(tile: TileId): Suit {
  if (tile < 9) return 'm';
  if (tile < 18) return 'p';
  if (tile < 27) return 's';
  return 'z';
}

export function tileNumber(tile: TileId): number {
  if (tile < 9) return tile + 1;
  if (tile < 18) return tile - 9 + 1;
  if (tile < 27) return tile - 18 + 1;
  return tile - 27 + 1; // 1..7 for honors
}

export function makeTile(suit: Suit, num: number): TileId {
  if (suit === 'm') return num - 1;
  if (suit === 'p') return 9 + num - 1;
  if (suit === 's') return 18 + num - 1;
  return 27 + num - 1;
}

export function isHonor(tile: TileId): boolean {
  return tile >= 27;
}

export function isWind(tile: TileId): boolean {
  return tile >= 27 && tile <= 30;
}

export function isDragon(tile: TileId): boolean {
  return tile >= 31 && tile <= 33;
}

export function isTerminal(tile: TileId): boolean {
  if (tile >= 27) return false;
  const n = tileNumber(tile);
  return n === 1 || n === 9;
}

export function isTerminalOrHonor(tile: TileId): boolean {
  return isHonor(tile) || isTerminal(tile);
}

export function isSimple(tile: TileId): boolean {
  return !isTerminalOrHonor(tile);
}

export function isGreenTile(tile: TileId): boolean {
  return GREEN_TILES.includes(tile);
}

export function isRedFiveCandidate(tile: TileId): boolean {
  return tile === 4 || tile === 13 || tile === 22; // 5m, 5p, 5s
}

export function tileToCode(tile: TileId, isRed = false): string {
  const s = tileSuit(tile);
  const n = tileNumber(tile);
  if (isRed && n === 5 && s !== 'z') return `0${s}`;
  return `${n}${s}`;
}

export function tileToShortLabel(tile: TileId): string {
  if (tile < 27) return tileToCode(tile);
  const map: Record<number, string> = {
    27: 'L (東)',
    28: 'S (南)',
    29: 'O (西)',
    30: 'N (北)',
    31: 'Br (白)',
    32: 'Vd (發)',
    33: 'Vm (中)',
  };
  return map[tile] ?? '?';
}

export function tileToCompactLabel(tile: TileId): string {
  if (tile < 27) return tileToCode(tile);
  const map: Record<number, string> = {
    27: 'E',
    28: 'S',
    29: 'W',
    30: 'N',
    31: 'Wh',
    32: 'Gr',
    33: 'Rd',
  };
  return map[tile] ?? '?';
}

export function tileNamePt(tile: TileId): string {
  const s = tileSuit(tile);
  const n = tileNumber(tile);
  if (s === 'm') return `${n} de Manzu (${n}m)`;
  if (s === 'p') return `${n} de Pinzu (${n}p)`;
  if (s === 's') return `${n} de Souzu (${n}s)`;
  const honors: Record<number, string> = {
    1: 'Vento Leste (Ton / 東)',
    2: 'Vento Sul (Nan / 南)',
    3: 'Vento Oeste (Sha / 西)',
    4: 'Vento Norte (Pei / 北)',
    5: 'Dragão Branco (Haku / 白)',
    6: 'Dragão Verde (Hatsu / 發)',
    7: 'Dragão Vermelho (Chun / 中)',
  };
  return honors[n] ?? 'Desconhecida';
}

export function getDoraFromIndicator(indicator: TileId): TileId {
  if (indicator < 9) return indicator === 8 ? 0 : indicator + 1;
  if (indicator < 18) return indicator === 17 ? 9 : indicator + 1;
  if (indicator < 27) return indicator === 26 ? 18 : indicator + 1;
  if (indicator <= 30) return indicator === 30 ? 27 : indicator + 1;
  return indicator === 33 ? 31 : indicator + 1;
}

export function getIndicatorFromDora(dora: TileId): TileId {
  if (dora < 9) return dora === 0 ? 8 : dora - 1;
  if (dora < 18) return dora === 9 ? 17 : dora - 1;
  if (dora < 27) return dora === 18 ? 26 : dora - 1;
  if (dora <= 30) return dora === 27 ? 30 : dora - 1;
  return dora === 31 ? 33 : dora - 1;
}

/**
 * Faz o parse de strings no formato padrão MPSZ, ex: "123m456p789s11z" ou "0m" (5m vermelho)
 */
export function parseTiles(notation: string): TileId[] {
  const result: TileId[] = [];
  let buffer: number[] = [];
  for (const ch of notation.replace(/\s+/g, '')) {
    if (ch >= '0' && ch <= '9') {
      const digit = ch === '0' ? 5 : Number(ch);
      buffer.push(digit);
    } else if (ch === 'm' || ch === 'p' || ch === 's' || ch === 'z') {
      for (const n of buffer) {
        const id = makeTile(ch, n);
        if (id >= 0 && id < 34) result.push(id);
      }
      buffer = [];
    }
  }
  return result;
}

export function parseTileInstances(notation: string, startUid = 1): TileInstance[] {
  const result: TileInstance[] = [];
  let buffer: { num: number; isRed: boolean }[] = [];
  let uid = startUid;
  for (const ch of notation.replace(/\s+/g, '')) {
    if (ch >= '0' && ch <= '9') {
      buffer.push({ num: ch === '0' ? 5 : Number(ch), isRed: ch === '0' });
    } else if (ch === 'm' || ch === 'p' || ch === 's' || ch === 'z') {
      for (const item of buffer) {
        const id = makeTile(ch, item.num);
        if (id >= 0 && id < 34) {
          result.push({ uid: uid++, tile: id, isRed: item.isRed && ch !== 'z' });
        }
      }
      buffer = [];
    }
  }
  return result;
}

export function formatTilesNotation(tiles: TileId[]): string {
  const sorted = [...tiles].sort((a, b) => a - b);
  const bySuit: Record<Suit, number[]> = { m: [], p: [], s: [], z: [] };
  for (const t of sorted) {
    bySuit[tileSuit(t)].push(tileNumber(t));
  }
  return (['m', 'p', 's', 'z'] as Suit[])
    .filter((s) => bySuit[s].length > 0)
    .map((s) => `${bySuit[s].join('')}${s}`)
    .join('');
}

export function countsFromTiles(tiles: readonly TileId[]): number[] {
  const counts = new Array<number>(TOTAL_TILE_TYPES).fill(0);
  for (const t of tiles) {
    if (t >= 0 && t < TOTAL_TILE_TYPES) counts[t]++;
  }
  return counts;
}

export function countsFromInstances(instances: readonly TileInstance[]): number[] {
  const counts = new Array<number>(TOTAL_TILE_TYPES).fill(0);
  for (const inst of instances) {
    if (inst.tile >= 0 && inst.tile < TOTAL_TILE_TYPES) counts[inst.tile]++;
  }
  return counts;
}

export function tilesFromCounts(counts: readonly number[]): TileId[] {
  const result: TileId[] = [];
  for (let t = 0; t < TOTAL_TILE_TYPES; t++) {
    for (let k = 0; k < counts[t]; k++) result.push(t);
  }
  return result;
}

export function sortTileIds(tiles: readonly TileId[]): TileId[] {
  return [...tiles].sort((a, b) => a - b);
}

export function sortTileInstances(instances: readonly TileInstance[]): TileInstance[] {
  return [...instances].sort((a, b) => {
    if (a.tile !== b.tile) return a.tile - b.tile;
    if (Boolean(a.isRed) !== Boolean(b.isRed)) return a.isRed ? -1 : 1;
    return a.uid - b.uid;
  });
}

export function createShuffledWall(useRedFives = true): TileInstance[] {
  const wall: TileInstance[] = [];
  let uid = 1;
  for (let t = 0; t < TOTAL_TILE_TYPES; t++) {
    for (let copy = 0; copy < 4; copy++) {
      const isRed = useRedFives && copy === 0 && isRedFiveCandidate(t);
      wall.push({ uid: uid++, tile: t, isRed });
    }
  }
  // Fisher-Yates shuffle
  for (let i = wall.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [wall[i], wall[j]] = [wall[j], wall[i]];
  }
  return wall;
}
