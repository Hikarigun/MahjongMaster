import {
  TileId,
  countsFromTiles,
  isHonor,
  isTerminal,
  tileNumber,
  tileSuit,
  tileToCode,
} from './tiles';

export type SafetyCategory =
  | 'genbutsu'
  | 'dead_honor'
  | 'kabe_no_chance'
  | 'suji_terminal'
  | 'ryousuji'
  | 'suji'
  | 'one_chance'
  | 'safe_honor'
  | 'terminal_musuji'
  | 'shonpai_honor'
  | 'musuji_28'
  | 'musuji_37'
  | 'musuji_456';

export interface TileSafetyAnalysis {
  tile: TileId;
  score: number; // 0 (perigoso extremo) .. 100 (100% seguro)
  category: SafetyCategory;
  badgePt: string;
  explanationPt: string;
  isDora: boolean;
  isDoraSoba: boolean;
}

export interface DefenseInput {
  handTiles: TileId[];
  riichiDiscards: TileId[]; // todos os descartes do oponente em Riichi
  discardsAfterRiichi: TileId[]; // descartes de QUALQUER jogador após o Riichi
  allVisibleTiles: TileId[]; // todas as peças visíveis na mesa (rios, melds, indicador de dora, SUA MÃO)
  doraTiles: TileId[]; // peças que são Dora
}

/**
 * Avalia a segurança de cada peça única da mão do jogador contra um oponente em Riichi.
 * Segue a teoria moderna de Betaori (Riichi Book 1 / Tenhou):
 * Genbutsu > Honras mortas / Kabe (No Chance) > Suji de Terminais > Ryousuji > Suji 2/8 > One-Chance / Honras 1-kire > Musuji 1/9 > Shonpai Honra > Musuji 2/8 > Musuji 3/7 > Musuji 4/5/6.
 */
export function evaluateDefenseSafety(input: DefenseInput): TileSafetyAnalysis[] {
  const genbutsuSet = new Set<TileId>([
    ...input.riichiDiscards,
    ...input.discardsAfterRiichi,
  ]);
  const visibleCounts = countsFromTiles(input.allVisibleTiles);
  const doraSet = new Set<TileId>(input.doraTiles);

  const isDoraSobaTile = (t: TileId): boolean => {
    if (isHonor(t)) return false;
    const s = tileSuit(t);
    const n = tileNumber(t);
    for (const d of doraSet) {
      if (!isHonor(d) && tileSuit(d) === s && Math.abs(tileNumber(d) - n) <= 2 && d !== t) {
        return true;
      }
    }
    return false;
  };

  const uniqueHandTiles = Array.from(new Set(input.handTiles)).sort((a, b) => a - b);

  const results: TileSafetyAnalysis[] = uniqueHandTiles.map((tile) => {
    const code = tileToCode(tile);
    const isDora = doraSet.has(tile);
    const isDoraSoba = isDoraSobaTile(tile);

    // 1. GENBUTSU (100% seguro pela regra do Furiten!)
    if (genbutsuSet.has(tile)) {
      const inOwnRiver = input.riichiDiscards.includes(tile);
      return {
        tile,
        score: 100,
        category: 'genbutsu',
        badgePt: 'Genbutsu (100% Seguro)',
        explanationPt: inOwnRiver
          ? `${code} já está nos descartes do oponente em Riichi. Por regra de Furiten, é 100% impossível levar Ron nesta peça.`
          : `${code} foi descartada na mesa após o Riichi! Por regra de Furiten pós-Riichi, o oponente não pode dar Ron nesta peça.`,
        isDora,
        isDoraSoba,
      };
    }

    // 2. HONRAS (Ventos / Dragões)
    if (isHonor(tile)) {
      const vis = visibleCounts[tile];
      if (vis >= 4) {
        return {
          tile,
          score: 99,
          category: 'dead_honor',
          badgePt: '4ª Honra (100% Segura)',
          explanationPt: `Todas as 4 cópias de ${code} já estão visíveis (incluindo sua mão). Impossível perder para Ron!`,
          isDora,
          isDoraSoba: false,
        };
      }
      if (vis === 3) {
        return {
          tile,
          score: 95,
          category: 'dead_honor',
          badgePt: 'Honra 3-Visíveis (Quase 100%)',
          explanationPt: `Já existem 3 cópias visíveis de ${code}. O oponente não pode ter par (shanpon) — só perderia para espera Tanki do inferno (muito rara).`,
          isDora,
          isDoraSoba: false,
        };
      }
      if (vis === 2) {
        const s = isDora ? 82 : 88;
        return {
          tile,
          score: s,
          category: 'safe_honor',
          badgePt: 'Honra 2-Visíveis (Muito Segura)',
          explanationPt: `Há 2 cópias de ${code} visíveis (1-kire na mesa ou par na mão). Honras nunca perdem para sequências (ryanmen/kanchan/penchan).`,
          isDora,
          isDoraSoba: false,
        };
      }
      // Shonpai (apenas a sua cópia visível -> vis === 1)
      const s = isDora ? 35 : 54;
      return {
        tile,
        score: s,
        category: 'shonpai_honor',
        badgePt: 'Honra Shonpai (0 na mesa)',
        explanationPt: `Nenhuma cópia de ${code} foi descartada ainda (Shonpai). Embora não forme sequência, pode dar Shanpon com Yakuhai (muito caro!).`,
        isDora,
        isDoraSoba: false,
      };
    }

    // 3. PEÇAS NUMÉRICAS: Kabe (No Chance / One Chance) + Suji
    const suitBase = tile < 9 ? 0 : tile < 18 ? 9 : 18;
    const n = tileNumber(tile);

    const cnt = (num: number) => visibleCounts[suitBase + num - 1];
    const isGenb = (num: number) => genbutsuSet.has(suitBase + num - 1);

    // Kabe / No Chance: 4 cópias visíveis bloqueiam o ryanmen!
    let isNoChance = false;
    let noChanceBlocker = '';
    let isOneChance = false;
    let oneChanceBlocker = '';

    const checkWall = (nums: number[]) => {
      for (const b of nums) {
        if (cnt(b) >= 4) {
          isNoChance = true;
          noChanceBlocker = tileToCode(suitBase + b - 1);
        } else if (cnt(b) === 3) {
          isOneChance = true;
          oneChanceBlocker = tileToCode(suitBase + b - 1);
        }
      }
    };

    if (n === 1) checkWall([2, 3]);
    else if (n === 2) checkWall([3, 4]);
    else if (n === 3) checkWall([4, 5]);
    else if (n === 7) checkWall([5, 6]);
    else if (n === 8) checkWall([6, 7]);
    else if (n === 9) checkWall([7, 8]);
    else if (n === 4) {
      if ((cnt(2) >= 4 || cnt(3) >= 4) && (cnt(5) >= 4 || cnt(6) >= 4)) {
        isNoChance = true;
        noChanceBlocker = 'ambos os lados';
      }
    } else if (n === 5) {
      if ((cnt(3) >= 4 || cnt(4) >= 4) && (cnt(6) >= 4 || cnt(7) >= 4)) {
        isNoChance = true;
        noChanceBlocker = 'ambos os lados';
      }
    } else if (n === 6) {
      if ((cnt(4) >= 4 || cnt(5) >= 4) && (cnt(7) >= 4 || cnt(8) >= 4)) {
        isNoChance = true;
        noChanceBlocker = 'ambos os lados';
      }
    }

    // Verifica Suji
    let isFullSuji = false;
    let isHalfSuji = false;
    let sujiRef = '';
    if (n === 1 && isGenb(4)) { isFullSuji = true; sujiRef = tileToCode(suitBase + 3); }
    else if (n === 2 && isGenb(5)) { isFullSuji = true; sujiRef = tileToCode(suitBase + 4); }
    else if (n === 3 && isGenb(6)) { isFullSuji = true; sujiRef = tileToCode(suitBase + 5); }
    else if (n === 7 && isGenb(4)) { isFullSuji = true; sujiRef = tileToCode(suitBase + 3); }
    else if (n === 8 && isGenb(5)) { isFullSuji = true; sujiRef = tileToCode(suitBase + 4); }
    else if (n === 9 && isGenb(6)) { isFullSuji = true; sujiRef = tileToCode(suitBase + 5); }
    else if (n === 4) {
      if (isGenb(1) && isGenb(7)) { isFullSuji = true; sujiRef = `${tileToCode(suitBase)} e ${tileToCode(suitBase + 6)}`; }
      else if (isGenb(1) || isGenb(7)) { isHalfSuji = true; sujiRef = isGenb(1) ? tileToCode(suitBase) : tileToCode(suitBase + 6); }
    } else if (n === 5) {
      if (isGenb(2) && isGenb(8)) { isFullSuji = true; sujiRef = `${tileToCode(suitBase + 1)} e ${tileToCode(suitBase + 7)}`; }
      else if (isGenb(2) || isGenb(8)) { isHalfSuji = true; sujiRef = isGenb(2) ? tileToCode(suitBase + 1) : tileToCode(suitBase + 7); }
    } else if (n === 6) {
      if (isGenb(3) && isGenb(9)) { isFullSuji = true; sujiRef = `${tileToCode(suitBase + 2)} e ${tileToCode(suitBase + 8)}`; }
      else if (isGenb(3) || isGenb(9)) { isHalfSuji = true; sujiRef = isGenb(3) ? tileToCode(suitBase + 2) : tileToCode(suitBase + 8); }
    }

    const doraPenalty = isDora ? 12 : isDoraSoba ? 4 : 0;

    if (isNoChance) {
      const base = isTerminal(tile) ? 93 : n === 2 || n === 8 ? 90 : 86;
      return {
        tile,
        score: Math.max(55, base - doraPenalty),
        category: 'kabe_no_chance',
        badgePt: 'Kabe / No-Chance',
        explanationPt: `Todas as 4 cópias de ${noChanceBlocker} estão visíveis (Kabe)! Isso torna impossível o oponente esperar ${code} em ryanmen${isTerminal(tile) ? ' ou sequência' : ''}.`,
        isDora,
        isDoraSoba,
      };
    }

    if (isFullSuji) {
      if (isTerminal(tile)) {
        return {
          tile,
          score: Math.max(55, 85 - doraPenalty),
          category: 'suji_terminal',
          badgePt: 'Suji de Terminal',
          explanationPt: `${code} é Suji de ${sujiRef} (que já é Genbutsu). Terminais Suji só perdem para Shanpon ou Tanki — excelente opção defensiva!`,
          isDora,
          isDoraSoba,
        };
      }
      if (n >= 4 && n <= 6) {
        return {
          tile,
          score: Math.max(50, 79 - doraPenalty),
          category: 'ryousuji',
          badgePt: 'Ryousuji (Suji Duplo)',
          explanationPt: `${code} é Suji pelos dois lados (${sujiRef} são Genbutsu), eliminando ambos os ryanmens possíveis. Ainda cuidado com Kanchan/Shanpon.`,
          isDora,
          isDoraSoba,
        };
      }
      const base = n === 2 || n === 8 ? 78 : 74;
      return {
        tile,
        score: Math.max(48, base - doraPenalty),
        category: 'suji',
        badgePt: `Suji (${sujiRef})`,
        explanationPt: `${code} é Suji porque ${sujiRef} é Genbutsu, descartando espera Ryanmen. Lembre-se: Suji ainda pode perder para Kanchan, Penchan, Shanpon ou Tanki.`,
        isDora,
        isDoraSoba,
      };
    }

    if (isOneChance) {
      const base = isTerminal(tile) ? 72 : n === 2 || n === 8 ? 66 : 60;
      return {
        tile,
        score: Math.max(35, base - doraPenalty),
        category: 'one_chance',
        badgePt: 'One-Chance (3 visíveis)',
        explanationPt: `Já há 3 cópias visíveis de ${oneChanceBlocker} (One-Chance). Ainda existe 1 cópia escondida, mas a chance de Ryanmen cai drasticamente.`,
        isDora,
        isDoraSoba,
      };
    }

    if (isTerminal(tile)) {
      return {
        tile,
        score: Math.max(30, 58 - doraPenalty),
        category: 'terminal_musuji',
        badgePt: 'Terminal Musuji (1/9)',
        explanationPt: `${code} não é Suji, mas terminais (1 e 9) só participam de 1 único ryanmen possível e não aceitam Tanyao — muito mais seguros que peças centrais.`,
        isDora,
        isDoraSoba,
      };
    }

    if (n === 2 || n === 8) {
      return {
        tile,
        score: Math.max(15, 42 - doraPenalty),
        category: 'musuji_28',
        badgePt: 'Musuji 2/8 (Risco Médio)',
        explanationPt: `${code} é Musuji (não protegido por Suji). Pode cair em ryanmen, kanchan ou penchan — evite se tiver Genbutsu, Honras mortas ou Suji.`,
        isDora,
        isDoraSoba,
      };
    }

    if (n === 3 || n === 7) {
      return {
        tile,
        score: Math.max(10, 29 - doraPenalty),
        category: 'musuji_37',
        badgePt: 'Musuji 3/7 (Perigoso)',
        explanationPt: `${code} é uma peça 3/7 sem Suji — atinge ryanmen, kanchan E penchan (1-2 ou 8-9). Alto risco de Deal-in!`,
        isDora,
        isDoraSoba,
      };
    }

    // 4, 5, 6 (ou Katasuji / meio-suji)
    const katasujiBonus = isHalfSuji ? 15 : 0;
    const baseCenter = 16 + katasujiBonus;
    return {
      tile,
      score: Math.max(4, baseCenter - doraPenalty),
      category: 'musuji_456',
      badgePt: isHalfSuji ? `Katasuji ${code} (Ainda Perigoso)` : 'Musuji 4/5/6 (PERIGO MÁXIMO)',
      explanationPt: isHalfSuji
        ? `${code} tem apenas metade do Suji (${sujiRef}), ainda está totalmente exposto a ryanmen do outro lado!`
        : `${code} é peça central (4/5/6) totalmente Musuji! Pode perder para DOIS ryanmens diferentes, além de kanchan/shanpon/tanki.${isDora ? ' E AINDA É DORA!' : ''}`,
      isDora,
      isDoraSoba,
    };
  });

  results.sort((a, b) => b.score - a.score);
  return results;
}

/**
 * Gera um cenário realista de Defesa contra Riichi (mesa + rio do oponente + sua mão)
 */
export function generateDefenseScenario(focus?: 'mixed' | 'genbutsu' | 'kabe' | 'suji'): {
  handTiles: TileId[];
  riichiDiscards: TileId[];
  otherDiscardsBefore: TileId[];
  discardsAfterRiichi: TileId[];
  doraIndicator: TileId;
  doraTile: TileId;
  turnNumber: number;
  riichiTurn: number;
  dealerIsRiichi: boolean;
  promptPt: string;
} {
  const mode =
    focus && focus !== 'mixed'
      ? focus
      : (['genbutsu', 'kabe', 'suji'] as const)[Math.floor(Math.random() * 3)];

  // Monta um baralho de 136 peças (0..33 x 4)
  const deck: TileId[] = [];
  for (let t = 0; t < 34; t++) {
    for (let k = 0; k < 4; k++) deck.push(t);
  }
  const takeTile = (tile: TileId): boolean => {
    const idx = deck.indexOf(tile);
    if (idx === -1) return false;
    deck.splice(idx, 1);
    return true;
  };
  const takeRandom = (predicate?: (t: TileId) => boolean): TileId => {
    const indices = [];
    for (let i = 0; i < deck.length; i++) {
      if (!predicate || predicate(deck[i])) indices.push(i);
    }
    const pick = indices[Math.floor(Math.random() * indices.length)];
    return deck.splice(pick, 1)[0];
  };

  const doraIndicator = takeRandom();
  const doraTile =
    doraIndicator < 9
      ? doraIndicator === 8 ? 0 : doraIndicator + 1
      : doraIndicator < 18
        ? doraIndicator === 17 ? 9 : doraIndicator + 1
        : doraIndicator < 27
          ? doraIndicator === 26 ? 18 : doraIndicator + 1
          : doraIndicator <= 30
            ? doraIndicator === 30 ? 27 : doraIndicator + 1
            : doraIndicator === 33 ? 31 : doraIndicator + 1;

  const riichiDiscards: TileId[] = [];
  const otherDiscardsBefore: TileId[] = [];
  const discardsAfterRiichi: TileId[] = [];
  const handTiles: TileId[] = [];

  const suit = [0, 9, 18][Math.floor(Math.random() * 3)];

  if (mode === 'genbutsu') {
    // O segredo está em um descarte pós-Riichi de outro jogador ou no próprio rio do oponente!
    const safeTile = suit + 3 + Math.floor(Math.random() * 3); // 4, 5 ou 6 (parece perigoso, mas é genbutsu!)
    takeTile(safeTile);
    handTiles.push(safeTile);
    if (Math.random() < 0.55) {
      takeTile(safeTile);
      discardsAfterRiichi.push(safeTile);
    } else {
      takeTile(safeTile);
      riichiDiscards.push(safeTile);
    }
    // Restante da mão com peças sem genbutsu (musuji/arriscadas)
    while (handTiles.length < 14) {
      const t = takeRandom((x) => x !== safeTile && !isHonor(x) && tileNumber(x) >= 2 && tileNumber(x) <= 8);
      handTiles.push(t);
    }
  } else if (mode === 'kabe') {
    // Cria um Kabe (No Chance) claro: todas as 4 cópias de 3 ou 7 visíveis na mesa!
    const wallNum = Math.random() < 0.5 ? 3 : 7; // 4x3 protege 1 e 2; 4x7 protege 8 e 9
    const wallTile = suit + wallNum - 1;
    const protectedTile = suit + (wallNum === 3 ? 1 : 7); // 2 ou 8
    // Coloca todas as 4 cópias do wallTile visíveis nos descartes da mesa (não no rio do Riichi para não confundir com genbutsu)
    for (let k = 0; k < 4; k++) {
      if (takeTile(wallTile)) otherDiscardsBefore.push(wallTile);
    }
    if (takeTile(protectedTile)) handTiles.push(protectedTile);

    while (handTiles.length < 14) {
      const t = takeRandom(
        (x) =>
          x !== wallTile &&
          x !== protectedTile &&
          !isHonor(x) &&
          tileNumber(x) >= 3 &&
          tileNumber(x) <= 7
      );
      handTiles.push(t);
    }
  } else {
    // Suji: coloca 4, 5 ou 6 no rio do Riichi e o correspondente 1/9 ou 2/8 na mão do jogador!
    const anchorNum = [4, 5, 6][Math.floor(Math.random() * 3)];
    const anchorTile = suit + anchorNum - 1;
    const sujiTargetNum = anchorNum === 4 ? 1 : anchorNum === 6 ? 9 : Math.random() < 0.5 ? 2 : 8;
    const sujiTile = suit + sujiTargetNum - 1;

    if (takeTile(anchorTile)) riichiDiscards.push(anchorTile);
    if (takeTile(sujiTile)) handTiles.push(sujiTile);

    while (handTiles.length < 14) {
      const t = takeRandom(
        (x) =>
          x !== anchorTile &&
          x !== sujiTile &&
          !isHonor(x) &&
          tileNumber(x) >= 3 &&
          tileNumber(x) <= 7
      );
      handTiles.push(t);
    }
  }

  // Completa os rios sem criar genbutsu acidental para as peças da mão (exceto se for o modo genbutsu!)
  const handSet = new Set(handTiles);
  const targetRiichiCount = 7 + Math.floor(Math.random() * 4);
  while (riichiDiscards.length < targetRiichiCount) {
    const t = takeRandom((x) => !handSet.has(x) && !isSujiMatch(x, handTiles));
    riichiDiscards.push(t);
  }
  while (otherDiscardsBefore.length < 10) {
    const t = takeRandom((x) => !handSet.has(x));
    otherDiscardsBefore.push(t);
  }
  while (discardsAfterRiichi.length < 2) {
    const t = takeRandom((x) => !handSet.has(x) && !isSujiMatch(x, handTiles));
    discardsAfterRiichi.push(t);
  }

  handTiles.sort((a, b) => a - b);

  return {
    handTiles,
    riichiDiscards,
    otherDiscardsBefore,
    discardsAfterRiichi,
    doraIndicator,
    doraTile,
    turnNumber: riichiDiscards.length + 1,
    riichiTurn: riichiDiscards.length,
    dealerIsRiichi: Math.random() < 0.35,
    promptPt:
      'O oponente declarou RIICHI! Sua mão está longe do Tenpai (2-shanten). Escolha o descarte MAIS SEGURO para fazer Betaori (defesa total).',
  };
}

function isSujiMatch(anchor: TileId, handTiles: TileId[]): boolean {
  if (isHonor(anchor)) return false;
  const s = tileSuit(anchor);
  const n = tileNumber(anchor);
  return handTiles.some((h) => !isHonor(h) && tileSuit(h) === s && Math.abs(tileNumber(h) - n) === 3);
}
