import {
  CHUN_DRAGON,
  EAST_WIND,
  HAKU_DRAGON,
  HATSU_DRAGON,
  NORTH_WIND,
  SOUTH_WIND,
  TileId,
  WEST_WIND,
  getDoraFromIndicator,
  parseTiles,
} from './tiles';
import { Meld, ScoreResult, WinContext, evaluateWinningHand } from './yaku';

export interface ScoringPuzzle {
  id: string;
  context: WinContext;
  doraIndicator: TileId;
  doraTile: TileId;
  result: ScoreResult;
  difficulty: 'easy' | 'medium' | 'hard';
  hintPt: string;
}

const WIND_LIST: TileId[] = [EAST_WIND, SOUTH_WIND, WEST_WIND, NORTH_WIND];

/**
 * Gera uma mão vencedora 100% válida e avaliada pela engine para treinar Yaku, Han, Fu e Pontos.
 */
export function generateScoringPuzzle(difficulty: 'easy' | 'medium' | 'hard' = 'medium'): ScoringPuzzle {
  const seatWind = WIND_LIST[Math.floor(Math.random() * 4)];
  const roundWind = Math.random() < 0.7 ? EAST_WIND : SOUTH_WIND;
  const isTsumo = Math.random() < 0.45;
  const templates: Array<() => { ctx: WinContext; doraInd: TileId; hint: string }> = [];

  // 1. Pinfu + Tanyao (fechada, 20 ou 30 fu!)
  templates.push(() => {
    const closed = parseTiles('234m567m345p66p234s');
    const winTile = parseTiles('2s')[0];
    const isRiichi = Math.random() < 0.6;
    const doraInd = parseTiles('4m')[0]; // dora 5m (1 dora)
    return {
      ctx: {
        closedTiles: closed,
        melds: [],
        winTile,
        isTsumo,
        seatWind,
        roundWind,
        isRiichi,
        doraCount: 1,
        akaDoraCount: Math.random() < 0.4 ? 1 : 0,
      },
      doraInd,
      hint: 'Verifique se todas as 4 formações são sequências, o par não é yakuhai e a espera é ryanmen (Pinfu!). Lembre-se: Pinfu + Tsumo = 20 Fu fixo!',
    };
  });

  // 2. Chiitoitsu (25 fu fixo!)
  templates.push(() => {
    const closed = parseTiles('22m44m77p88p33s66s55z');
    const winTile = parseTiles('5z')[0];
    const isRiichi = Math.random() < 0.7;
    const doraInd = parseTiles('1m')[0]; // dora 2m (2 doras!)
    return {
      ctx: {
        closedTiles: closed,
        melds: [],
        winTile,
        isTsumo,
        seatWind,
        roundWind,
        isRiichi,
        doraCount: 2,
      },
      doraInd,
      hint: '7 pares distintos = Chiitoitsu (2 Han e sempre 25 Fu fixos!). E como 2m é Dora, o par de 2m vale 2 Doras!',
    };
  });

  // 3. Mão aberta com Yakuhai + Tanyao? Não, dragão quebra tanyao! -> Yakuhai + Honitsu aberto
  templates.push(() => {
    const melds: Meld[] = [
      { type: 'pon', tiles: [CHUN_DRAGON, CHUN_DRAGON, CHUN_DRAGON], open: true },
    ];
    const closed = parseTiles('123p456p789p22p');
    const winTile = parseTiles('9p')[0]; // ryanmen 7-8 esperando 6-9
    const doraInd = parseTiles('1p')[0]; // dora 2p (2 doras no par!)
    return {
      ctx: {
        closedTiles: closed,
        melds,
        winTile,
        isTsumo,
        seatWind,
        roundWind,
        doraCount: 2,
      },
      doraInd,
      hint: 'Honitsu aberto vale 2 Han (não 3), e Iittsu (123+456+789 no mesmo naipe) aberto vale 1 Han! Some o Yakuhai (Chun) + 2 Doras.',
    };
  });

  // 4. Toitoi + Yakuhai + Trincas de Terminais (muitos Fu!)
  templates.push(() => {
    const melds: Meld[] = [
      { type: 'pon', tiles: [HAKU_DRAGON, HAKU_DRAGON, HAKU_DRAGON], open: true },
      { type: 'pon', tiles: parseTiles('111m'), open: true },
    ];
    const closed = parseTiles('999p444s55m');
    const winTile = parseTiles('4s')[0];
    const doraInd = parseTiles('8p')[0]; // dora 9p (3 doras!)
    return {
      ctx: {
        closedTiles: closed,
        melds,
        winTile,
        isTsumo,
        seatWind,
        roundWind,
        doraCount: 3,
      },
      doraInd,
      hint: 'Atenção aos Fu das trincas! Trinca aberta de terminal/honra = +4 Fu; trinca fechada de terminal/honra = +8 Fu; simples fechada = +4 Fu (ou +2 se completada por Ron!).',
    };
  });

  // 5. Sanshoku Doujun fechada + Iipeikou + Espera Kanchan (+2 Fu!)
  templates.push(() => {
    const closed = parseTiles('234m234p234s567m567m88p').slice(0, 14);
    // Melhor montar exato 14 peças: 234m + 234p + 234s + 678s + 99m (Wait 3m = kanchan!)
    const hand = parseTiles('234m234p234s678s99m');
    const winTile = parseTiles('3m')[0]; // kanchan!
    const doraInd = parseTiles('5s')[0]; // dora 6s (1)
    return {
      ctx: {
        closedTiles: hand,
        melds: [],
        winTile,
        isTsumo,
        seatWind,
        roundWind,
        isRiichi: true,
        doraCount: 1,
      },
      doraInd,
      hint: 'Sanshoku Doujun (234 em m, p, s) fechada vale 2 Han. Como venceu no 3m (Kanchan), NÃO ganha Pinfu, mas ganha +2 Fu pela espera!',
    };
  });

  // 6. Mão fechada com Sanankou + Iipeikou? Não, 3 trincas fechadas + 1 sequência!
  templates.push(() => {
    const hand = parseTiles('222m555p888s345m66p');
    const winTile = parseTiles('3m')[0]; // ryanmen 4-5 esperando 3-6 -> todas as 3 trincas continuam fechadas!
    const doraInd = parseTiles('4p')[0]; // dora 5p -> 3 doras!
    return {
      ctx: {
        closedTiles: hand,
        melds: [],
        winTile,
        isTsumo,
        seatWind,
        roundWind,
        isRiichi: false,
        doraCount: 3,
      },
      doraInd,
      hint: 'Como venceu na sequência 345m, TODAS as 3 trincas (222m, 555p, 888s) são fechadas -> Sanankou (2 Han) + Tanyao (1 Han) + 3 trincas simples fechadas (+12 Fu!).',
    };
  });

  // 7. Tanyao Aberto rápido (Open Pinfu = 30 Fu!)
  templates.push(() => {
    const melds: Meld[] = [
      { type: 'chi', tiles: parseTiles('234m'), open: true },
      { type: 'chi', tiles: parseTiles('567p'), open: true },
    ];
    const closed = parseTiles('345s456m88s');
    const winTile = parseTiles('4m')[0]; // ryanmen 5-6 -> 0 fu de espera, 0 de par, 0 de trinca!
    const doraInd = parseTiles('3m')[0]; // dora 4m (2 doras!)
    return {
      ctx: {
        closedTiles: closed,
        melds,
        winTile,
        isTsumo,
        seatWind,
        roundWind,
        doraCount: 2,
        akaDoraCount: 1,
      },
      doraInd,
      hint: 'Mão aberta só de sequências (Open Pinfu) sem nenhuma fonte de Fu no Ron sobe automaticamente para 30 Fu (nunca existe 20 Fu no Ron!).',
    };
  });

  // 8. Chanta + Yakuhai (Hatsu)
  templates.push(() => {
    const closed = parseTiles('123m789m123p789s66z');
    // Ops, para yakuhai precisa de trinca de 6z -> 123m 789m 123p 666z 99s
    const hand = parseTiles('123m789m123p666z99s');
    const winTile = parseTiles('3p')[0]; // penchan 1-2 esperando 3 (+2 Fu!)
    const doraInd = parseTiles('8s')[0]; // dora 9s (2 doras)
    return {
      ctx: {
        closedTiles: hand,
        melds: [],
        winTile,
        isTsumo,
        seatWind,
        roundWind,
        isRiichi: false,
        doraCount: 2,
      },
      doraInd,
      hint: 'Todos os grupos e o par contêm terminal ou honra -> Chanta fechada (2 Han) + Yakuhai Hatsu (1 Han). Atenção à espera Penchan (1-2 esperando 3p: +2 Fu) e trinca fechada de honra (+8 Fu)!',
    };
  });

  // 9. Chinitsu fechado (6 Han!)
  templates.push(() => {
    const hand = parseTiles('112233p456p789p55p');
    const winTile = parseTiles('5p')[0]; // tanki (+2 fu)
    const doraInd = parseTiles('8p')[0]; // dora 9p (1 dora)
    return {
      ctx: {
        closedTiles: hand,
        melds: [],
        winTile,
        isTsumo,
        seatWind,
        roundWind,
        isRiichi: false,
        doraCount: 1,
      },
      doraInd,
      hint: 'Todas as 14 peças são de Pinzu (Chinitsu fechado = 6 Han) + 123p repetida (Iipeikou = 1 Han) + 123+456+789p (Iittsu = 2 Han)! Um Baiman ou Sanbaiman gigante!',
    };
  });

  // 10. Mão com trinca de Vento (Assento / Rodada) + Par de Vento!
  templates.push(() => {
    const melds: Meld[] = [
      { type: 'pon', tiles: [EAST_WIND, EAST_WIND, EAST_WIND], open: true },
    ];
    const closed = parseTiles('234m567p456s22z');
    const winTile = parseTiles('6s')[0]; // ryanmen 4-5s
    const doraInd = parseTiles('1m')[0]; // dora 2m (1)
    return {
      ctx: {
        closedTiles: closed,
        melds,
        winTile,
        isTsumo,
        seatWind: EAST_WIND,
        roundWind: EAST_WIND,
        doraCount: 1,
      },
      doraInd,
      hint: 'Você é o Dealer (Vento Leste) na Rodada Leste! Uma trinca de Leste (Double East / Dabuton) vale 2 Han (1 do Vento da Rodada + 1 do Vento do Assento)!',
    };
  });

  // Filtrar ou sortear conforme dificuldade
  const poolIndices =
    difficulty === 'easy'
      ? [0, 1, 2, 6, 9]
      : difficulty === 'medium'
        ? [0, 1, 2, 3, 4, 6, 7, 9]
        : [2, 3, 4, 5, 7, 8, 9];

  const pickIdx = poolIndices[Math.floor(Math.random() * poolIndices.length)];
  const built = templates[pickIdx]();
  const result = evaluateWinningHand(built.ctx);

  return {
    id: `score-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
    context: built.ctx,
    doraIndicator: built.doraInd,
    doraTile: getDoraFromIndicator(built.doraInd),
    result,
    difficulty,
    hintPt: built.hint,
  };
}
