import {
  CHUN_DRAGON,
  EAST_WIND,
  HAKU_DRAGON,
  HATSU_DRAGON,
  SOUTH_WIND,
  TileId,
  TileInstance,
  countsFromInstances,
  countsFromTiles,
  createShuffledWall,
  getDoraFromIndicator,
  isDragon,
  isHonor,
  isSimple,
  isTerminal,
  isTerminalOrHonor,
  sortTileInstances,
  tileNumber,
  tileSuit,
  tileToCode,
  tileToShortLabel,
} from './tiles';
import { analyzeDiscards, calculateShanten, getWinningTiles } from './shanten';
import { Meld, ScoreResult, evaluateWinningHand } from './yaku';

export type YakuMissionId =
  | 'tanyao'
  | 'pinfu'
  | 'yakuhai'
  | 'chiitoitsu'
  | 'toitoi'
  | 'honitsu'
  | 'sanshoku_doujun'
  | 'iittsu'
  | 'chanta'
  | 'iipeikou'
  | 'sanankou'
  | 'chinitsu';

export interface YakuMissionDefinition {
  id: YakuMissionId;
  nameJp: string;
  namePt: string;
  hanText: string;
  difficulty: 'Iniciante' | 'Intermediário' | 'Avançado';
  allowOpen: boolean;
  maxTurns: number;
  summaryPt: string;
  keyRulesPt: string[];
  /** IDs aceitos em evaluateWinningHand().yakus para considerar a missão cumprida */
  acceptedYakuIds: string[];
  exampleNotation: string;
}

export const YAKU_MISSIONS: YakuMissionDefinition[] = [
  {
    id: 'tanyao',
    nameJp: 'Tanyao',
    namePt: 'Todos Simples (2 a 8)',
    hanText: '1 Han (Aberta/Fechada)',
    difficulty: 'Iniciante',
    allowOpen: true,
    maxTurns: 18,
    summaryPt: 'Monte uma mão vencedora usando APENAS números de 2 a 8 (zero 1, zero 9, zero Honras).',
    keyRulesPt: [
      'Descarte todos os 1s, 9s, Ventos e Dragões.',
      'Você PODE chamar Chi e Pon (Kuitan) para acelerar!',
      'Cuidado para não chamar ou segurar um 1 ou 9 sem querer.',
    ],
    acceptedYakuIds: ['tanyao'],
    exampleNotation: '234m567p345s678s44p',
  },
  {
    id: 'pinfu',
    nameJp: 'Pinfu',
    namePt: '4 Sequências + Par Neutro + Ryanmen',
    hanText: '1 Han (Só Fechada)',
    difficulty: 'Iniciante',
    allowOpen: false,
    maxTurns: 20,
    summaryPt: 'Mantenha a mão fechada com 4 sequências, par que NÃO seja Dragão/seu Vento/Vento da Rodada, e vença em espera de dois lados (Ryanmen).',
    keyRulesPt: [
      'NÃO abra a mão (sem Chi/Pon).',
      'Evite trincas — transforme tudo em sequências!',
      'Seu par não pode ser Dragão, Vento Leste (rodada) ou Vento Sul (seu assento).',
      'A espera final precisa ser Ryanmen (dois lados, ex: 45 esperando 3 ou 6).',
    ],
    acceptedYakuIds: ['pinfu'],
    exampleNotation: '123m456m234p678s55p',
  },
  {
    id: 'yakuhai',
    nameJp: 'Yakuhai',
    namePt: 'Trinca de Dragão ou Vento de Valor',
    hanText: '1 Han por trinca (Aberta/Fechada)',
    difficulty: 'Iniciante',
    allowOpen: true,
    maxTurns: 18,
    summaryPt: 'Complete uma trinca de Dragão (白/發/中), Vento da Rodada (Leste) ou seu Assento (Sul) e feche o resto da mão!',
    keyRulesPt: [
      'Segure pares de Dragões, Leste (東) ou Sul (南).',
      'Chame PON no seu Yakuhai assim que aparecer na mesa para garantir seu Yaku!',
      'Depois de garantir o Yakuhai, pode chamar Chi/Pon à vontade para fechar rápido.',
    ],
    acceptedYakuIds: ['yakuhai_haku', 'yakuhai_hatsu', 'yakuhai_chun', 'yakuhai_round', 'yakuhai_seat'],
    exampleNotation: '234m567p678s777z33m',
  },
  {
    id: 'chiitoitsu',
    nameJp: 'Chiitoitsu',
    namePt: 'Sete Pares Distintos',
    hanText: '2 Han / 25 Fu (Só Fechada)',
    difficulty: 'Iniciante',
    allowOpen: false,
    maxTurns: 22,
    summaryPt: 'Colecione 7 pares DIFERENTES em mão fechada. Ignora sequências e trincas!',
    keyRulesPt: [
      'NÃO chame Pon nem Chi (Chiitoitsu só vale de mão fechada).',
      '4 peças iguais NÃO contam como 2 pares — corte a 3ª cópia se vier!',
      'Prefira guardar honras e terminais soltos para esperar no Tanki final.',
    ],
    acceptedYakuIds: ['chiitoitsu'],
    exampleNotation: '11m44m77p99p22s66s55z',
  },
  {
    id: 'toitoi',
    nameJp: 'Toitoi',
    namePt: 'Todas Trincas',
    hanText: '2 Han (Aberta/Fechada)',
    difficulty: 'Intermediário',
    allowOpen: true,
    maxTurns: 20,
    summaryPt: 'Monte 4 trincas + 1 par (nenhuma sequência!). Use Pon agressivamente.',
    keyRulesPt: [
      'Chame PON sempre que aparecer a 3ª peça de qualquer um dos seus pares!',
      'Corte peças soltas que não formam par em vez de perseguir sequências.',
      'Combine com Yakuhai (Dragões/Ventos) para pontuação ainda maior.',
    ],
    acceptedYakuIds: ['toitoi', 'suuankou'],
    exampleNotation: '222m666p888s555z33m',
  },
  {
    id: 'honitsu',
    nameJp: 'Honitsu',
    namePt: 'Meio Naipe (1 Naipe + Honras)',
    hanText: '3 Han Fechada / 2 Han Aberta',
    difficulty: 'Intermediário',
    allowOpen: true,
    maxTurns: 22,
    summaryPt: 'Limpe sua mão para ficar com APENAS 1 naipe numérico (Manzu, Pinzu ou Souzu) + peças de Honra.',
    keyRulesPt: [
      'Escolha o naipe com mais peças e descarte os outros dois naipes imediatamente!',
      'Mantenha Ventos e Dragões (especialmente pares para dar Pon).',
      'Você pode abrir a mão (Chi/Pon) dentro do seu naipe e honras!',
    ],
    acceptedYakuIds: ['honitsu'],
    exampleNotation: '123p456p789p555z11z',
  },
  {
    id: 'iittsu',
    nameJp: 'Ikkitsuukan (Iittsu)',
    namePt: 'Reta Completa 1 a 9',
    hanText: '2 Han Fechada / 1 Han Aberta',
    difficulty: 'Intermediário',
    allowOpen: true,
    maxTurns: 22,
    summaryPt: 'Complete as três sequências 1-2-3, 4-5-6 e 7-8-9 no MESMO naipe + 1 grupo e 1 par quaisquer.',
    keyRulesPt: [
      'Proteja rigorosamente as peças 1..9 do naipe principal!',
      'Cuidado para não usar uma peça de 456 que quebre sua reta 123+456+789.',
      'Pode chamar Chi para fechar os blocos faltantes da reta (123, 456 ou 789).',
    ],
    acceptedYakuIds: ['iittsu'],
    exampleNotation: '123s456s789s345m88p',
  },
  {
    id: 'sanshoku_doujun',
    nameJp: 'Sanshoku Doujun',
    namePt: 'Mesma Sequência nos 3 Naipes',
    hanText: '2 Han Fechada / 1 Han Aberta',
    difficulty: 'Intermediário',
    allowOpen: true,
    maxTurns: 22,
    summaryPt: 'Forme exatamente a mesma sequência numérica em Manzu, Pinzu e Souzu (ex: 345m + 345p + 345s).',
    keyRulesPt: [
      'Identifique qual trio numérico (ex: 2-3-4 ou 4-5-6) está mais avançado nos 3 naipes.',
      'Não quebre nenhuma das 3 sequências irmãs por engano!',
      'Pode chamar Chi para completar uma das sequências nos 3 naipes.',
    ],
    acceptedYakuIds: ['sanshoku_doujun'],
    exampleNotation: '345m345p345s678p22s',
  },
  {
    id: 'iipeikou',
    nameJp: 'Iipeikou',
    namePt: 'Sequência Dupla Idêntica',
    hanText: '1 Han (Só Fechada)',
    difficulty: 'Intermediário',
    allowOpen: false,
    maxTurns: 20,
    summaryPt: 'Monte duas sequências exatamente iguais no mesmo naipe (ex: 223344m) com a mão totalmente fechada.',
    keyRulesPt: [
      'Mantenha a mão FECHADA (abrir anula Iipeikou!).',
      'Guarde pares consecutivos como 2233 ou 3445 para evoluir para 223344.',
      'Ótimo combo com Pinfu e Tanyao!',
    ],
    acceptedYakuIds: ['iipeikou', 'ryanpeikou'],
    exampleNotation: '223344m567p678s99p',
  },
  {
    id: 'chanta',
    nameJp: 'Chanta',
    namePt: 'Terminal ou Honra em Todos os Blocos',
    hanText: '2 Han Fechada / 1 Han Aberta',
    difficulty: 'Avançado',
    allowOpen: true,
    maxTurns: 22,
    summaryPt: 'TODOS os 4 grupos e o par precisam conter 1, 9 ou Honra (com pelo menos 1 sequência: 123 ou 789).',
    keyRulesPt: [
      'Peças centrais 4, 5 e 6 NUNCA cabem no Chanta — descarte-as primeiro!',
      'Só monte sequências 1-2-3 e 7-8-9, trincas de 1/9/Honras e par de 1/9/Honra.',
      'Se tirar todas as honras e ficar só com 1 e 9, vira Junchan (ainda mais caro!).',
    ],
    acceptedYakuIds: ['chanta', 'junchan'],
    exampleNotation: '123m789p123s666z99m',
  },
  {
    id: 'sanankou',
    nameJp: 'Sanankou',
    namePt: 'Três Trincas Fechadas',
    hanText: '2 Han (Apenas 3 trincas fechadas)',
    difficulty: 'Avançado',
    allowOpen: true,
    maxTurns: 24,
    summaryPt: 'Forme 3 trincas FECHADAS na sua mão (sem dar Pon nelas!). O 4º grupo pode ser sequência ou até aberto.',
    keyRulesPt: [
      'NÃO dê Pon nos seus pares que precisam virar trincas fechadas!',
      'Cuidado: completar a 3ª trinca por RON conta como trinca aberta (não dá Sanankou) — prefira vencer por TSUMO ou esperar no 4º grupo/par!',
      'Você pode chamar Chi no 4º grupo se já tiver 3 trincas fechadas.',
    ],
    acceptedYakuIds: ['sanankou', 'suuankou'],
    exampleNotation: '222m555p999s345m77p',
  },
  {
    id: 'chinitsu',
    nameJp: 'Chinitsu',
    namePt: 'Naipe Puro (Apenas 1 Naipe)',
    hanText: '6 Han Fechada / 5 Han Aberta',
    difficulty: 'Avançado',
    allowOpen: true,
    maxTurns: 24,
    summaryPt: 'Todas as 14 peças do MESMO naipe numérico (sem honras!). Mangan garantido aberto, Haneman+ fechado!',
    keyRulesPt: [
      'Descarte TODAS as honras e peças dos outros 2 naipes.',
      'Treine enxergar múltiplas esperas dentro do naipe puro!',
      'Pode chamar Chi e Pon do seu naipe — mesmo aberto já vale 5 Han (Mangan!).',
    ],
    acceptedYakuIds: ['chinitsu', 'chuuren'],
    exampleNotation: '123m234m456m789m55m',
  },
];

export interface MissionMeld {
  type: 'chi' | 'pon';
  tiles: TileInstance[];
  open: boolean;
}

export interface MissionCallOption {
  type: 'ron' | 'pon' | 'chi';
  tile: TileInstance;
  consumeUids?: number[];
  label: string;
}

export interface MissionCheckItem {
  label: string;
  done: boolean;
  warn?: boolean;
}

export interface MissionCoachAnalysis {
  progressPct: number;
  shanten: number;
  headlinePt: string;
  tipPt: string;
  recommendedDiscard: TileId | null;
  offendingTiles: TileId[]; // peças que violam ou atrapalham o Yaku alvo (ex: 1/9/honra no Tanyao!)
  checklist: MissionCheckItem[];
  waits: TileId[];
}

export interface YakuMissionState {
  mission: YakuMissionDefinition;
  targetSuit: number; // 0 (m), 9 (p), 18 (s) — usado para Honitsu, Chinitsu, Iittsu
  targetSanshokuNum: number; // 1..7 — usado para Sanshoku Doujun
  seatWind: TileId;
  roundWind: TileId;
  doraIndicator: TileInstance;
  wall: TileInstance[];
  hand: TileInstance[];
  drawnTile: TileInstance | null;
  melds: MissionMeld[];
  discards: TileInstance[];
  tableDiscards: TileInstance[]; // descartes simulados da mesa
  pendingTableTile: TileInstance | null;
  availableCalls: MissionCallOption[];
  turn: number;
  maxTurns: number;
  phase: 'player_discard' | 'table_offer' | 'won' | 'failed';
  lastNotice: string;
  wrongYakuWarning: string | null; // se completou a mão SEM o yaku alvo!
  winResult: ScoreResult | null;
  winTile: TileInstance | null;
  winWasTsumo: boolean;
}

function takeMatching(wall: TileInstance[], predicate: (t: TileInstance) => boolean): TileInstance | null {
  const idx = wall.findIndex(predicate);
  if (idx === -1) return null;
  return wall.splice(idx, 1)[0];
}

function buildSeededHand(
  missionId: YakuMissionId,
  wall: TileInstance[],
  targetSuit: number,
  targetSanshokuNum: number
): TileInstance[] {
  const hand: TileInstance[] = [];
  const grab = (tile: TileId): boolean => {
    const inst = takeMatching(wall, (x) => x.tile === tile);
    if (inst) {
      hand.push(inst);
      return true;
    }
    return false;
  };
  const grabPred = (pred: (x: TileInstance) => boolean): boolean => {
    const inst = takeMatching(wall, pred);
    if (inst) {
      hand.push(inst);
      return true;
    }
    return false;
  };

  if (missionId === 'tanyao') {
    // 9 simples conectados + 4 peças com 2-3 terminais/honras para o jogador limpar!
    for (let i = 0; i < 3; i++) {
      const s = [0, 9, 18][i];
      const n = 2 + Math.floor(Math.random() * 4);
      grab(s + n);
      grab(s + n + 1);
      if (i < 2) grab(s + n + 2);
    }
    grabPred((x) => isTerminalOrHonor(x.tile));
    grabPred((x) => isTerminalOrHonor(x.tile));
    grabPred((x) => isSimple(x.tile));
  } else if (missionId === 'pinfu') {
    // 3 proto-sequências + 1 par neutro + 1 trinca/honra armadilha para corrigir!
    const s1 = 0, s2 = 9, s3 = 18;
    grab(s1 + 1); grab(s1 + 2); grab(s1 + 3);
    grab(s2 + 4); grab(s2 + 5);
    grab(s3 + 2); grab(s3 + 3);
    const pairTile = s2 + 1; // 2p (neutro)
    grab(pairTile); grab(pairTile);
    grab(s1 + 6); grab(s1 + 7);
    grab(HAKU_DRAGON); // peça armadilha para descartar
  } else if (missionId === 'yakuhai') {
    // Par de um dragão + par do vento da rodada + 2 blocos
    const dragon = [HAKU_DRAGON, HATSU_DRAGON, CHUN_DRAGON][Math.floor(Math.random() * 3)];
    grab(dragon); grab(dragon);
    grab(EAST_WIND); grab(EAST_WIND);
    grab(1); grab(2); grab(3);
    grab(12); grab(13);
    grab(20); grab(21);
  } else if (missionId === 'chiitoitsu') {
    // 4 pares iniciais + 5 peças soltas
    const chosen: TileId[] = [];
    while (chosen.length < 4) {
      const t = Math.floor(Math.random() * 34);
      if (!chosen.includes(t)) {
        chosen.push(t);
        grab(t); grab(t);
      }
    }
    // Mais 1 peça igual a um dos pares (armadilha de 3 cópias!) + 4 soltas
    grab(chosen[0]);
  } else if (missionId === 'toitoi') {
    // 1 trinca + 3 pares + peças soltas
    const baseTiles = [2, 13, 24, CHUN_DRAGON];
    grab(baseTiles[0]); grab(baseTiles[0]); grab(baseTiles[0]);
    for (let i = 1; i < baseTiles.length; i++) {
      grab(baseTiles[i]); grab(baseTiles[i]);
    }
  } else if (missionId === 'honitsu') {
    // 7 peças do naipe alvo + 3 honras + 3 intrusas de outros naipes
    for (let k = 0; k < 7; k++) {
      grabPred((x) => x.tile >= targetSuit && x.tile < targetSuit + 9);
    }
    const h1 = [EAST_WIND, HAKU_DRAGON, HATSU_DRAGON, CHUN_DRAGON][Math.floor(Math.random() * 4)];
    grab(h1); grab(h1);
    grabPred((x) => isHonor(x.tile));
    for (let k = 0; k < 3; k++) {
      grabPred((x) => !isHonor(x.tile) && (x.tile < targetSuit || x.tile >= targetSuit + 9));
    }
  } else if (missionId === 'chinitsu') {
    // 9 peças do naipe alvo + 4 intrusas para limpar
    for (let k = 0; k < 9; k++) {
      grabPred((x) => x.tile >= targetSuit && x.tile < targetSuit + 9);
    }
    for (let k = 0; k < 4; k++) {
      grabPred((x) => x.tile < targetSuit || x.tile >= targetSuit + 9);
    }
  } else if (missionId === 'iittsu') {
    // 7 peças distribuídas em 1..9 do naipe alvo + 1 par + peças extras
    const keyNums = [0, 1, 2, 3, 4, 6, 8];
    for (const k of keyNums) grab(targetSuit + k);
    const otherSuit = (targetSuit + 9) % 27;
    grab(otherSuit + 3); grab(otherSuit + 3);
    grab(otherSuit + 5); grab(otherSuit + 6);
  } else if (missionId === 'sanshoku_doujun') {
    // Sequência completa em 1 naipe + 2 peças em cada um dos outros 2 naipes!
    const n = targetSanshokuNum - 1; // 0..6
    grab(0 + n); grab(0 + n + 1); grab(0 + n + 2);
    grab(9 + n); grab(9 + n + 1);
    grab(18 + n + 1); grab(18 + n + 2);
    grab(9 + 7); grab(9 + 7); // par
    grab(18 + 0); grab(18 + 1);
  } else if (missionId === 'iipeikou') {
    // 22334 no naipe alvo + 2 blocos limpos + par
    const start = 1 + Math.floor(Math.random() * 4);
    grab(targetSuit + start); grab(targetSuit + start);
    grab(targetSuit + start + 1); grab(targetSuit + start + 1);
    grab(targetSuit + start + 2);
    const o1 = (targetSuit + 9) % 27;
    const o2 = (targetSuit + 18) % 27;
    grab(o1 + 2); grab(o1 + 3); grab(o1 + 4);
    grab(o2 + 5); grab(o2 + 6);
    grab(o2 + 1); grab(o2 + 1);
  } else if (missionId === 'chanta') {
    // 123 + 789 + par de honra + par de terminal + 2 peças centrais (4/5/6) armadilha!
    grab(0); grab(1); grab(2);
    grab(15); grab(16); grab(17);
    grab(HATSU_DRAGON); grab(HATSU_DRAGON);
    grab(18); grab(19);
    grab(8); grab(8);
    grab(4); // 5m armadilha (não cabe em chanta!)
  } else if (missionId === 'sanankou') {
    // 1 trinca fechada + 3 pares + 1 sequência parcial
    grab(1); grab(1); grab(1);
    grab(13); grab(13);
    grab(25); grab(25);
    grab(CHUN_DRAGON); grab(CHUN_DRAGON);
    grab(4); grab(5);
  }

  // Completa até 13 peças
  while (hand.length < 13 && wall.length > 0) {
    hand.push(wall.shift()!);
  }
  return sortTileInstances(hand);
}

/**
 * Reorganiza ligeiramente a muralha para garantir que peças relevantes para o Yaku alvo
 * tenham frequência saudável dentro dos 18-24 turnos (sem tirar o desafio de escolher descartes!).
 */
function prepareTrainingWall(
  missionId: YakuMissionId,
  wall: TileInstance[],
  targetSuit: number,
  targetSanshokuNum: number
): TileInstance[] {
  const isHelpful = (t: TileId): boolean => {
    if (missionId === 'tanyao') return isSimple(t);
    if (missionId === 'honitsu') return (t >= targetSuit && t < targetSuit + 9) || isHonor(t);
    if (missionId === 'chinitsu') return t >= targetSuit && t < targetSuit + 9;
    if (missionId === 'iittsu') return t >= targetSuit && t < targetSuit + 9;
    if (missionId === 'chanta') return isTerminalOrHonor(t) || tileNumber(t) <= 3 || tileNumber(t) >= 7;
    if (missionId === 'sanshoku_doujun') {
      if (isHonor(t)) return false;
      const n = tileNumber(t);
      return n >= targetSanshokuNum && n <= targetSanshokuNum + 2;
    }
    return true;
  };

  // Mistura justa: ~65% chance de puxar peça da zona útil no começo, mantendo aleatoriedade real!
  const helpful = wall.filter((w) => isHelpful(w.tile));
  const others = wall.filter((w) => !isHelpful(w.tile));
  const mixed: TileInstance[] = [];
  while (helpful.length > 0 || others.length > 0) {
    if (helpful.length > 0 && (others.length === 0 || Math.random() < 0.68)) {
      mixed.push(helpful.shift()!);
    } else if (others.length > 0) {
      mixed.push(others.shift()!);
    }
  }
  return mixed;
}

export function createYakuMission(missionId: YakuMissionId): YakuMissionState {
  const mission = YAKU_MISSIONS.find((m) => m.id === missionId) ?? YAKU_MISSIONS[0];
  const wall = createShuffledWall(true);
  const doraIndicator = wall.pop()!;
  const targetSuit = [0, 9, 18][Math.floor(Math.random() * 3)];
  const targetSanshokuNum = 2 + Math.floor(Math.random() * 5); // 2..6

  const hand = buildSeededHand(missionId, wall, targetSuit, targetSanshokuNum);
  const tunedWall = prepareTrainingWall(missionId, wall, targetSuit, targetSanshokuNum);
  const firstDraw = tunedWall.shift()!;

  return {
    mission,
    targetSuit,
    targetSanshokuNum,
    seatWind: SOUTH_WIND,
    roundWind: EAST_WIND,
    doraIndicator,
    wall: tunedWall,
    hand,
    drawnTile: firstDraw,
    melds: [],
    discards: [],
    tableDiscards: [],
    pendingTableTile: null,
    availableCalls: [],
    turn: 1,
    maxTurns: mission.maxTurns,
    phase: 'player_discard',
    lastNotice: `Missão iniciada: construa e vença com ${mission.nameJp} (${mission.namePt}) em até ${mission.maxTurns} turnos!`,
    wrongYakuWarning: null,
    winResult: null,
    winTile: null,
    winWasTsumo: false,
  };
}

function toEngineMelds(melds: MissionMeld[]): Meld[] {
  return melds.map((m) => ({
    type: m.type,
    tiles: m.tiles.map((t) => t.tile),
    open: m.open,
  }));
}

function evaluateMissionHand(
  state: YakuMissionState,
  winTile: TileInstance,
  isTsumo: boolean
): ScoreResult {
  const closed = isTsumo
    ? [...state.hand, ...(state.drawnTile ? [state.drawnTile] : [])]
    : [...state.hand, winTile];
  const doraTarget = getDoraFromIndicator(state.doraIndicator.tile);
  const all = [...closed, ...state.melds.flatMap((m) => m.tiles)];
  const doraCount = all.filter((x) => x.tile === doraTarget).length;
  const akaDoraCount = all.filter((x) => x.isRed).length;

  return evaluateWinningHand({
    closedTiles: closed.map((t) => t.tile),
    melds: toEngineMelds(state.melds),
    winTile: winTile.tile,
    isTsumo,
    seatWind: state.seatWind,
    roundWind: state.roundWind,
    doraCount,
    akaDoraCount,
  });
}

export function canDeclareMissionTsumo(state: YakuMissionState): {
  canComplete: boolean;
  hasTargetYaku: boolean;
  result: ScoreResult | null;
} {
  if (state.phase !== 'player_discard' || !state.drawnTile) {
    return { canComplete: false, hasTargetYaku: false, result: null };
  }
  const closed = [...state.hand, state.drawnTile];
  const sh = calculateShanten(countsFromInstances(closed), state.melds.length).shanten;
  if (sh !== -1) return { canComplete: false, hasTargetYaku: false, result: null };

  const res = evaluateMissionHand(state, state.drawnTile, true);
  const hasTarget = res.valid && res.yakus.some((y) => state.mission.acceptedYakuIds.includes(y.id));
  return { canComplete: true, hasTargetYaku: hasTarget, result: res };
}

/**
 * Analisa o estado atual da mão em relação ao Yaku Alvo da Missão e gera dicas + peças intrusas!
 */
export function analyzeMissionProgress(state: YakuMissionState): MissionCoachAnalysis {
  const closed = state.drawnTile ? [...state.hand, state.drawnTile] : [...state.hand];
  const closedIds = closed.map((t) => t.tile);
  const allIds = [...closedIds, ...state.melds.flatMap((m) => m.tiles.map((t) => t.tile))];
  const counts = countsFromTiles(closedIds);
  const allCounts = countsFromTiles(allIds);
  const shRes = calculateShanten(counts, state.melds.length);
  const waits =
    shRes.shanten === 0 && !state.drawnTile
      ? getWinningTiles(counts, state.melds.length)
      : [];

  const offending: TileId[] = [];
  const checklist: MissionCheckItem[] = [];
  let headlinePt = '';
  let tipPt = '';
  let progressPct = 20;
  let recommendedDiscard: TileId | null = null;

  const isOpen = state.melds.some((m) => m.open);
  const missionId = state.mission.id;

  // Recomenda descarte padrão de eficiência como fallback
  const effOpts =
    closedIds.length === 14 - 3 * state.melds.length
      ? analyzeDiscards(counts, counts, state.melds.length, false)
      : [];

  if (missionId === 'tanyao') {
    const nonSimples = closedIds.filter((t) => !isSimple(t));
    offending.push(...Array.from(new Set(nonSimples)));
    const allClean = allIds.every(isSimple);
    checklist.push(
      { label: 'Zero peças 1, 9 ou Honras', done: allClean, warn: !allClean },
      { label: `Distância até Tenpai: ${shRes.shanten <= 0 ? 'TENPAI!' : `${shRes.shanten}-shanten`}`, done: shRes.shanten <= 0 }
    );
    progressPct = Math.min(95, (allClean ? 50 : Math.max(10, 50 - nonSimples.length * 12)) + Math.max(0, 45 - shRes.shanten * 15));
    recommendedDiscard = nonSimples[0] ?? effOpts[0]?.discard ?? null;
    headlinePt = allClean ? 'Mão 100% limpa para Tanyao!' : `Remova ${nonSimples.length} peça(s) não-simples (1/9/Honra).`;
    tipPt = allClean
      ? 'Agora maximize eficiência (ou chame Chi/Pon em peças de 2 a 8) até fechar!'
      : `Corte ${tileToShortLabel(nonSimples[0])} primeiro — qualquer 1, 9 ou Honra anula o Tanyao!`;
  } else if (missionId === 'pinfu') {
    const yakuhaiTiles = closedIds.filter((t) => isDragon(t) || t === state.roundWind || t === state.seatWind);
    const triplets = Array.from(new Set(closedIds)).filter((t) => counts[t] >= 3);
    offending.push(...Array.from(new Set([...yakuhaiTiles, ...triplets])));
    checklist.push(
      { label: 'Mão fechada (Menzen)', done: !isOpen },
      { label: 'Sem trincas (foco em sequências)', done: triplets.length === 0, warn: triplets.length > 0 },
      { label: 'Sem Honras de valor (Dragões/Leste/Sul)', done: yakuhaiTiles.length === 0, warn: yakuhaiTiles.length > 0 },
      { label: `Shanten padrão: ${shRes.standard <= 0 ? 'TENPAI!' : `${shRes.standard}-shanten`}`, done: shRes.standard <= 0 }
    );
    progressPct = Math.min(95, (triplets.length === 0 ? 25 : 10) + (yakuhaiTiles.length === 0 ? 25 : 10) + Math.max(0, 45 - shRes.standard * 14));
    recommendedDiscard = yakuhaiTiles[0] ?? triplets[0] ?? effOpts[0]?.discard ?? null;
    headlinePt = `Construindo Pinfu (${shRes.standard <= 0 ? 'Tenpai!' : `${shRes.standard}-shanten`})`;
    tipPt = yakuhaiTiles.length > 0
      ? `Descarte ${tileToShortLabel(yakuhaiTiles[0])}: par de Dragão ou Vento de valor anula Pinfu!`
      : triplets.length > 0
        ? `Evite trinca de ${tileToShortLabel(triplets[0])} — Pinfu exige 4 sequências!`
        : 'Busque chegar em Tenpai com espera Ryanmen (dois lados, ex: 45 esperando 3 ou 6).';
  } else if (missionId === 'yakuhai') {
    const isYakuhaiTile = (t: TileId) => isDragon(t) || t === state.roundWind || t === state.seatWind;
    const hasYakuhaiTriplet =
      state.melds.some((m) => m.type === 'pon' && isYakuhaiTile(m.tiles[0].tile)) ||
      Array.from(new Set(closedIds)).some((t) => isYakuhaiTile(t) && counts[t] >= 3);
    const yakuhaiPairs = Array.from(new Set(closedIds)).filter((t) => isYakuhaiTile(t) && counts[t] === 2);
    checklist.push(
      { label: 'Trinca de Yakuhai (Dragão / Leste / Sul)', done: hasYakuhaiTriplet },
      { label: `Pares de Yakuhai na mão: ${yakuhaiPairs.length}`, done: hasYakuhaiTriplet || yakuhaiPairs.length > 0 },
      { label: `Progresso da mão: ${shRes.shanten <= 0 ? 'TENPAI!' : `${shRes.shanten}-shanten`}`, done: shRes.shanten <= 0 }
    );
    progressPct = Math.min(95, (hasYakuhaiTriplet ? 50 : yakuhaiPairs.length > 0 ? 28 : 10) + Math.max(0, 45 - shRes.shanten * 14));
    // Não recomendar cortar par/trinca de yakuhai!
    const safeOpt = effOpts.find((o) => !(isYakuhaiTile(o.discard) && counts[o.discard] >= 2));
    recommendedDiscard = safeOpt?.discard ?? effOpts[0]?.discard ?? null;
    headlinePt = hasYakuhaiTriplet ? 'Yakuhai garantido! Agora feche a mão!' : 'Segure seus pares de Dragão / Leste / Sul para dar Pon!';
    tipPt = hasYakuhaiTriplet
      ? 'Você já garantiu o Yaku! Pode chamar Chi/Pon à vontade para finalizar rápido.'
      : yakuhaiPairs.length > 0
        ? `Fique atento aos descartes da mesa para chamar PON em ${yakuhaiPairs.map(tileToShortLabel).join(' ou ')}!`
        : 'Guarde Dragões, Vento Leste ou Vento Sul que comprar para tentar formar par/trinca.';
  } else if (missionId === 'chiitoitsu') {
    let pairs = 0;
    const triplesOrMore: TileId[] = [];
    const singles: TileId[] = [];
    for (let t = 0; t < 34; t++) {
      if (counts[t] >= 2) pairs++;
      if (counts[t] >= 3) triplesOrMore.push(t);
      if (counts[t] === 1) singles.push(t);
    }
    offending.push(...triplesOrMore);
    checklist.push(
      { label: `Pares distintos: ${pairs} / 7`, done: pairs >= 6 },
      { label: 'Sem 3+ cópias iguais (não valem como 2 pares!)', done: triplesOrMore.length === 0, warn: triplesOrMore.length > 0 }
    );
    progressPct = Math.min(95, Math.round((pairs / 7) * 95));
    recommendedDiscard = triplesOrMore[0] ?? singles.find((t) => !isHonor(t) && !isTerminal(t)) ?? singles[0] ?? null;
    headlinePt = `Chiitoitsu: ${pairs} de 7 pares (${shRes.chiitoitsu <= 0 ? 'TENPAI!' : `${shRes.chiitoitsu}-shanten`})`;
    tipPt = triplesOrMore.length > 0
      ? `Corte a cópia extra de ${tileToShortLabel(triplesOrMore[0])}! No Chiitoitsu, 4 peças iguais NÃO contam como 2 pares.`
      : 'Mantenha seus pares intactos e troque as peças soltas (cortando peças centrais 4/5/6 antes de honras/terminais).';
  } else if (missionId === 'toitoi') {
    const openPons = state.melds.filter((m) => m.type === 'pon').length;
    const closedTrips = Array.from(new Set(closedIds)).filter((t) => counts[t] >= 3).length;
    const pairs = Array.from(new Set(closedIds)).filter((t) => counts[t] === 2).length;
    const singles = Array.from(new Set(closedIds)).filter((t) => counts[t] === 1);
    const totalTrips = openPons + closedTrips;
    checklist.push(
      { label: `Trincas prontas: ${totalTrips} / 4`, done: totalTrips >= 4 },
      { label: `Pares prontos para dar Pon: ${pairs}`, done: totalTrips + pairs >= 5 },
      { label: 'Sem Chi (sequências anulam Toitoi!)', done: state.melds.every((m) => m.type === 'pon'), warn: state.melds.some((m) => m.type === 'chi') }
    );
    progressPct = Math.min(95, totalTrips * 20 + Math.min(pairs, 4 - totalTrips + 1) * 8);
    recommendedDiscard = singles[0] ?? null;
    headlinePt = `Toitoi: ${totalTrips} trincas e ${pairs} pares`;
    tipPt = singles.length > 0
      ? `Descarte peças soltas (${tileToShortLabel(singles[0])}) e chame PON assim que aparecer um par na mesa!`
      : 'Excelente! Fique pronto para dar Pon ou fechar por Tsumo/Ron!';
  } else if (missionId === 'honitsu' || missionId === 'chinitsu') {
    // Determina melhor naipe (m, p ou s) dinamicamente
    const suitCounts = [0, 9, 18].map((base) => {
      let sum = 0;
      for (let t = base; t < base + 9; t++) sum += allCounts[t];
      return { base, sum };
    });
    suitCounts.sort((a, b) => b.sum - a.sum);
    const bestBase = suitCounts[0].base;
    const suitName = bestBase === 0 ? 'Manzu (m)' : bestBase === 9 ? 'Pinzu (p)' : 'Souzu (s)';
    const isAllowed = (t: TileId) =>
      (t >= bestBase && t < bestBase + 9) || (missionId === 'honitsu' && isHonor(t));
    const intruders = closedIds.filter((t) => !isAllowed(t));
    offending.push(...Array.from(new Set(intruders)));
    const allPure = allIds.every(isAllowed);
    checklist.push(
      { label: `Naipe foco: ${suitName} (${suitCounts[0].sum} peças)`, done: suitCounts[0].sum >= 9 },
      {
        label: missionId === 'honitsu' ? 'Zero peças dos outros 2 naipes' : 'Zero honras e outros naipes',
        done: allPure,
        warn: !allPure,
      },
      { label: `Distância: ${shRes.shanten <= 0 ? 'TENPAI!' : `${shRes.shanten}-shanten`}`, done: shRes.shanten <= 0 }
    );
    progressPct = Math.min(95, (allPure ? 50 : Math.max(10, 50 - intruders.length * 10)) + Math.max(0, 45 - shRes.shanten * 14));
    recommendedDiscard = intruders[0] ?? effOpts[0]?.discard ?? null;
    headlinePt = allPure ? `Mão 100% pura em ${suitName}!` : `Limpe ${intruders.length} peça(s) fora de ${suitName}.`;
    tipPt = intruders.length > 0
      ? `Descarte ${tileToShortLabel(intruders[0])} imediatamente para purificar sua mão de ${missionId === 'honitsu' ? 'Honitsu' : 'Chinitsu'}!`
      : 'Agora só falta encaixar as sequências/trincas! Pode chamar Chi ou Pon dentro do naipe!';
  } else if (missionId === 'iittsu') {
    const base = state.targetSuit;
    const suitName = base === 0 ? 'Manzu' : base === 9 ? 'Pinzu' : 'Souzu';
    const has123 = allCounts[base] > 0 && allCounts[base + 1] > 0 && allCounts[base + 2] > 0;
    const has456 = allCounts[base + 3] > 0 && allCounts[base + 4] > 0 && allCounts[base + 5] > 0;
    const has789 = allCounts[base + 6] > 0 && allCounts[base + 7] > 0 && allCounts[base + 8] > 0;
    let presentCount = 0;
    for (let k = 0; k < 9; k++) if (allCounts[base + k] > 0) presentCount++;
    checklist.push(
      { label: `Bloco 1-2-3 de ${suitName}`, done: has123 },
      { label: `Bloco 4-5-6 de ${suitName}`, done: has456 },
      { label: `Bloco 7-8-9 de ${suitName}`, done: has789 },
      { label: `Progresso geral: ${shRes.shanten <= 0 ? 'TENPAI!' : `${shRes.shanten}-shanten`}`, done: shRes.shanten <= 0 }
    );
    progressPct = Math.min(95, Math.round((presentCount / 9) * 60) + Math.max(0, 35 - shRes.shanten * 10));
    const safeOpt = effOpts.find((o) => {
      const inTarget = o.discard >= base && o.discard < base + 9;
      return !inTarget || counts[o.discard] >= 2;
    });
    recommendedDiscard = safeOpt?.discard ?? effOpts[0]?.discard ?? null;
    headlinePt = `Iittsu em ${suitName}: ${presentCount}/9 números presentes`;
    tipPt = `Proteja cada peça de 1 a 9 de ${suitName} (especialmente cópias únicas!). Chame Chi para fechar 123, 456 ou 789!`;
  } else if (missionId === 'sanshoku_doujun') {
    const n = state.targetSanshokuNum - 1;
    const labelRange = `${n + 1}-${n + 2}-${n + 3}`;
    const hasM = allCounts[0 + n] > 0 && allCounts[0 + n + 1] > 0 && allCounts[0 + n + 2] > 0;
    const hasP = allCounts[9 + n] > 0 && allCounts[9 + n + 1] > 0 && allCounts[9 + n + 2] > 0;
    const hasS = allCounts[18 + n] > 0 && allCounts[18 + n + 1] > 0 && allCounts[18 + n + 2] > 0;
    const hits = (hasM ? 1 : 0) + (hasP ? 1 : 0) + (hasS ? 1 : 0);
    checklist.push(
      { label: `${labelRange} de Manzu`, done: hasM },
      { label: `${labelRange} de Pinzu`, done: hasP },
      { label: `${labelRange} de Souzu`, done: hasS },
      { label: `Progresso geral: ${shRes.shanten <= 0 ? 'TENPAI!' : `${shRes.shanten}-shanten`}`, done: shRes.shanten <= 0 }
    );
    progressPct = Math.min(95, hits * 22 + Math.max(0, 30 - shRes.shanten * 10));
    const isProtected = (t: TileId) => {
      if (isHonor(t)) return false;
      const num = tileNumber(t);
      return num >= n + 1 && num <= n + 3 && counts[t] === 1;
    };
    const safeOpt = effOpts.find((o) => !isProtected(o.discard));
    recommendedDiscard = safeOpt?.discard ?? effOpts[0]?.discard ?? null;
    headlinePt = `Sanshoku ${labelRange}: ${hits}/3 naipes prontos`;
    tipPt = `Mantenha o foco na sequência ${labelRange} em Manzu, Pinzu e Souzu! Chame Chi se ajudar a completar um dos 3 naipes.`;
  } else if (missionId === 'chanta') {
    const midTiles = closedIds.filter((t) => !isHonor(t) && tileNumber(t) >= 4 && tileNumber(t) <= 6);
    offending.push(...Array.from(new Set(midTiles)));
    const allOk = allIds.every((t) => isHonor(t) || tileNumber(t) <= 3 || tileNumber(t) >= 7);
    checklist.push(
      { label: 'Zero peças centrais (4, 5 e 6)', done: allOk, warn: !allOk },
      { label: `Distância: ${shRes.shanten <= 0 ? 'TENPAI!' : `${shRes.shanten}-shanten`}`, done: shRes.shanten <= 0 }
    );
    progressPct = Math.min(95, (allOk ? 50 : Math.max(10, 50 - midTiles.length * 14)) + Math.max(0, 45 - shRes.shanten * 14));
    recommendedDiscard = midTiles[0] ?? effOpts[0]?.discard ?? null;
    headlinePt = allOk ? 'Sem peças 4/5/6! Foque em 123, 789 e trincas de 1/9/Honras.' : `Remova ${midTiles.length} peça(s) central(is) 4/5/6!`;
    tipPt = midTiles.length > 0
      ? `Descarte ${tileToShortLabel(midTiles[0])}: números 4, 5 e 6 nunca podem fazer parte de Chanta!`
      : 'Lembre-se: o par também precisa ser 1, 9 ou Honra, e precisa ter pelo menos 1 sequência (123 ou 789).';
  } else if (missionId === 'iipeikou') {
    // Detecta se já tem alguma sequência dupla 223344
    let hasDoubleSeq = false;
    for (const base of [0, 9, 18]) {
      for (let k = 0; k <= 6; k++) {
        if (counts[base + k] >= 2 && counts[base + k + 1] >= 2 && counts[base + k + 2] >= 2) {
          hasDoubleSeq = true;
        }
      }
    }
    checklist.push(
      { label: 'Mão 100% fechada (Menzen)', done: !isOpen },
      { label: 'Duas sequências idênticas (ex: 223344)', done: hasDoubleSeq },
      { label: `Shanten: ${shRes.standard <= 0 ? 'TENPAI!' : `${shRes.standard}-shanten`}`, done: shRes.standard <= 0 }
    );
    progressPct = Math.min(95, (hasDoubleSeq ? 55 : 22) + Math.max(0, 40 - shRes.standard * 12));
    recommendedDiscard = effOpts[0]?.discard ?? null;
    headlinePt = hasDoubleSeq ? 'Sequência dupla formada! Feche o resto da mão!' : 'Construa duas sequências iguais no mesmo naipe (ex: 223344)';
    tipPt = hasDoubleSeq
      ? 'Não quebre suas duas sequências idênticas — complete os outros 2 grupos e o par!'
      : 'Segure pares vizinhos (ex: 2233 ou 3345) no mesmo naipe para formar o Iipeikou!';
  } else if (missionId === 'sanankou') {
    const closedTrips = Array.from(new Set(closedIds)).filter((t) => counts[t] >= 3).length;
    const closedPairs = Array.from(new Set(closedIds)).filter((t) => counts[t] === 2).length;
    checklist.push(
      { label: `Trincas FECHADAS na mão: ${closedTrips} / 3`, done: closedTrips >= 3 },
      { label: `Pares candidatos na mão: ${closedPairs}`, done: closedTrips + closedPairs >= 3 },
      { label: `Shanten: ${shRes.standard <= 0 ? 'TENPAI!' : `${shRes.standard}-shanten`}`, done: shRes.standard <= 0 }
    );
    progressPct = Math.min(95, closedTrips * 26 + Math.min(closedPairs, 3 - closedTrips) * 10 + Math.max(0, 20 - shRes.standard * 6));
    const safeOpt = effOpts.find((o) => counts[o.discard] === 1);
    recommendedDiscard = safeOpt?.discard ?? effOpts[0]?.discard ?? null;
    headlinePt = `Sanankou: ${closedTrips}/3 trincas fechadas`;
    tipPt = closedTrips >= 3
      ? 'Você já tem 3 trincas fechadas! Complete o 4º grupo (pode até dar Chi!) e o par!'
      : 'NÃO dê Pon nos pares antes de completar 3 trincas fechadas — espere comprar da muralha!';
  }

  return {
    progressPct,
    shanten: shRes.shanten,
    headlinePt,
    tipPt,
    recommendedDiscard,
    offendingTiles: offending,
    checklist,
    waits,
  };
}

/**
 * Gera uma oferta realista de descarte da mesa após o descarte do jogador
 * (para testar chamadas de Pon, Chi e Ron quando aplicável).
 */
function buildTableOffer(state: YakuMissionState): {
  offeredTile: TileInstance;
  calls: MissionCallOption[];
  wallAfter: TileInstance[];
} | null {
  if (state.wall.length < 2) return null;
  const wallCopy = [...state.wall];
  const counts13 = countsFromInstances(state.hand);
  const sh = calculateShanten(counts13, state.melds.length).shanten;

  // Se estiver em Tenpai, tem chance justa (~35%) de um oponente descartar uma das esperas (se existir na muralha!)
  let offeredTile: TileInstance | null = null;
  if (sh === 0) {
    const waits = getWinningTiles(counts13, state.melds.length);
    if (waits.length > 0 && Math.random() < 0.38) {
      const idx = wallCopy.findIndex((x) => waits.includes(x.tile));
      if (idx !== -1) offeredTile = wallCopy.splice(idx, 1)[0];
    }
  }

  // Se permite abrir (allowOpen) e ainda não pegou, dá uma chance natural (~35%) de sair peça chamável (Pon/Chi)
  if (!offeredTile && state.mission.allowOpen && Math.random() < 0.35) {
    const pairs = Array.from(new Set(state.hand.map((h) => h.tile))).filter((t) => counts13[t] === 2);
    if (pairs.length > 0) {
      const idx = wallCopy.findIndex((x) => pairs.includes(x.tile));
      if (idx !== -1) offeredTile = wallCopy.splice(idx, 1)[0];
    }
  }

  if (!offeredTile) {
    offeredTile = wallCopy.shift()!;
  }

  const calls: MissionCallOption[] = [];

  // 1. Verifica RON
  const testCounts = countsFromInstances([...state.hand, offeredTile]);
  if (calculateShanten(testCounts, state.melds.length).shanten === -1) {
    const score = evaluateMissionHand(state, offeredTile, false);
    const hasTarget = score.valid && score.yakus.some((y) => state.mission.acceptedYakuIds.includes(y.id));
    if (hasTarget) {
      calls.push({
        type: 'ron',
        tile: offeredTile,
        label: `RON! (${state.mission.nameJp} — ${score.totalPoints} pts)`,
      });
    }
  }

  // 2. Verifica PON / CHI (apenas se o Yaku alvo permite abrir!)
  if (state.mission.allowOpen) {
    const matchPon = state.hand.filter((t) => t.tile === offeredTile!.tile);
    if (matchPon.length >= 2) {
      calls.push({
        type: 'pon',
        tile: offeredTile,
        consumeUids: [matchPon[0].uid, matchPon[1].uid],
        label: `PON (${tileToCode(offeredTile.tile)})`,
      });
    }

    // Chi (simula que a peça veio do jogador à esquerda)
    if (!isHonor(offeredTile.tile)) {
      const t = offeredTile.tile;
      const n = tileNumber(t);
      const patterns: Array<[number, number]> = [];
      if (n >= 3) patterns.push([t - 2, t - 1]);
      if (n >= 2 && n <= 8) patterns.push([t - 1, t + 1]);
      if (n <= 7) patterns.push([t + 1, t + 2]);
      for (const [a, b] of patterns) {
        const instA = state.hand.find((x) => x.tile === a);
        const instB = state.hand.find((x) => x.tile === b);
        if (instA && instB) {
          const sorted = [a, b, t].sort((x, y) => x - y);
          calls.push({
            type: 'chi',
            tile: offeredTile,
            consumeUids: [instA.uid, instB.uid],
            label: `CHI (${sorted.map((x) => tileToCode(x)).join('-')})`,
          });
        }
      }
    }
  }

  return { offeredTile, calls, wallAfter: wallCopy };
}

export function missionDiscardTile(state: YakuMissionState, tileUid: number): YakuMissionState {
  if (state.phase !== 'player_discard') return state;

  const handCopy = [...state.hand];
  let discarded: TileInstance | null = null;
  let nextDrawn = state.drawnTile;

  if (nextDrawn && nextDrawn.uid === tileUid) {
    discarded = nextDrawn;
    nextDrawn = null;
  } else {
    const idx = handCopy.findIndex((t) => t.uid === tileUid);
    if (idx === -1) return state;
    discarded = handCopy.splice(idx, 1)[0];
    if (nextDrawn) {
      handCopy.push(nextDrawn);
      nextDrawn = null;
    }
  }

  const nextState: YakuMissionState = {
    ...state,
    hand: sortTileInstances(handCopy),
    drawnTile: null,
    discards: [...state.discards, discarded],
    wrongYakuWarning: null,
  };

  // Verifica se acabaram os turnos
  if (nextState.turn >= nextState.maxTurns || nextState.wall.length === 0) {
    return {
      ...nextState,
      phase: 'failed',
      lastNotice: `Fim dos ${nextState.maxTurns} turnos! Tente novamente aplicando as dicas do Coach de Missão.`,
    };
  }

  // Gera oferta da mesa (para Ron / Pon / Chi)
  const offer = buildTableOffer(nextState);
  if (offer && offer.calls.length > 0) {
    return {
      ...nextState,
      wall: offer.wallAfter,
      pendingTableTile: offer.offeredTile,
      availableCalls: offer.calls,
      phase: 'table_offer',
      lastNotice: `A mesa descartou ${tileToShortLabel(offer.offeredTile.tile)}! Você pode chamar ou passar.`,
    };
  }

  // Nenhuma chamada disponível -> registra descarte da mesa e compra a próxima peça automaticamente!
  const wallNext = offer ? offer.wallAfter : [...nextState.wall];
  const tableDiscardsNext = offer
    ? [...nextState.tableDiscards, offer.offeredTile]
    : nextState.tableDiscards;

  if (wallNext.length === 0) {
    return {
      ...nextState,
      tableDiscards: tableDiscardsNext,
      phase: 'failed',
      lastNotice: 'A muralha esgotou! Tente novamente.',
    };
  }

  const drawn = wallNext.shift()!;
  return {
    ...nextState,
    wall: wallNext,
    tableDiscards: tableDiscardsNext,
    drawnTile: drawn,
    turn: nextState.turn + 1,
    phase: 'player_discard',
    lastNotice: `Turno ${nextState.turn + 1}/${nextState.maxTurns}: você comprou ${tileToShortLabel(drawn.tile)}.`,
  };
}

export function missionRespondOffer(
  state: YakuMissionState,
  choice: MissionCallOption | 'pass'
): YakuMissionState {
  if (state.phase !== 'table_offer' || !state.pendingTableTile) return state;

  if (choice === 'pass') {
    const wallNext = [...state.wall];
    if (wallNext.length === 0 || state.turn >= state.maxTurns) {
      return {
        ...state,
        pendingTableTile: null,
        availableCalls: [],
        tableDiscards: [...state.tableDiscards, state.pendingTableTile],
        phase: 'failed',
        lastNotice: 'Fim dos turnos! Tente novamente.',
      };
    }
    const drawn = wallNext.shift()!;
    return {
      ...state,
      wall: wallNext,
      tableDiscards: [...state.tableDiscards, state.pendingTableTile],
      pendingTableTile: null,
      availableCalls: [],
      drawnTile: drawn,
      turn: state.turn + 1,
      phase: 'player_discard',
      lastNotice: `Passou. Turno ${state.turn + 1}/${state.maxTurns}: comprou ${tileToShortLabel(drawn.tile)}.`,
    };
  }

  if (choice.type === 'ron') {
    const res = evaluateMissionHand(state, choice.tile, false);
    return {
      ...state,
      pendingTableTile: null,
      availableCalls: [],
      phase: 'won',
      winResult: res,
      winTile: choice.tile,
      winWasTsumo: false,
      lastNotice: `MISSÃO CUMPRIDA POR RON! Você completou ${state.mission.nameJp}!`,
    };
  }

  // PON ou CHI
  const consume = choice.consumeUids ?? [];
  const usedTiles = state.hand.filter((t) => consume.includes(t.uid));
  const remainingHand = state.hand.filter((t) => !consume.includes(t.uid));
  const newMeld: MissionMeld = {
    type: choice.type,
    tiles: sortTileInstances([...usedTiles, choice.tile]),
    open: true,
  };

  return {
    ...state,
    hand: remainingHand,
    melds: [...state.melds, newMeld],
    pendingTableTile: null,
    availableCalls: [],
    turn: state.turn + 1,
    phase: 'player_discard',
    lastNotice: `Você chamou ${choice.label}! Agora escolha 1 peça da mão para descartar.`,
  };
}

export function missionDeclareTsumo(state: YakuMissionState): YakuMissionState {
  const check = canDeclareMissionTsumo(state);
  if (!check.canComplete || !check.result || !state.drawnTile) return state;

  if (!check.hasTargetYaku) {
    const got =
      check.result.yakus.length > 0
        ? check.result.yakus.map((y) => y.nameJp).join(', ')
        : 'nenhum Yaku';
    return {
      ...state,
      wrongYakuWarning: `Sua mão completou (com ${got}), mas AINDA NÃO TEM o Yaku alvo "${state.mission.nameJp}"! Descarte uma peça para ajustar a mão e conquistar ${state.mission.nameJp}!`,
    };
  }

  return {
    ...state,
    phase: 'won',
    winResult: check.result,
    winTile: state.drawnTile,
    winWasTsumo: true,
    wrongYakuWarning: null,
    lastNotice: `MISSÃO CUMPRIDA POR TSUMO! Você construiu ${state.mission.nameJp}!`,
  };
}
