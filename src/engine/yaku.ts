import {
  CHUN_DRAGON,
  HAKU_DRAGON,
  HATSU_DRAGON,
  TOTAL_TILE_TYPES,
  YAOCHUU_TILES,
  TileId,
  countsFromTiles,
  isDragon,
  isGreenTile,
  isHonor,
  isSimple,
  isTerminal,
  isTerminalOrHonor,
  isWind,
  tileNumber,
  tileSuit,
} from './tiles';

export type MeldType = 'chi' | 'pon' | 'kan_open' | 'kan_closed';

export interface Meld {
  type: MeldType;
  tiles: TileId[]; // ordenadas (ex: [0,1,2] para chi, [27,27,27] para pon)
  open: boolean;
  calledTile?: TileId;
  fromPlayer?: number;
}

export interface WinContext {
  closedTiles: TileId[]; // 14 - 3*melds.length peças (INCLUINDO a winTile!)
  melds: Meld[];
  winTile: TileId;
  isTsumo: boolean;
  seatWind: TileId; // 27..30
  roundWind: TileId; // 27..30
  isRiichi?: boolean;
  isDoubleRiichi?: boolean;
  isIppatsu?: boolean;
  isHaitei?: boolean; // última compra (Tsumo)
  isHoutei?: boolean; // último descarte (Ron)
  isRinshan?: boolean; // após Kan
  isChankan?: boolean; // roubando Kan
  isTenhou?: boolean;
  isChiihou?: boolean;
  doraCount?: number; // quantidade de Doras já contadas (Dora + Uradora)
  akaDoraCount?: number; // Red 5s
  uraDoraCount?: number;
}

export interface YakuItem {
  id: string;
  nameJp: string;
  namePt: string;
  han: number;
  isYakuman?: boolean;
}

export interface FuDetail {
  label: string;
  fu: number;
}

export interface ScoreResult {
  valid: boolean; // true se tiver pelo menos 1 Yaku (Dora sozinha não conta!)
  isYakuman: boolean;
  yakumanMultiplier: number;
  yakus: YakuItem[];
  yakuHan: number; // han apenas dos yakus
  doraHan: number;
  akaDoraHan: number;
  uraDoraHan: number;
  totalHan: number;
  rawFu: number;
  fu: number; // arredondado (ou 25 no chiitoitsu)
  fuBreakdown: FuDetail[];
  limitName: string; // '', 'Mangan', 'Haneman', 'Baiman', 'Sanbaiman', 'Yakuman', etc.
  basePoints: number;
  totalPoints: number; // pontos ganhos no total (Ron ou soma do Tsumo)
  ronPayment?: number;
  tsumoDealerPay?: number;
  tsumoNonDealerPay?: number;
  waitType?: 'ryanmen' | 'kanchan' | 'penchan' | 'shanpon' | 'tanki' | 'special';
  reasonIfInvalid?: string;
}

interface Group {
  kind: 'shuntsu' | 'koutsu' | 'kantsu';
  tile: TileId; // menor peça da sequência ou peça da trinca/kan
  open: boolean;
}

interface Decomposition {
  pair: TileId;
  groups: Group[]; // 4 grupos
}

function decomposeStandard(closedCounts: number[], openMelds: Meld[]): Decomposition[] {
  const results: Decomposition[] = [];
  const openGroups: Group[] = openMelds.map((m) => ({
    kind:
      m.type === 'chi'
        ? 'shuntsu'
        : m.type === 'pon'
          ? 'koutsu'
          : 'kantsu',
    tile: Math.min(...m.tiles),
    open: m.open,
  }));

  const neededClosedGroups = 4 - openGroups.length;
  const seen = new Set<string>();

  function searchGroups(counts: number[], startIdx: number, built: Group[], pair: TileId) {
    if (built.length === neededClosedGroups) {
      // Verifica se todas as peças foram consumidas
      for (let i = 0; i < TOTAL_TILE_TYPES; i++) {
        if (counts[i] !== 0) return;
      }
      const allGroups = [...openGroups, ...built];
      const key =
        pair +
        '|' +
        built
          .map((g) => `${g.kind}:${g.tile}`)
          .sort()
          .join(',');
      if (!seen.has(key)) {
        seen.add(key);
        results.push({ pair, groups: allGroups });
      }
      return;
    }

    let idx = startIdx;
    while (idx < TOTAL_TILE_TYPES && counts[idx] === 0) idx++;
    if (idx >= TOTAL_TILE_TYPES) return;

    // Tenta Koutsu
    if (counts[idx] >= 3) {
      counts[idx] -= 3;
      built.push({ kind: 'koutsu', tile: idx, open: false });
      searchGroups(counts, idx, built, pair);
      built.pop();
      counts[idx] += 3;
    }

    // Tenta Shuntsu (apenas naipes numéricos e posição <= 7)
    if (
      idx < 27 &&
      tileNumber(idx) <= 7 &&
      counts[idx] >= 1 &&
      counts[idx + 1] >= 1 &&
      counts[idx + 2] >= 1
    ) {
      counts[idx]--;
      counts[idx + 1]--;
      counts[idx + 2]--;
      built.push({ kind: 'shuntsu', tile: idx, open: false });
      searchGroups(counts, idx, built, pair);
      built.pop();
      counts[idx]++;
      counts[idx + 1]++;
      counts[idx + 2]++;
    }
  }

  const c = [...closedCounts];
  for (let p = 0; p < TOTAL_TILE_TYPES; p++) {
    if (c[p] >= 2) {
      c[p] -= 2;
      searchGroups(c, 0, [], p);
      c[p] += 2;
    }
  }

  return results;
}

function isChiitoitsu(closedCounts: number[], melds: Meld[]): boolean {
  if (melds.length > 0) return false;
  let pairs = 0;
  for (let t = 0; t < TOTAL_TILE_TYPES; t++) {
    if (closedCounts[t] === 2) pairs++;
    else if (closedCounts[t] !== 0) return false;
  }
  return pairs === 7;
}

function isKokushi(closedCounts: number[], melds: Meld[]): { valid: boolean; isThirteenWait: boolean; winCheck?: TileId } {
  if (melds.length > 0) return { valid: false, isThirteenWait: false };
  let total = 0;
  let pairTile = -1;
  for (const t of YAOCHUU_TILES) {
    if (closedCounts[t] === 0) return { valid: false, isThirteenWait: false };
    if (closedCounts[t] === 2) pairTile = t;
    total += closedCounts[t];
  }
  return { valid: total === 14 && pairTile >= 0, isThirteenWait: false, winCheck: pairTile };
}

function ceil100(n: number): number {
  return Math.ceil(n / 100) * 100;
}

export function calculatePaymentFromHanFu(
  totalHan: number,
  fu: number,
  isDealer: boolean,
  isTsumo: boolean,
  yakumanMultiplier = 0
): {
  limitName: string;
  basePoints: number;
  totalPoints: number;
  ronPayment?: number;
  tsumoDealerPay?: number;
  tsumoNonDealerPay?: number;
} {
  let basePoints = 0;
  let limitName = '';

  if (yakumanMultiplier > 0) {
    basePoints = 8000 * yakumanMultiplier;
    limitName = yakumanMultiplier === 1 ? 'Yakuman' : `${yakumanMultiplier}x Yakuman`;
  } else if (totalHan >= 13) {
    basePoints = 8000;
    limitName = 'Kazoe Yakuman';
  } else if (totalHan >= 11) {
    basePoints = 6000;
    limitName = 'Sanbaiman';
  } else if (totalHan >= 8) {
    basePoints = 4000;
    limitName = 'Baiman';
  } else if (totalHan >= 6) {
    basePoints = 3000;
    limitName = 'Haneman';
  } else if (
    totalHan >= 5 ||
    (totalHan === 4 && fu >= 40) ||
    (totalHan === 3 && fu >= 70)
  ) {
    basePoints = 2000;
    limitName = 'Mangan';
  } else {
    basePoints = fu * Math.pow(2, totalHan + 2);
    if (basePoints >= 2000) {
      basePoints = 2000;
      limitName = 'Mangan';
    }
  }

  if (isTsumo) {
    if (isDealer) {
      const each = ceil100(basePoints * 2);
      return {
        limitName,
        basePoints,
        totalPoints: each * 3,
        tsumoNonDealerPay: each,
      };
    } else {
      const nonDealerPay = ceil100(basePoints);
      const dealerPay = ceil100(basePoints * 2);
      return {
        limitName,
        basePoints,
        totalPoints: dealerPay + nonDealerPay * 2,
        tsumoDealerPay: dealerPay,
        tsumoNonDealerPay: nonDealerPay,
      };
    }
  } else {
    const ron = ceil100(basePoints * (isDealer ? 6 : 4));
    return {
      limitName,
      basePoints,
      totalPoints: ron,
      ronPayment: ron,
    };
  }
}

export function evaluateWinningHand(ctx: WinContext): ScoreResult {
  const closedCounts = countsFromTiles(ctx.closedTiles);
  const allTiles: TileId[] = [...ctx.closedTiles];
  for (const m of ctx.melds) {
    allTiles.push(...m.tiles);
  }
  const allCounts = countsFromTiles(allTiles);
  const isClosedHand = ctx.melds.every((m) => !m.open); // Ankan mantém mão fechada (Menzen)!
  const isDealer = ctx.seatWind === 27;

  const doraHan = ctx.doraCount ?? 0;
  const akaDoraHan = ctx.akaDoraCount ?? 0;
  const uraDoraHan = ctx.isRiichi ? (ctx.uraDoraCount ?? 0) : 0;

  // 1. Checa Kokushi Musou
  const kokushi = isKokushi(closedCounts, ctx.melds);
  if (kokushi.valid) {
    const yakus: YakuItem[] = [
      {
        id: 'kokushi',
        nameJp: kokushi.winCheck === ctx.winTile ? 'Kokushi Musou 13-Wait' : 'Kokushi Musou',
        namePt: 'Treze Órfãos',
        han: 13,
        isYakuman: true,
      },
    ];
    const pay = calculatePaymentFromHanFu(13, 0, isDealer, ctx.isTsumo, 1);
    return {
      valid: true,
      isYakuman: true,
      yakumanMultiplier: 1,
      yakus,
      yakuHan: 13,
      doraHan: 0,
      akaDoraHan: 0,
      uraDoraHan: 0,
      totalHan: 13,
      rawFu: 0,
      fu: 0,
      fuBreakdown: [{ label: 'Yakuman (Fu não aplicado)', fu: 0 }],
      ...pay,
      waitType: 'special',
    };
  }

  const candidates: ScoreResult[] = [];

  // Funções auxiliares comuns a Chiitoitsu e Standard
  const allSimple = allTiles.every(isSimple);
  const allTerminalOrHonor = allTiles.every(isTerminalOrHonor);
  const allHonors = allTiles.every(isHonor);
  const allTerminals = allTiles.every(isTerminal);
  const allGreen = allTiles.every(isGreenTile);

  const suitsPresent = new Set<string>();
  let hasHonors = false;
  for (const t of allTiles) {
    if (isHonor(t)) hasHonors = true;
    else suitsPresent.add(tileSuit(t));
  }
  const isChinitsu = suitsPresent.size === 1 && !hasHonors;
  const isHonitsu = suitsPresent.size === 1 && hasHonors;

  const situationalYakus = (): YakuItem[] => {
    const list: YakuItem[] = [];
    if (ctx.isDoubleRiichi && isClosedHand) {
      list.push({ id: 'double_riichi', nameJp: 'Double Riichi', namePt: 'Riichi Duplo (1º turno)', han: 2 });
    } else if (ctx.isRiichi && isClosedHand) {
      list.push({ id: 'riichi', nameJp: 'Riichi', namePt: 'Riichi', han: 1 });
    }
    if (ctx.isIppatsu && isClosedHand && (ctx.isRiichi || ctx.isDoubleRiichi)) {
      list.push({ id: 'ippatsu', nameJp: 'Ippatsu', namePt: 'Vitória em 1 volta após Riichi', han: 1 });
    }
    if (ctx.isTsumo && isClosedHand) {
      list.push({ id: 'menzen_tsumo', nameJp: 'Menzen Tsumo', namePt: 'Tsumo de Mão Fechada', han: 1 });
    }
    if (ctx.isHaitei && ctx.isTsumo) {
      list.push({ id: 'haitei', nameJp: 'Haitei Raoyue', namePt: 'Vitória na última peça da muralha', han: 1 });
    }
    if (ctx.isHoutei && !ctx.isTsumo) {
      list.push({ id: 'houtei', nameJp: 'Houtei Raoyui', namePt: 'Ron no último descarte', han: 1 });
    }
    if (ctx.isRinshan && ctx.isTsumo) {
      list.push({ id: 'rinshan', nameJp: 'Rinshan Kaihou', namePt: 'Vitória na compra de reposição de Kan', han: 1 });
    }
    if (ctx.isChankan && !ctx.isTsumo) {
      list.push({ id: 'chankan', nameJp: 'Chankan', namePt: 'Roubando o Kan', han: 1 });
    }
    return list;
  };

  // 2. Checa Chiitoitsu
  if (isChiitoitsu(closedCounts, ctx.melds)) {
    const yakumans: YakuItem[] = [];
    if (ctx.isTenhou) yakumans.push({ id: 'tenhou', nameJp: 'Tenhou', namePt: 'Bênção do Céu', han: 13, isYakuman: true });
    if (ctx.isChiihou) yakumans.push({ id: 'chiihou', nameJp: 'Chiihou', namePt: 'Bênção da Terra', han: 13, isYakuman: true });
    if (allHonors) yakumans.push({ id: 'tsuuiisou', nameJp: 'Tsuuiisou', namePt: 'Todas Honras', han: 13, isYakuman: true });

    if (yakumans.length > 0) {
      const mult = yakumans.length;
      const pay = calculatePaymentFromHanFu(13 * mult, 0, isDealer, ctx.isTsumo, mult);
      candidates.push({
        valid: true,
        isYakuman: true,
        yakumanMultiplier: mult,
        yakus: yakumans,
        yakuHan: 13 * mult,
        doraHan: 0,
        akaDoraHan: 0,
        uraDoraHan: 0,
        totalHan: 13 * mult,
        rawFu: 0,
        fu: 0,
        fuBreakdown: [{ label: 'Yakuman', fu: 0 }],
        ...pay,
        waitType: 'tanki',
      });
    } else {
      const yakus: YakuItem[] = [
        ...situationalYakus(),
        { id: 'chiitoitsu', nameJp: 'Chiitoitsu', namePt: 'Sete Pares', han: 2 },
      ];
      if (allSimple) yakus.push({ id: 'tanyao', nameJp: 'Tanyao', namePt: 'Todos Simples (2 a 8)', han: 1 });
      if (allTerminalOrHonor) yakus.push({ id: 'honroutou', nameJp: 'Honroutou', namePt: 'Apenas Terminais e Honras', han: 2 });
      if (isChinitsu) yakus.push({ id: 'chinitsu', nameJp: 'Chinitsu', namePt: 'Naipe Puro', han: 6 });
      else if (isHonitsu) yakus.push({ id: 'honitsu', nameJp: 'Honitsu', namePt: 'Meio Naipe (1 naipe + honras)', han: 3 });

      const yakuHan = yakus.reduce((s, y) => s + y.han, 0);
      const totalHan = yakuHan + doraHan + akaDoraHan + uraDoraHan;
      const pay = calculatePaymentFromHanFu(totalHan, 25, isDealer, ctx.isTsumo, 0);
      candidates.push({
        valid: true,
        isYakuman: false,
        yakumanMultiplier: 0,
        yakus,
        yakuHan,
        doraHan,
        akaDoraHan,
        uraDoraHan,
        totalHan,
        rawFu: 25,
        fu: 25,
        fuBreakdown: [{ label: 'Chiitoitsu (fixo 25 Fu)', fu: 25 }],
        ...pay,
        waitType: 'tanki',
      });
    }
  }

  // 3. Decomposições Padrão (4 grupos + 1 par)
  const decompositions = decomposeStandard(closedCounts, ctx.melds);

  for (const dec of decompositions) {
    // Determina possíveis locais onde a winTile se encaixou (para espera e para trinca fechada vs aberta em Ron!)
    interface WaitAssignment {
      waitType: 'ryanmen' | 'kanchan' | 'penchan' | 'shanpon' | 'tanki';
      ronOpenedGroupIdx: number; // -1 se não abriu trinca
    }
    const assignments: WaitAssignment[] = [];

    if (dec.pair === ctx.winTile) {
      assignments.push({ waitType: 'tanki', ronOpenedGroupIdx: -1 });
    }

    dec.groups.forEach((g, idx) => {
      if (g.open) return; // peça vencedora nunca fecha um grupo já aberto antes
      if (g.kind === 'koutsu' && g.tile === ctx.winTile) {
        assignments.push({
          waitType: 'shanpon',
          ronOpenedGroupIdx: ctx.isTsumo ? -1 : idx,
        });
      }
      if (g.kind === 'shuntsu') {
        const t0 = g.tile;
        const n0 = tileNumber(t0);
        if (ctx.winTile === t0 + 1) {
          assignments.push({ waitType: 'kanchan', ronOpenedGroupIdx: -1 });
        } else if (ctx.winTile === t0) {
          assignments.push({
            waitType: n0 === 7 ? 'penchan' : 'ryanmen',
            ronOpenedGroupIdx: -1,
          });
        } else if (ctx.winTile === t0 + 2) {
          assignments.push({
            waitType: n0 === 1 ? 'penchan' : 'ryanmen',
            ronOpenedGroupIdx: -1,
          });
        }
      }
    });

    if (assignments.length === 0) continue;

    for (const assign of assignments) {
      const shuntsus = dec.groups.filter((g) => g.kind === 'shuntsu');
      const triplets = dec.groups.filter((g) => g.kind === 'koutsu' || g.kind === 'kantsu');
      const kans = dec.groups.filter((g) => g.kind === 'kantsu');

      // Conta trincas/kans fechados (lembrando que trinca fechada por Ron vira aberta para Sanankou/Suuankou/Fu!)
      let closedTriplets = 0;
      dec.groups.forEach((g, idx) => {
        if ((g.kind === 'koutsu' || g.kind === 'kantsu') && !g.open && idx !== assign.ronOpenedGroupIdx) {
          closedTriplets++;
        }
      });

      // === YAKUMANS ===
      const yakumans: YakuItem[] = [];
      if (ctx.isTenhou) yakumans.push({ id: 'tenhou', nameJp: 'Tenhou', namePt: 'Bênção do Céu', han: 13, isYakuman: true });
      if (ctx.isChiihou) yakumans.push({ id: 'chiihou', nameJp: 'Chiihou', namePt: 'Bênção da Terra', han: 13, isYakuman: true });

      if (closedTriplets === 4 && isClosedHand) {
        yakumans.push({
          id: 'suuankou',
          nameJp: assign.waitType === 'tanki' ? 'Suuankou Tanki' : 'Suuankou',
          namePt: 'Quatro Trincas Fechadas',
          han: 13,
          isYakuman: true,
        });
      }

      const dragonTriplets = triplets.filter((g) => isDragon(g.tile)).length;
      if (dragonTriplets === 3) {
        yakumans.push({ id: 'daisangen', nameJp: 'Daisangen', namePt: 'Três Grandes Dragões', han: 13, isYakuman: true });
      }

      const windTriplets = triplets.filter((g) => isWind(g.tile)).length;
      if (windTriplets === 4) {
        yakumans.push({ id: 'daisuushii', nameJp: 'Daisuushii', namePt: 'Quatro Grandes Ventos', han: 13, isYakuman: true });
      } else if (windTriplets === 3 && isWind(dec.pair)) {
        yakumans.push({ id: 'shousuushii', nameJp: 'Shousuushii', namePt: 'Quatro Pequenos Ventos', han: 13, isYakuman: true });
      }

      if (allHonors) {
        yakumans.push({ id: 'tsuuiisou', nameJp: 'Tsuuiisou', namePt: 'Todas Honras', han: 13, isYakuman: true });
      }
      if (allTerminals) {
        yakumans.push({ id: 'chinroutou', nameJp: 'Chinroutou', namePt: 'Todos Terminais (1 e 9)', han: 13, isYakuman: true });
      }
      if (allGreen) {
        yakumans.push({ id: 'ryuuiisou', nameJp: 'Ryuuiisou', namePt: 'Todas Verdes', han: 13, isYakuman: true });
      }
      if (kans.length === 4) {
        yakumans.push({ id: 'suukantsu', nameJp: 'Suukantsu', namePt: 'Quatro Kans', han: 13, isYakuman: true });
      }
      // Chuuren Poutou (9 Portões): mão fechada, chinitsu, 1112345678999 + qualquer do naipe
      if (isClosedHand && isChinitsu) {
        const suitBase = tileSuit(allTiles[0]) === 'm' ? 0 : tileSuit(allTiles[0]) === 'p' ? 9 : 18;
        const req = [3, 1, 1, 1, 1, 1, 1, 1, 3];
        let isChuuren = true;
        for (let k = 0; k < 9; k++) {
          if (allCounts[suitBase + k] < req[k]) {
            isChuuren = false;
            break;
          }
        }
        if (isChuuren) {
          yakumans.push({ id: 'chuuren', nameJp: 'Chuuren Poutou', namePt: 'Nove Portões', han: 13, isYakuman: true });
        }
      }

      if (yakumans.length > 0) {
        const mult = yakumans.length;
        const pay = calculatePaymentFromHanFu(13 * mult, 0, isDealer, ctx.isTsumo, mult);
        candidates.push({
          valid: true,
          isYakuman: true,
          yakumanMultiplier: mult,
          yakus: yakumans,
          yakuHan: 13 * mult,
          doraHan: 0,
          akaDoraHan: 0,
          uraDoraHan: 0,
          totalHan: 13 * mult,
          rawFu: 0,
          fu: 0,
          fuBreakdown: [{ label: 'Yakuman', fu: 0 }],
          ...pay,
          waitType: assign.waitType,
        });
        continue;
      }

      // === YAKUS REGULARES ===
      const yakus: YakuItem[] = [...situationalYakus()];

      // Pinfu: mão fechada, 4 sequências, par não-yakuhai, espera ryanmen
      const isPairYakuhai =
        isDragon(dec.pair) || dec.pair === ctx.seatWind || dec.pair === ctx.roundWind;
      const isPinfu =
        isClosedHand &&
        shuntsus.length === 4 &&
        !isPairYakuhai &&
        assign.waitType === 'ryanmen';
      if (isPinfu) {
        yakus.push({ id: 'pinfu', nameJp: 'Pinfu', namePt: 'Mão sem Fu (4 sequências + ryanmen)', han: 1 });
      }

      // Tanyao
      if (allSimple) {
        yakus.push({ id: 'tanyao', nameJp: 'Tanyao', namePt: 'Todos Simples (2 a 8)', han: 1 });
      }

      // Iipeikou / Ryanpeikou (apenas mão fechada!)
      if (isClosedHand) {
        const seqCounts = new Map<TileId, number>();
        for (const s of shuntsus) {
          seqCounts.set(s.tile, (seqCounts.get(s.tile) ?? 0) + 1);
        }
        let identicalSeqPairs = 0;
        for (const cnt of seqCounts.values()) {
          identicalSeqPairs += Math.floor(cnt / 2);
        }
        if (identicalSeqPairs === 2) {
          yakus.push({ id: 'ryanpeikou', nameJp: 'Ryanpeikou', namePt: 'Duas Sequências Duplas', han: 3 });
        } else if (identicalSeqPairs === 1) {
          yakus.push({ id: 'iipeikou', nameJp: 'Iipeikou', namePt: 'Sequência Dupla Idêntica', han: 1 });
        }
      }

      // Yakuhai (Dragões + Seat Wind + Round Wind)
      for (const g of triplets) {
        if (g.tile === HAKU_DRAGON) {
          yakus.push({ id: 'yakuhai_haku', nameJp: 'Yakuhai (Haku)', namePt: 'Trinca de Dragão Branco', han: 1 });
        } else if (g.tile === HATSU_DRAGON) {
          yakus.push({ id: 'yakuhai_hatsu', nameJp: 'Yakuhai (Hatsu)', namePt: 'Trinca de Dragão Verde', han: 1 });
        } else if (g.tile === CHUN_DRAGON) {
          yakus.push({ id: 'yakuhai_chun', nameJp: 'Yakuhai (Chun)', namePt: 'Trinca de Dragão Vermelho', han: 1 });
        }
        if (g.tile === ctx.roundWind) {
          yakus.push({ id: 'yakuhai_round', nameJp: 'Yakuhai (Vento da Rodada)', namePt: 'Trinca do Vento da Rodada', han: 1 });
        }
        if (g.tile === ctx.seatWind) {
          yakus.push({ id: 'yakuhai_seat', nameJp: 'Yakuhai (Vento do Assento)', namePt: 'Trinca do Vento do Assento', han: 1 });
        }
      }

      // Shousangen (2 trincas de dragão + par de dragão)
      if (dragonTriplets === 2 && isDragon(dec.pair)) {
        yakus.push({ id: 'shousangen', nameJp: 'Shousangen', namePt: 'Três Pequenos Dragões', han: 2 });
      }

      // Toitoi (4 trincas/kans)
      if (triplets.length === 4) {
        yakus.push({ id: 'toitoi', nameJp: 'Toitoi', namePt: 'Todas Trincas', han: 2 });
      }

      // Sanankou (3 trincas fechadas)
      if (closedTriplets === 3) {
        yakus.push({ id: 'sanankou', nameJp: 'Sanankou', namePt: 'Três Trincas Fechadas', han: 2 });
      }

      // Sankantsu (3 kans)
      if (kans.length === 3) {
        yakus.push({ id: 'sankantsu', nameJp: 'Sankantsu', namePt: 'Três Kans', han: 2 });
      }

      // Sanshoku Doujun (mesma sequência nos 3 naipes)
      const seqByNum = new Map<number, Set<string>>();
      for (const s of shuntsus) {
        const n = tileNumber(s.tile);
        if (!seqByNum.has(n)) seqByNum.set(n, new Set());
        seqByNum.get(n)!.add(tileSuit(s.tile));
      }
      for (const suits of seqByNum.values()) {
        if (suits.size === 3) {
          yakus.push({
            id: 'sanshoku_doujun',
            nameJp: 'Sanshoku Doujun',
            namePt: 'Mesma Sequência nos 3 Naipes',
            han: isClosedHand ? 2 : 1,
          });
          break;
        }
      }

      // Sanshoku Doukou (mesma trinca numérica nos 3 naipes)
      const tripByNum = new Map<number, Set<string>>();
      for (const g of triplets) {
        if (isHonor(g.tile)) continue;
        const n = tileNumber(g.tile);
        if (!tripByNum.has(n)) tripByNum.set(n, new Set());
        tripByNum.get(n)!.add(tileSuit(g.tile));
      }
      for (const suits of tripByNum.values()) {
        if (suits.size === 3) {
          yakus.push({ id: 'sanshoku_doukou', nameJp: 'Sanshoku Doukou', namePt: 'Mesma Trinca nos 3 Naipes', han: 2 });
          break;
        }
      }

      // Ikkitsuukan / Iittsu (123 + 456 + 789 no mesmo naipe)
      for (const base of [0, 9, 18]) {
        const has123 = shuntsus.some((s) => s.tile === base);
        const has456 = shuntsus.some((s) => s.tile === base + 3);
        const has789 = shuntsus.some((s) => s.tile === base + 6);
        if (has123 && has456 && has789) {
          yakus.push({
            id: 'iittsu',
            nameJp: 'Ikkitsuukan (Iittsu)',
            namePt: 'Sequência Completa 1 a 9',
            han: isClosedHand ? 2 : 1,
          });
          break;
        }
      }

      // Honroutou vs Junchan vs Chanta
      if (allTerminalOrHonor) {
        yakus.push({ id: 'honroutou', nameJp: 'Honroutou', namePt: 'Apenas Terminais e Honras', han: 2 });
      } else {
        const groupHasTerminal = (g: Group) =>
          g.kind === 'shuntsu'
            ? tileNumber(g.tile) === 1 || tileNumber(g.tile) === 7
            : isTerminal(g.tile);
        const groupHasTermOrHonor = (g: Group) =>
          g.kind === 'shuntsu'
            ? tileNumber(g.tile) === 1 || tileNumber(g.tile) === 7
            : isTerminalOrHonor(g.tile);

        if (isTerminal(dec.pair) && dec.groups.every(groupHasTerminal) && shuntsus.length > 0) {
          yakus.push({
            id: 'junchan',
            nameJp: 'Junchan',
            namePt: 'Terminal em Todos os Grupos (sem Honras)',
            han: isClosedHand ? 3 : 2,
          });
        } else if (
          isTerminalOrHonor(dec.pair) &&
          dec.groups.every(groupHasTermOrHonor) &&
          shuntsus.length > 0
        ) {
          yakus.push({
            id: 'chanta',
            nameJp: 'Chanta',
            namePt: 'Terminal ou Honra em Todos os Grupos',
            han: isClosedHand ? 2 : 1,
          });
        }
      }

      // Chinitsu / Honitsu
      if (isChinitsu) {
        yakus.push({
          id: 'chinitsu',
          nameJp: 'Chinitsu',
          namePt: 'Naipe Puro',
          han: isClosedHand ? 6 : 5,
        });
      } else if (isHonitsu) {
        yakus.push({
          id: 'honitsu',
          nameJp: 'Honitsu',
          namePt: 'Meio Naipe (1 naipe + honras)',
          han: isClosedHand ? 3 : 2,
        });
      }

      // === CÁLCULO DE FU ===
      const fuBreakdown: FuDetail[] = [];
      let rawFu = 20;
      let roundedFu = 20;

      if (isPinfu && ctx.isTsumo) {
        fuBreakdown.push({ label: 'Pinfu + Tsumo (exceção fixa)', fu: 20 });
        rawFu = 20;
        roundedFu = 20;
      } else {
        fuBreakdown.push({ label: 'Base (Fuutei)', fu: 20 });
        if (isClosedHand && !ctx.isTsumo) {
          rawFu += 10;
          fuBreakdown.push({ label: 'Menzen Ron (Mão fechada no Ron)', fu: 10 });
        } else if (ctx.isTsumo && !isPinfu) {
          rawFu += 2;
          fuBreakdown.push({ label: 'Tsumo', fu: 2 });
        }

        // Par de valor
        if (isDragon(dec.pair)) {
          rawFu += 2;
          fuBreakdown.push({ label: 'Par de Dragão', fu: 2 });
        } else {
          if (dec.pair === ctx.roundWind) {
            rawFu += 2;
            fuBreakdown.push({ label: 'Par do Vento da Rodada', fu: 2 });
          }
          if (dec.pair === ctx.seatWind) {
            rawFu += 2;
            fuBreakdown.push({ label: 'Par do Vento do Assento', fu: 2 });
          }
        }

        // Espera
        if (
          assign.waitType === 'kanchan' ||
          assign.waitType === 'penchan' ||
          assign.waitType === 'tanki'
        ) {
          rawFu += 2;
          const wName =
            assign.waitType === 'kanchan'
              ? 'Espera Kanchan (meio)'
              : assign.waitType === 'penchan'
                ? 'Espera Penchan (borda)'
                : 'Espera Tanki (par)';
          fuBreakdown.push({ label: wName, fu: 2 });
        }

        // Trincas / Kans
        dec.groups.forEach((g, idx) => {
          if (g.kind === 'shuntsu') return;
          const isOpen = g.open || idx === assign.ronOpenedGroupIdx;
          const isYao = isTerminalOrHonor(g.tile);
          let gFu = 0;
          if (g.kind === 'koutsu') {
            gFu = isOpen ? (isYao ? 4 : 2) : isYao ? 8 : 4;
          } else {
            gFu = isOpen ? (isYao ? 16 : 8) : isYao ? 32 : 16;
          }
          rawFu += gFu;
          const kindTxt = g.kind === 'kantsu' ? 'Kan' : 'Trinca';
          const openTxt = isOpen ? 'aberta' : 'fechada';
          const typeTxt = isYao ? 'terminal/honra' : 'simples';
          fuBreakdown.push({ label: `${kindTxt} ${openTxt} (${typeTxt})`, fu: gFu });
        });

        // Exceção de mão aberta com 20 fu (Open Pinfu): sempre sobe para 30 Fu
        if (!isClosedHand && rawFu === 20) {
          fuBreakdown.push({ label: 'Mínimo de mão aberta (Open Pinfu)', fu: 10 });
          rawFu = 30;
          roundedFu = 30;
        } else {
          roundedFu = Math.ceil(rawFu / 10) * 10;
        }
      }

      const yakuHan = yakus.reduce((s, y) => s + y.han, 0);
      const valid = yakuHan > 0;
      const totalHan = valid ? yakuHan + doraHan + akaDoraHan + uraDoraHan : 0;
      const pay = valid
        ? calculatePaymentFromHanFu(totalHan, roundedFu, isDealer, ctx.isTsumo, 0)
        : { limitName: '', basePoints: 0, totalPoints: 0 };

      candidates.push({
        valid,
        isYakuman: false,
        yakumanMultiplier: 0,
        yakus,
        yakuHan,
        doraHan: valid ? doraHan : 0,
        akaDoraHan: valid ? akaDoraHan : 0,
        uraDoraHan: valid ? uraDoraHan : 0,
        totalHan,
        rawFu,
        fu: roundedFu,
        fuBreakdown,
        ...pay,
        waitType: assign.waitType,
        reasonIfInvalid: valid
          ? undefined
          : 'Sem Yaku! No Riichi Mahjong é obrigatório ter pelo menos 1 Yaku (Dora sozinha não permite vencer).',
      });
    }
  }

  if (candidates.length === 0) {
    return {
      valid: false,
      isYakuman: false,
      yakumanMultiplier: 0,
      yakus: [],
      yakuHan: 0,
      doraHan: 0,
      akaDoraHan: 0,
      uraDoraHan: 0,
      totalHan: 0,
      rawFu: 0,
      fu: 0,
      fuBreakdown: [],
      limitName: '',
      basePoints: 0,
      totalPoints: 0,
      reasonIfInvalid: 'A mão não está completa (4 grupos + 1 par, 7 pares ou 13 órfãos).',
    };
  }

  // Regra Takame: retorna a interpretação de maior pontuação!
  candidates.sort((a, b) => {
    if (a.valid !== b.valid) return a.valid ? -1 : 1;
    if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
    if (b.totalHan !== a.totalHan) return b.totalHan - a.totalHan;
    return b.fu - a.fu;
  });

  return candidates[0];
}
