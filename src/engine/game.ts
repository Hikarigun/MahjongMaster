import {
  EAST_WIND,
  NORTH_WIND,
  SOUTH_WIND,
  TileId,
  TileInstance,
  WEST_WIND,
  countsFromInstances,
  countsFromTiles,
  createShuffledWall,
  getDoraFromIndicator,
  isDragon,
  isHonor,
  isSimple,
  sortTileInstances,
  tileNumber,
  tileSuit,
  tileToCode,
} from './tiles';
import {
  analyzeDiscards,
  calculateShanten,
  getWinningTiles,
} from './shanten';
import {
  Meld,
  ScoreResult,
  evaluateWinningHand,
} from './yaku';
import { evaluateDefenseSafety } from './defense';

export type GameMode = 'single' | 'tonpuusen';

export interface GameMeld {
  type: 'chi' | 'pon' | 'kan_open' | 'kan_closed';
  tiles: TileInstance[];
  open: boolean;
  fromPlayer?: number;
}

export interface DiscardEntry {
  tile: TileInstance;
  isTsumogiri: boolean;
  isRiichiDeclare: boolean;
  wasCalled: boolean;
}

export interface PlayerState {
  id: number;
  name: string;
  isHuman: boolean;
  personality: 'human' | 'balanced' | 'aggressive' | 'defensive';
  score: number;
  seatWind: TileId;
  hand: TileInstance[];
  drawnTile: TileInstance | null;
  melds: GameMeld[];
  discards: DiscardEntry[];
  isRiichi: boolean;
  riichiTurn: number | null;
  isIppatsu: boolean;
  isTempFuriten: boolean;
  isRiichiFuriten: boolean;
}

export interface ClaimOption {
  type: 'ron' | 'pon' | 'chi';
  tile: TileInstance;
  consumeUids?: number[]; // peças da mão usadas no pon/chi
  label: string;
  scorePreview?: ScoreResult;
}

export interface CoachDecisionLog {
  turn: number;
  chosenTile: TileId;
  optimalTile: TileId;
  wasDefense: boolean;
  wasOptimal: boolean;
  chosenMetric: string;
  optimalMetric: string;
  commentPt: string;
}

export interface RoundSummary {
  type: 'tsumo' | 'ron' | 'ryukyoku';
  winnerId?: number;
  loserId?: number;
  scoreResult?: ScoreResult;
  winningHand?: TileInstance[];
  winningMelds?: GameMeld[];
  winTile?: TileInstance;
  scoreDeltas: number[];
  tenpaiPlayers?: number[];
  uraDoraRevealed?: TileInstance[];
  honbaBonus: number;
  riichiBonus: number;
}

export interface GameState {
  mode: GameMode;
  useRedFives: boolean;
  roundWind: TileId;
  roundNumber: number; // 1..4
  dealer: number;
  honba: number;
  riichiSticks: number;
  wall: TileInstance[];
  deadWall: TileInstance[];
  doraIndicators: TileInstance[];
  uraDoraIndicators: TileInstance[];
  players: PlayerState[];
  turn: number;
  turnCount: number;
  phase: 'player_turn' | 'claim_prompt' | 'ai_thinking' | 'round_over' | 'match_over';
  pendingDiscard: { fromPlayer: number; tile: TileInstance } | null;
  availableClaims: ClaimOption[];
  lastActionText: string;
  roundSummary: RoundSummary | null;
  coachLogs: CoachDecisionLog[];
}

const SEAT_WINDS: TileId[] = [EAST_WIND, SOUTH_WIND, WEST_WIND, NORTH_WIND];

function toEngineMelds(melds: GameMeld[]): Meld[] {
  return melds.map((m) => ({
    type: m.type,
    tiles: m.tiles.map((t) => t.tile),
    open: m.open,
    fromPlayer: m.fromPlayer,
  }));
}

export function getAllVisibleCounts(state: GameState, viewerId: number): number[] {
  const counts = new Array<number>(34).fill(0);
  for (const ind of state.doraIndicators) counts[ind.tile]++;
  for (const p of state.players) {
    for (const d of p.discards) {
      if (!d.wasCalled) counts[d.tile.tile]++;
    }
    for (const m of p.melds) {
      for (const t of m.tiles) counts[t.tile]++;
    }
  }
  const viewer = state.players[viewerId];
  for (const t of viewer.hand) counts[t.tile]++;
  if (viewer.drawnTile) counts[viewer.drawnTile.tile]++;
  return counts;
}

export function getAllVisibleTilesList(state: GameState, viewerId: number): TileId[] {
  const list: TileId[] = [];
  for (const ind of state.doraIndicators) list.push(ind.tile);
  for (const p of state.players) {
    for (const d of p.discards) {
      if (!d.wasCalled) list.push(d.tile.tile);
    }
    for (const m of p.melds) {
      for (const t of m.tiles) list.push(t.tile);
    }
  }
  const viewer = state.players[viewerId];
  for (const t of viewer.hand) list.push(t.tile);
  if (viewer.drawnTile) list.push(viewer.drawnTile.tile);
  return list;
}

export function getPlayerClosedTiles(player: PlayerState): TileInstance[] {
  return player.drawnTile ? [...player.hand, player.drawnTile] : [...player.hand];
}

export function countDorasForPlayer(
  closedTiles: TileInstance[],
  melds: GameMeld[],
  indicators: TileInstance[]
): { dora: number; aka: number } {
  const doraTargets = indicators.map((i) => getDoraFromIndicator(i.tile));
  const all = [...closedTiles, ...melds.flatMap((m) => m.tiles)];
  let dora = 0;
  let aka = 0;
  for (const inst of all) {
    if (inst.isRed) aka++;
    for (const dt of doraTargets) {
      if (inst.tile === dt) dora++;
    }
  }
  return { dora, aka };
}

export function isPlayerFuriten(player: PlayerState): boolean {
  if (player.isTempFuriten || player.isRiichiFuriten) return true;
  const counts13 = countsFromInstances(player.hand);
  const waits = getWinningTiles(counts13, player.melds.length);
  if (waits.length === 0) return false;
  const ownDiscards = new Set(player.discards.map((d) => d.tile.tile));
  return waits.some((w) => ownDiscards.has(w));
}

export function evaluatePlayerWin(
  state: GameState,
  player: PlayerState,
  winTile: TileInstance,
  isTsumo: boolean
): ScoreResult {
  const closedInstances = isTsumo
    ? getPlayerClosedTiles(player)
    : [...player.hand, winTile];
  const doraMain = countDorasForPlayer(closedInstances, player.melds, state.doraIndicators);
  const ura = player.isRiichi
    ? countDorasForPlayer(closedInstances, player.melds, state.uraDoraIndicators).dora
    : 0;

  return evaluateWinningHand({
    closedTiles: closedInstances.map((t) => t.tile),
    melds: toEngineMelds(player.melds),
    winTile: winTile.tile,
    isTsumo,
    seatWind: player.seatWind,
    roundWind: state.roundWind,
    isRiichi: player.isRiichi,
    isIppatsu: player.isIppatsu,
    isHaitei: isTsumo && state.wall.length === 0,
    isHoutei: !isTsumo && state.wall.length === 0,
    doraCount: doraMain.dora,
    akaDoraCount: doraMain.aka,
    uraDoraCount: ura,
  });
}

/**
 * Retorna os uids de peças que, se descartadas, deixam o jogador em Tenpai (para Riichi!).
 */
export function getRiichiDiscardUids(state: GameState, player: PlayerState): number[] {
  if (player.isRiichi) return [];
  if (player.melds.some((m) => m.open)) return [];
  if (player.score < 1000) return [];
  if (state.wall.length < 4) return [];

  const allClosed = getPlayerClosedTiles(player);
  const validUids: number[] = [];

  for (const candidate of allClosed) {
    const remaining = allClosed.filter((t) => t.uid !== candidate.uid);
    const c = countsFromInstances(remaining);
    if (calculateShanten(c, player.melds.length).shanten === 0) {
      const waits = getWinningTiles(c, player.melds.length);
      if (waits.length > 0) validUids.push(candidate.uid);
    }
  }
  return validUids;
}

export function canPlayerTsumo(state: GameState, player: PlayerState): ScoreResult | null {
  if (!player.drawnTile) return null;
  const allClosed = getPlayerClosedTiles(player);
  const sh = calculateShanten(countsFromInstances(allClosed), player.melds.length).shanten;
  if (sh !== -1) return null;
  const res = evaluatePlayerWin(state, player, player.drawnTile, true);
  return res.valid ? res : null;
}

export function getLiveCoachAdvice(state: GameState): {
  mode: 'attack' | 'defense' | 'tenpai' | 'riichi_locked';
  shanten: number;
  bestTile: TileId | null;
  bestUkeire: number;
  headlinePt: string;
  detailPt: string;
  safeTiles: TileId[];
  waits: TileId[];
  furiten: boolean;
} {
  const human = state.players[0];
  const allClosed = getPlayerClosedTiles(human);
  const counts = countsFromInstances(allClosed);
  const openMelds = human.melds.length;
  const furiten = isPlayerFuriten(human);

  const riichiOpponents = state.players.filter((p) => !p.isHuman && p.isRiichi);

  if (human.isRiichi) {
    const waits = getWinningTiles(countsFromInstances(human.hand), openMelds);
    return {
      mode: 'riichi_locked',
      shanten: 0,
      bestTile: human.drawnTile?.tile ?? null,
      bestUkeire: waits.length,
      headlinePt: 'Você está em RIICHI!',
      detailPt: `Aguardando ${waits.map((w) => tileToCode(w)).join(', ')} para Tsumo ou Ron.${furiten ? ' ATENÇÃO: você está em Furiten (só pode vencer por Tsumo).' : ''}`,
      safeTiles: [],
      waits,
      furiten,
    };
  }

  // Se for vez do humano (14 - 3*melds peças)
  const expectedTurnLen = 14 - 3 * openMelds;
  if (allClosed.length === expectedTurnLen) {
    const vis = getAllVisibleCounts(state, 0);
    const analysis = analyzeDiscards(counts, vis, openMelds, false);
    const best = analysis[0];

    // Se algum oponente está em Riichi e estamos >= 2 shanten (ou 1 shanten ruim), recomenda DEFESA!
    if (riichiOpponents.length > 0 && best && best.shanten >= 1) {
      const threat = riichiOpponents[0];
      const riichiDiscs = threat.discards.map((d) => d.tile.tile);
      const afterDiscs = state.players.flatMap((p) =>
        p.discards
          .slice(Math.max(0, (threat.riichiTurn ?? 0)))
          .map((d) => d.tile.tile)
      );
      const doraTiles = state.doraIndicators.map((i) => getDoraFromIndicator(i.tile));
      const safety = evaluateDefenseSafety({
        handTiles: allClosed.map((t) => t.tile),
        riichiDiscards: riichiDiscs,
        discardsAfterRiichi: afterDiscs,
        allVisibleTiles: getAllVisibleTilesList(state, 0),
        doraTiles,
      });
      const safest = safety[0];
      const safeTiles = safety.filter((s) => s.score >= 78).map((s) => s.tile);

      if (best.shanten >= 2 || (best.shanten === 1 && best.ukeireCount <= 8)) {
        return {
          mode: 'defense',
          shanten: best.shanten,
          bestTile: safest?.tile ?? best.discard,
          bestUkeire: best.ukeireCount,
          headlinePt: `ALERTA DE DEFESA! ${threat.name} deu RIICHI`,
          detailPt: safest
            ? `Você está em ${best.shanten}-shanten. Recomendo Betaori cortando ${tileToCode(safest.tile)} (${safest.badgePt}).`
            : 'Proteja-se descartando peças seguras.',
          safeTiles,
          waits: [],
          furiten,
        };
      }
    }

    if (best) {
      if (best.shanten === 0) {
        const waits = best.ukeireTiles.map((u) => u.tile);
        return {
          mode: 'tenpai',
          shanten: 0,
          bestTile: best.discard,
          bestUkeire: best.ukeireCount,
          headlinePt: `TENPAI disponível! Descarte ${tileToCode(best.discard)}`,
          detailPt: `Espera em ${waits.map((w) => tileToCode(w)).join(', ')} (${best.ukeireCount} peças vivas). ${human.melds.every((m) => !m.open) ? 'Considere declarar RIICHI se não estiver em Furiten!' : 'Verifique se possui Yaku!'}`,
          safeTiles: [],
          waits,
          furiten,
        };
      }
      return {
        mode: 'attack',
        shanten: best.shanten,
        bestTile: best.discard,
        bestUkeire: best.ukeireCount,
        headlinePt: `Eficiência ótima: corte ${tileToCode(best.discard)} (${best.shanten}-shanten)`,
        detailPt: `${best.ukeireCount} peças úteis (${best.ukeireTiles.slice(0, 6).map((u) => tileToCode(u.tile)).join(', ')}${best.ukeireTiles.length > 6 ? '...' : ''}). ${best.reasonPt}`,
        safeTiles: [],
        waits: [],
        furiten,
      };
    }
  }

  // Fora do turno do humano (13 peças)
  const sh = calculateShanten(counts, openMelds).shanten;
  const waits = sh === 0 ? getWinningTiles(counts, openMelds) : [];
  return {
    mode: sh === 0 ? 'tenpai' : 'attack',
    shanten: sh,
    bestTile: null,
    bestUkeire: waits.length,
    headlinePt: sh === 0 ? `Você está em TENPAI!` : `Aguardando turno (${sh}-shanten)`,
    detailPt:
      sh === 0
        ? `Esperando: ${waits.map((w) => tileToCode(w)).join(', ')}.${furiten ? ' (FURITEN — somente Tsumo)' : ''}`
        : 'Observe os descartes dos oponentes para identificar ameaças e possíveis chamadas.',
    safeTiles: [],
    waits,
    furiten,
  };
}

export function createNewGame(mode: GameMode = 'tonpuusen', useRedFives = true): GameState {
  const baseScores = [25000, 25000, 25000, 25000];
  return startRound({
    mode,
    useRedFives,
    roundWind: EAST_WIND,
    roundNumber: 1,
    dealer: 0,
    honba: 0,
    riichiSticks: 0,
    scores: baseScores,
  });
}

export function startRound(params: {
  mode: GameMode;
  useRedFives: boolean;
  roundWind: TileId;
  roundNumber: number;
  dealer: number;
  honba: number;
  riichiSticks: number;
  scores: number[];
}): GameState {
  const fullWall = createShuffledWall(params.useRedFives);
  const deadWall = fullWall.splice(fullWall.length - 14, 14);
  const doraIndicators = [deadWall[0]];
  const uraDoraIndicators = [deadWall[1]];

  const names = ['Você', 'Kenji (Equilibrado)', 'Aoi (Agressiva)', 'Haruto (Defensivo)'];
  const personalities: PlayerState['personality'][] = ['human', 'balanced', 'aggressive', 'defensive'];

  const players: PlayerState[] = [0, 1, 2, 3].map((id) => {
    const hand = sortTileInstances(fullWall.splice(0, 13));
    const seatWind = SEAT_WINDS[(id - params.dealer + 4) % 4];
    return {
      id,
      name: names[id],
      isHuman: id === 0,
      personality: personalities[id],
      score: params.scores[id],
      seatWind,
      hand,
      drawnTile: null,
      melds: [],
      discards: [],
      isRiichi: false,
      riichiTurn: null,
      isIppatsu: false,
      isTempFuriten: false,
      isRiichiFuriten: false,
    };
  });

  // Dealer compra a 14ª peça
  const firstDraw = fullWall.shift()!;
  players[params.dealer].drawnTile = firstDraw;

  const roundLabel = `${params.roundWind === EAST_WIND ? 'Leste' : 'Sul'} ${params.roundNumber}`;

  return {
    mode: params.mode,
    useRedFives: params.useRedFives,
    roundWind: params.roundWind,
    roundNumber: params.roundNumber,
    dealer: params.dealer,
    honba: params.honba,
    riichiSticks: params.riichiSticks,
    wall: fullWall,
    deadWall,
    doraIndicators,
    uraDoraIndicators,
    players,
    turn: params.dealer,
    turnCount: 1,
    phase: params.dealer === 0 ? 'player_turn' : 'ai_thinking',
    pendingDiscard: null,
    availableClaims: [],
    lastActionText: `Início da rodada ${roundLabel}${params.honba > 0 ? ` (${params.honba} Honba)` : ''}! Dealer: ${names[params.dealer]}.`,
    roundSummary: null,
    coachLogs: [],
  };
}

function cloneState(state: GameState): GameState {
  return {
    ...state,
    wall: [...state.wall],
    deadWall: [...state.deadWall],
    doraIndicators: [...state.doraIndicators],
    uraDoraIndicators: [...state.uraDoraIndicators],
    players: state.players.map((p) => ({
      ...p,
      hand: [...p.hand],
      melds: p.melds.map((m) => ({ ...m, tiles: [...m.tiles] })),
      discards: [...p.discards],
    })),
    availableClaims: [...state.availableClaims],
    coachLogs: [...state.coachLogs],
  };
}

function finalizeWin(
  state: GameState,
  winnerId: number,
  loserId: number | undefined,
  winTile: TileInstance,
  isTsumo: boolean,
  scoreResult: ScoreResult
): GameState {
  const next = cloneState(state);
  const winner = next.players[winnerId];
  const scoreDeltas = [0, 0, 0, 0];
  const riichiBonus = next.riichiSticks * 1000;
  const honbaBonus = next.honba * 300;

  if (isTsumo) {
    const isDealerWin = winnerId === next.dealer;
    for (let i = 0; i < 4; i++) {
      if (i === winnerId) continue;
      const pay =
        isDealerWin
          ? (scoreResult.tsumoNonDealerPay ?? 0) + next.honba * 100
          : (i === next.dealer
              ? (scoreResult.tsumoDealerPay ?? 0)
              : (scoreResult.tsumoNonDealerPay ?? 0)) + next.honba * 100;
      scoreDeltas[i] -= pay;
      scoreDeltas[winnerId] += pay;
    }
    scoreDeltas[winnerId] += riichiBonus;
  } else if (loserId !== undefined) {
    const ronPay = (scoreResult.ronPayment ?? 0) + honbaBonus;
    scoreDeltas[loserId] -= ronPay;
    scoreDeltas[winnerId] += ronPay + riichiBonus;
  }

  for (let i = 0; i < 4; i++) {
    next.players[i].score += scoreDeltas[i];
  }

  const winningHand = isTsumo
    ? sortTileInstances(winner.hand)
    : sortTileInstances(winner.hand);

  next.phase = 'round_over';
  next.pendingDiscard = null;
  next.availableClaims = [];
  next.lastActionText = isTsumo
    ? `${winner.name} venceu por TSUMO (${scoreResult.totalPoints} pts)!`
    : `${winner.name} venceu por RON de ${next.players[loserId!].name} (${scoreResult.totalPoints} pts)!`;

  next.roundSummary = {
    type: isTsumo ? 'tsumo' : 'ron',
    winnerId,
    loserId,
    scoreResult,
    winningHand,
    winningMelds: winner.melds,
    winTile,
    scoreDeltas,
    uraDoraRevealed: winner.isRiichi ? next.uraDoraIndicators : [],
    honbaBonus,
    riichiBonus,
  };
  return next;
}

function finalizeRyukyoku(state: GameState): GameState {
  const next = cloneState(state);
  const tenpaiPlayers: number[] = [];

  for (const p of next.players) {
    const c = countsFromInstances(p.hand);
    if (calculateShanten(c, p.melds.length).shanten === 0) {
      tenpaiPlayers.push(p.id);
    }
  }

  const scoreDeltas = [0, 0, 0, 0];
  if (tenpaiPlayers.length > 0 && tenpaiPlayers.length < 4) {
    const gain = 3000 / tenpaiPlayers.length;
    const loss = 3000 / (4 - tenpaiPlayers.length);
    for (let i = 0; i < 4; i++) {
      if (tenpaiPlayers.includes(i)) {
        scoreDeltas[i] = gain;
      } else {
        scoreDeltas[i] = -loss;
      }
      next.players[i].score += scoreDeltas[i];
    }
  }

  next.phase = 'round_over';
  next.pendingDiscard = null;
  next.availableClaims = [];
  next.lastActionText = `Ryukyoku (Muralha esgotada)! Em Tenpai: ${
    tenpaiPlayers.length > 0
      ? tenpaiPlayers.map((id) => next.players[id].name).join(', ')
      : 'Ninguém'
  }.`;
  next.roundSummary = {
    type: 'ryukyoku',
    scoreDeltas,
    tenpaiPlayers,
    honbaBonus: 0,
    riichiBonus: 0,
  };
  return next;
}

function advanceTurnTo(state: GameState, nextPlayerId: number): GameState {
  const next = cloneState(state);
  if (next.wall.length === 0) {
    return finalizeRyukyoku(next);
  }
  const drawn = next.wall.shift()!;
  const p = next.players[nextPlayerId];
  p.drawnTile = drawn;
  p.isTempFuriten = false; // Reseta furiten temporário no próprio turno
  next.turn = nextPlayerId;
  next.turnCount++;
  next.pendingDiscard = null;
  next.availableClaims = [];
  next.phase = nextPlayerId === 0 ? 'player_turn' : 'ai_thinking';
  return next;
}

/**
 * Processa um descarte de qualquer jogador e verifica Ron / Pon / Chi dos outros.
 */
function processDiscard(
  state: GameState,
  playerId: number,
  tileUid: number,
  declareRiichi = false
): GameState {
  const next = cloneState(state);
  const player = next.players[playerId];

  // Log do Coach se for humano e não estiver em Riichi automático
  if (playerId === 0 && !player.isRiichi) {
    const advice = getLiveCoachAdvice(state);
    const allClosed = getPlayerClosedTiles(player);
    const chosenInst = allClosed.find((t) => t.uid === tileUid);
    if (chosenInst && advice.bestTile !== null) {
      if (advice.mode === 'defense') {
        const threat = state.players.find((p) => !p.isHuman && p.isRiichi);
        const riichiDiscs = threat ? threat.discards.map((d) => d.tile.tile) : [];
        const afterDiscs = state.players.flatMap((p) =>
          p.discards.slice(Math.max(0, threat?.riichiTurn ?? 0)).map((d) => d.tile.tile)
        );
        const doraTiles = state.doraIndicators.map((i) => getDoraFromIndicator(i.tile));
        const safety = evaluateDefenseSafety({
          handTiles: allClosed.map((t) => t.tile),
          riichiDiscards: riichiDiscs,
          discardsAfterRiichi: afterDiscs,
          allVisibleTiles: getAllVisibleTilesList(state, 0),
          doraTiles,
        });
        const chosenS = safety.find((s) => s.tile === chosenInst.tile);
        const bestS = safety[0];
        const wasOptimal = (chosenS?.score ?? 0) >= (bestS?.score ?? 0) - 8;
        next.coachLogs.push({
          turn: Math.ceil(state.turnCount / 4),
          chosenTile: chosenInst.tile,
          optimalTile: bestS?.tile ?? advice.bestTile,
          wasDefense: true,
          wasOptimal,
          chosenMetric: chosenS ? `${chosenS.badgePt} (${chosenS.score})` : '?',
          optimalMetric: bestS ? `${bestS.badgePt} (${bestS.score})` : '?',
          commentPt: wasOptimal
            ? `Boa defesa cortando ${tileToCode(chosenInst.tile)}!`
            : `Arriscado contra Riichi! ${tileToCode(bestS.tile)} (${bestS.badgePt}) era bem mais seguro que ${tileToCode(chosenInst.tile)}.`,
        });
      } else {
        const vis = getAllVisibleCounts(state, 0);
        const analysis = analyzeDiscards(countsFromInstances(allClosed), vis, player.melds.length, false);
        const chosenOpt = analysis.find((a) => a.discard === chosenInst.tile);
        const bestOpt = analysis[0];
        if (chosenOpt && bestOpt) {
          const wasOptimal =
            chosenOpt.shanten === bestOpt.shanten &&
            chosenOpt.ukeireCount >= bestOpt.ukeireCount - 1;
          next.coachLogs.push({
            turn: Math.ceil(state.turnCount / 4),
            chosenTile: chosenInst.tile,
            optimalTile: bestOpt.discard,
            wasDefense: false,
            wasOptimal,
            chosenMetric: `${chosenOpt.shanten}-sh / ${chosenOpt.ukeireCount} uk`,
            optimalMetric: `${bestOpt.shanten}-sh / ${bestOpt.ukeireCount} uk`,
            commentPt: wasOptimal
              ? `Excelente eficiência cortando ${tileToCode(chosenInst.tile)}!`
              : `Cortou ${tileToCode(chosenInst.tile)} (${chosenOpt.ukeireCount} uk), mas ${tileToCode(bestOpt.discard)} dava ${bestOpt.ukeireCount} peças úteis (${bestOpt.shanten}-shanten).`,
          });
        }
      }
    }
  }

  let discardedTile: TileInstance | null = null;
  let isTsumogiri = false;

  if (player.drawnTile && player.drawnTile.uid === tileUid) {
    discardedTile = player.drawnTile;
    player.drawnTile = null;
    isTsumogiri = true;
  } else {
    const idx = player.hand.findIndex((t) => t.uid === tileUid);
    if (idx === -1) return state;
    discardedTile = player.hand.splice(idx, 1)[0];
    if (player.drawnTile) {
      player.hand.push(player.drawnTile);
      player.drawnTile = null;
    }
    player.hand = sortTileInstances(player.hand);
  }

  // Perde ippatsu após próprio descarte (se já estava em riichi)
  if (player.isRiichi) {
    player.isIppatsu = false;
  }

  if (declareRiichi && !player.isRiichi) {
    player.isRiichi = true;
    player.riichiTurn = player.discards.length;
    player.isIppatsu = true;
    player.score -= 1000;
    next.riichiSticks += 1;
  }

  player.discards.push({
    tile: discardedTile,
    isTsumogiri,
    isRiichiDeclare: declareRiichi,
    wasCalled: false,
  });

  next.lastActionText = declareRiichi
    ? `${player.name} declarou RIICHI descartando ${tileToCode(discardedTile.tile)}!`
    : `${player.name} descartou ${tileToCode(discardedTile.tile)}.`;

  // 1. Verifica RON de todos os outros jogadores (ordem a partir do próximo assento)
  const humanClaims: ClaimOption[] = [];

  for (let offset = 1; offset <= 3; offset++) {
    const otherId = (playerId + offset) % 4;
    const other = next.players[otherId];
    if (isPlayerFuriten(other)) continue;

    const testCounts = countsFromInstances([...other.hand, discardedTile]);
    if (calculateShanten(testCounts, other.melds.length).shanten === -1) {
      const scoreRes = evaluatePlayerWin(next, other, discardedTile, false);
      if (scoreRes.valid) {
        if (other.isHuman) {
          humanClaims.push({
            type: 'ron',
            tile: discardedTile,
            label: `RON! (${scoreRes.totalPoints} pts)`,
            scorePreview: scoreRes,
          });
        } else {
          // IA sempre dá Ron se puder!
          return finalizeWin(next, otherId, playerId, discardedTile, false, scoreRes);
        }
      }
    }
  }

  // 2. Verifica PON / CHI para o Humano (se não estiver em Riichi)
  const human = next.players[0];
  if (playerId !== 0 && !human.isRiichi && next.wall.length > 0) {
    // Pon
    const matching = human.hand.filter((t) => t.tile === discardedTile!.tile);
    if (matching.length >= 2) {
      humanClaims.push({
        type: 'pon',
        tile: discardedTile,
        consumeUids: [matching[0].uid, matching[1].uid],
        label: `PON (${tileToCode(discardedTile.tile)})`,
      });
    }

    // Chi (somente do jogador à esquerda = playerId === 3)
    if (playerId === 3 && !isHonor(discardedTile.tile)) {
      const t = discardedTile.tile;
      const n = tileNumber(t);
      const chiPatterns: Array<[number, number]> = [];
      if (n >= 3) chiPatterns.push([t - 2, t - 1]);
      if (n >= 2 && n <= 8) chiPatterns.push([t - 1, t + 1]);
      if (n <= 7) chiPatterns.push([t + 1, t + 2]);

      for (const [a, b] of chiPatterns) {
        const instA = human.hand.find((x) => x.tile === a);
        const instB = human.hand.find((x) => x.tile === b);
        if (instA && instB) {
          const sortedCombo = [a, b, t].sort((x, y) => x - y);
          humanClaims.push({
            type: 'chi',
            tile: discardedTile,
            consumeUids: [instA.uid, instB.uid],
            label: `CHI (${sortedCombo.map((x) => tileToCode(x)).join('-')})`,
          });
        }
      }
    }
  }

  if (humanClaims.length > 0) {
    next.pendingDiscard = { fromPlayer: playerId, tile: discardedTile };
    next.availableClaims = humanClaims;
    next.phase = 'claim_prompt';
    return next;
  }

  // 3. Verifica se alguma IA quer dar PON (apenas quando melhora shanten E tem Yakuhai ou Tanyao fácil!)
  if (next.wall.length > 4) {
    for (let offset = 1; offset <= 3; offset++) {
      const aiId = (playerId + offset) % 4;
      const ai = next.players[aiId];
      if (ai.isHuman || ai.isRiichi) continue;
      const matching = ai.hand.filter((t) => t.tile === discardedTile!.tile);
      if (matching.length >= 2) {
        const isYakuhaiTile =
          isDragon(discardedTile.tile) ||
          discardedTile.tile === ai.seatWind ||
          discardedTile.tile === next.roundWind;
        const canOpenTanyao =
          ai.personality === 'aggressive' &&
          isSimple(discardedTile.tile) &&
          ai.hand.filter((x) => !isSimple(x.tile)).length <= 2;

        if (isYakuhaiTile || canOpenTanyao) {
          const beforeSh = calculateShanten(countsFromInstances(ai.hand), ai.melds.length).shanten;
          const remaining = ai.hand.filter(
            (x) => x.uid !== matching[0].uid && x.uid !== matching[1].uid
          );
          const afterSh = calculateShanten(countsFromInstances(remaining), ai.melds.length + 1).shanten;
          if (afterSh <= beforeSh) {
            return executePonOrChi(next, aiId, playerId, 'pon', discardedTile, [
              matching[0].uid,
              matching[1].uid,
            ]);
          }
        }
      }
    }
  }

  return advanceTurnTo(next, (playerId + 1) % 4);
}

function executePonOrChi(
  state: GameState,
  claimerId: number,
  fromPlayerId: number,
  type: 'pon' | 'chi',
  calledTile: TileInstance,
  consumeUids: number[]
): GameState {
  const next = cloneState(state);
  const claimer = next.players[claimerId];
  const fromPlayer = next.players[fromPlayerId];

  // Marca o descarte como chamado
  const lastD = fromPlayer.discards[fromPlayer.discards.length - 1];
  if (lastD) lastD.wasCalled = true;

  // Quebra Ippatsu de todos na mesa!
  for (const p of next.players) p.isIppatsu = false;

  const consumed = claimer.hand.filter((t) => consumeUids.includes(t.uid));
  claimer.hand = claimer.hand.filter((t) => !consumeUids.includes(t.uid));

  const meldTiles = sortTileInstances([...consumed, calledTile]);
  claimer.melds.push({
    type,
    tiles: meldTiles,
    open: true,
    fromPlayer: fromPlayerId,
  });

  next.turn = claimerId;
  next.turnCount++;
  next.pendingDiscard = null;
  next.availableClaims = [];
  next.lastActionText = `${claimer.name} chamou ${type.toUpperCase()} em ${tileToCode(calledTile.tile)}!`;
  next.phase = claimerId === 0 ? 'player_turn' : 'ai_thinking';
  return next;
}

// === AÇÕES EXPOSTAS PARA A UI ===

export function humanDiscard(state: GameState, tileUid: number, declareRiichi = false): GameState {
  if (state.phase !== 'player_turn' || state.turn !== 0) return state;
  return processDiscard(state, 0, tileUid, declareRiichi);
}

export function humanTsumo(state: GameState): GameState {
  if (state.phase !== 'player_turn' || state.turn !== 0) return state;
  const human = state.players[0];
  const winRes = canPlayerTsumo(state, human);
  if (!winRes || !human.drawnTile) return state;
  return finalizeWin(state, 0, undefined, human.drawnTile, true, winRes);
}

export function humanRespondClaim(state: GameState, claim: ClaimOption | 'pass'): GameState {
  if (state.phase !== 'claim_prompt' || !state.pendingDiscard) return state;
  const { fromPlayer, tile } = state.pendingDiscard;

  if (claim === 'pass') {
    const next = cloneState(state);
    // Se passou um Ron, entra em Furiten temporário (ou permanente se em Riichi!)
    const hadRon = state.availableClaims.some((c) => c.type === 'ron');
    if (hadRon) {
      next.players[0].isTempFuriten = true;
      if (next.players[0].isRiichi) {
        next.players[0].isRiichiFuriten = true;
      }
    }
    return advanceTurnTo(next, (fromPlayer + 1) % 4);
  }

  if (claim.type === 'ron') {
    const scoreRes = evaluatePlayerWin(state, state.players[0], tile, false);
    if (!scoreRes.valid) return state;
    return finalizeWin(state, 0, fromPlayer, tile, false, scoreRes);
  }

  return executePonOrChi(state, 0, fromPlayer, claim.type, tile, claim.consumeUids ?? []);
}

/**
 * Executa um único turno da IA ativa (usado com setTimeout na UI para ritmo agradável).
 */
export function stepAiTurn(state: GameState): GameState {
  if (state.phase !== 'ai_thinking') return state;
  const ai = state.players[state.turn];
  if (ai.isHuman) return state;

  // 1. Pode dar Tsumo?
  const tsumoRes = canPlayerTsumo(state, ai);
  if (tsumoRes && ai.drawnTile) {
    return finalizeWin(state, ai.id, undefined, ai.drawnTile, true, tsumoRes);
  }

  // 2. Se já está em Riichi, descarta a peça recém comprada (Tsumogiri)
  if (ai.isRiichi && ai.drawnTile) {
    return processDiscard(state, ai.id, ai.drawnTile.uid, false);
  }

  const allClosed = getPlayerClosedTiles(ai);
  const vis = getAllVisibleCounts(state, ai.id);
  const analysis = analyzeDiscards(countsFromInstances(allClosed), vis, ai.melds.length, false);

  // 3. Pode declarar Riichi?
  const riichiUids = getRiichiDiscardUids(state, ai);
  if (riichiUids.length > 0 && !isPlayerFuriten(ai)) {
    // Escolhe o descarte de Riichi com maior Ukeire!
    let bestUid = riichiUids[0];
    let bestUk = -1;
    for (const uid of riichiUids) {
      const inst = allClosed.find((t) => t.uid === uid)!;
      const opt = analysis.find((a) => a.discard === inst.tile);
      if (opt && opt.ukeireCount > bestUk) {
        bestUk = opt.ukeireCount;
        bestUid = uid;
      }
    }
    return processDiscard(state, ai.id, bestUid, true);
  }

  // 4. Verifica se alguém está em Riichi -> Defesa Betaori conforme personalidade!
  const riichiThreat = state.players.find((p) => p.id !== ai.id && p.isRiichi);
  const bestAttack = analysis[0];
  if (riichiThreat && bestAttack) {
    const foldThreshold =
      ai.personality === 'defensive' ? 1 : ai.personality === 'balanced' ? 2 : 3;
    if (bestAttack.shanten >= foldThreshold) {
      const riichiDiscs = riichiThreat.discards.map((d) => d.tile.tile);
      const afterDiscs = state.players.flatMap((p) =>
        p.discards.slice(Math.max(0, riichiThreat.riichiTurn ?? 0)).map((d) => d.tile.tile)
      );
      const doraTiles = state.doraIndicators.map((i) => getDoraFromIndicator(i.tile));
      const safety = evaluateDefenseSafety({
        handTiles: allClosed.map((t) => t.tile),
        riichiDiscards: riichiDiscs,
        discardsAfterRiichi: afterDiscs,
        allVisibleTiles: getAllVisibleTilesList(state, ai.id),
        doraTiles,
      });
      if (safety[0]) {
        // Evita descartar red 5 se tiver cópia normal
        const candidate =
          allClosed.find((t) => t.tile === safety[0].tile && !t.isRed) ??
          allClosed.find((t) => t.tile === safety[0].tile)!;
        return processDiscard(state, ai.id, candidate.uid, false);
      }
    }
  }

  // 5. Ataque: escolhe o descarte ótimo de eficiência (evitando cortar Dora/Red5 se empatado)
  const doraTiles = new Set(state.doraIndicators.map((i) => getDoraFromIndicator(i.tile)));
  const bestTile = bestAttack?.discard ?? allClosed[allClosed.length - 1].tile;

  // Se houver empate próximo em ukeire e bestTile for Dora, prefere alternativa não-dora
  let chosenTile = bestTile;
  if (bestAttack && doraTiles.has(bestTile)) {
    const alt = analysis.find(
      (a) =>
        !doraTiles.has(a.discard) &&
        a.shanten === bestAttack.shanten &&
        a.ukeireCount >= bestAttack.ukeireCount - 2
    );
    if (alt) chosenTile = alt.discard;
  }

  const chosenInst =
    allClosed.find((t) => t.tile === chosenTile && !t.isRed) ??
    allClosed.find((t) => t.tile === chosenTile) ??
    allClosed[allClosed.length - 1];

  return processDiscard(state, ai.id, chosenInst.uid, false);
}

/**
 * Avança para a próxima rodada (ou encerra a partida no modo Tonpuusen / Single).
 */
export function advanceToNextRound(state: GameState): GameState {
  if (state.phase !== 'round_over' || !state.roundSummary) return state;

  if (state.mode === 'single') {
    const next = cloneState(state);
    next.phase = 'match_over';
    return next;
  }

  const summary = state.roundSummary;
  const scores = state.players.map((p) => p.score);
  const somebodyBusted = scores.some((s) => s < 0);

  const dealerRetained =
    (summary.type === 'ryukyoku' && (summary.tenpaiPlayers?.includes(state.dealer) ?? false)) ||
    (summary.type !== 'ryukyoku' && summary.winnerId === state.dealer);

  const nextRiichiSticks = summary.type === 'ryukyoku' ? state.riichiSticks : 0;
  const nextHonba =
    summary.type === 'ryukyoku' || dealerRetained ? state.honba + 1 : 0;

  if (somebodyBusted) {
    const next = cloneState(state);
    next.phase = 'match_over';
    return next;
  }

  if (dealerRetained) {
    return startRound({
      mode: state.mode,
      useRedFives: state.useRedFives,
      roundWind: state.roundWind,
      roundNumber: state.roundNumber,
      dealer: state.dealer,
      honba: nextHonba,
      riichiSticks: nextRiichiSticks,
      scores,
    });
  }

  // Avança dealer e rodada
  if (state.roundNumber >= 4) {
    const next = cloneState(state);
    next.phase = 'match_over';
    return next;
  }

  return startRound({
    mode: state.mode,
    useRedFives: state.useRedFives,
    roundWind: state.roundWind,
    roundNumber: state.roundNumber + 1,
    dealer: (state.dealer + 1) % 4,
    honba: nextHonba,
    riichiSticks: nextRiichiSticks,
    scores,
  });
}
