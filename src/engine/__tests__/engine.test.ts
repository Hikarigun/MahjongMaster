import { describe, expect, it } from 'vitest';
import {
  CHUN_DRAGON,
  EAST_WIND,
  HAKU_DRAGON,
  HATSU_DRAGON,
  NORTH_WIND,
  SOUTH_WIND,
  countsFromTiles,
  getDoraFromIndicator,
  parseTiles,
  tileToCode,
} from '../tiles';
import {
  analyzeDiscards,
  calculateChiitoitsuShanten,
  calculateKokushiShanten,
  calculateShanten,
  getWinningTiles,
} from '../shanten';
import { evaluateWinningHand } from '../yaku';
import { evaluateDefenseSafety } from '../defense';
import { generateScoringPuzzle } from '../scoringQuiz';
import {
  createNewGame,
  getLiveCoachAdvice,
  humanDiscard,
  humanRespondClaim,
  humanTsumo,
  canPlayerTsumo,
  stepAiTurn,
} from '../game';
import { WWYD_SCENARIOS, YAKU_CATALOG } from '../../data/curriculum';
import { GLOSSARY_TERMS } from '../../data/glossary';
import {
  YAKU_MISSIONS,
  analyzeMissionProgress,
  createYakuMission,
  missionDiscardTile,
  missionRespondOffer,
} from '../yakuTrainer';

describe('Tiles & Dora', () => {
  it('calcula dora corretamente incluindo voltas de 9->1 e honras', () => {
    expect(tileToCode(getDoraFromIndicator(parseTiles('1m')[0]))).toBe('2m');
    expect(tileToCode(getDoraFromIndicator(parseTiles('9m')[0]))).toBe('1m');
    expect(tileToCode(getDoraFromIndicator(parseTiles('9p')[0]))).toBe('1p');
    expect(tileToCode(getDoraFromIndicator(NORTH_WIND))).toBe('1z'); // N -> E
    expect(tileToCode(getDoraFromIndicator(CHUN_DRAGON))).toBe('5z'); // Chun -> Haku
    expect(tileToCode(getDoraFromIndicator(HAKU_DRAGON))).toBe('6z'); // Haku -> Hatsu
  });
});

describe('Shanten, Waits & Ukeire', () => {
  it('identifica mão completa (-1), tenpai (0) e 1-shanten (1)', () => {
    const complete = countsFromTiles(parseTiles('123m456p789s234m55z'));
    expect(calculateShanten(complete).shanten).toBe(-1);

    const tenpai = countsFromTiles(parseTiles('123m456p789s23m55z'));
    expect(calculateShanten(tenpai).shanten).toBe(0);
    const waits = getWinningTiles(tenpai).map((t) => tileToCode(t));
    expect(waits).toEqual(['1m', '4m']);

    const iishanten = countsFromTiles(parseTiles('123m456p78s23m55z9p'));
    expect(calculateShanten(iishanten).shanten).toBe(1);
  });

  it('calcula 9 esperas para Chuuren Poutou (1112345678999m)', () => {
    const chuuren13 = countsFromTiles(parseTiles('1112345678999m'));
    expect(calculateShanten(chuuren13).shanten).toBe(0);
    const waits = getWinningTiles(chuuren13).map((t) => tileToCode(t));
    expect(waits).toEqual(['1m', '2m', '3m', '4m', '5m', '6m', '7m', '8m', '9m']);
  });

  it('não permite 4 cópias iguais contarem como 2 pares no Chiitoitsu', () => {
    const fourOfAKind = countsFromTiles(parseTiles('1111m22m33p44p55s66s'));
    // Tem apenas 6 tipos únicos e 6 pares -> precisa de 1 tipo novo -> shanten = 1
    expect(calculateChiitoitsuShanten(fourOfAKind)).toBe(1);

    const trueChiitoi = countsFromTiles(parseTiles('11m22m33p44p55s66s77z'));
    expect(calculateChiitoitsuShanten(trueChiitoi)).toBe(-1);
  });

  it('calcula Kokushi Musou 13-esperas corretamente', () => {
    const kokushi13 = countsFromTiles(parseTiles('19m19p19s1234567z'));
    expect(calculateKokushiShanten(kokushi13)).toBe(0);
    expect(getWinningTiles(kokushi13).length).toBe(13);
  });

  it('não conta 5ª cópia como espera válida', () => {
    // 1111m + 234p + 567s + 777z -> falta par no 1m, mas já tem 4x 1m na mão!
    const impossible = countsFromTiles(parseTiles('1111m234p567s777z'));
    const waits = getWinningTiles(impossible);
    expect(waits).not.toContain(parseTiles('1m')[0]);
  });

  it('analisa descartes de eficiência corretamente cortando honra isolada', () => {
    // Mão clara: 23m 456p 678s 34s 55p + 1z (isolada!) + 9m? Não: 23m 456p 678s 345s 55p 1z = 14 peças em Tenpai cortando 1z!
    const hand14 = countsFromTiles(parseTiles('23m456p678s345s55p1z'));
    const analysis = analyzeDiscards(hand14, hand14, 0, true);
    expect(tileToCode(analysis[0].discard)).toBe('1z');
    expect(analysis[0].shanten).toBe(0);
    expect(analysis[0].ukeireCount).toBe(8); // 4x 1m + 4x 4m
  });
});

describe('Yaku, Fu e Pontuação', () => {
  it('Pinfu + Menzen Tsumo = 2 han 20 fu (400/700 = 1500 non-dealer)', () => {
    const res = evaluateWinningHand({
      closedTiles: parseTiles('234m567p234s789s33m'),
      melds: [],
      winTile: parseTiles('2m')[0], // ryanmen 3-4m esperando 2-5m
      isTsumo: true,
      seatWind: SOUTH_WIND,
      roundWind: EAST_WIND,
    });
    expect(res.valid).toBe(true);
    expect(res.yakus.map((y) => y.id)).toContain('pinfu');
    expect(res.yakus.map((y) => y.id)).toContain('menzen_tsumo');
    expect(res.totalHan).toBe(2);
    expect(res.fu).toBe(20);
    expect(res.tsumoNonDealerPay).toBe(400);
    expect(res.tsumoDealerPay).toBe(700);
    expect(res.totalPoints).toBe(1500);
  });

  it('Pinfu + Ron fechado = 1 han 30 fu (1000 non-dealer)', () => {
    const res = evaluateWinningHand({
      closedTiles: parseTiles('123m567p234s678s33m'),
      melds: [],
      winTile: parseTiles('6s')[0], // ryanmen 7-8s esperando 6-9s
      isTsumo: false,
      seatWind: SOUTH_WIND,
      roundWind: EAST_WIND,
    });
    expect(res.valid).toBe(true);
    expect(res.yakus.map((y) => y.id)).toEqual(['pinfu']);
    expect(res.fu).toBe(30);
    expect(res.ronPayment).toBe(1000);
  });

  it('Chiitoitsu = 2 han 25 fu fixo (1600 non-dealer Ron)', () => {
    const res = evaluateWinningHand({
      closedTiles: parseTiles('11m33m55p77p22s99s55z'),
      melds: [],
      winTile: parseTiles('5z')[0],
      isTsumo: false,
      seatWind: SOUTH_WIND,
      roundWind: EAST_WIND,
    });
    expect(res.valid).toBe(true);
    expect(res.yakus.map((y) => y.id)).toContain('chiitoitsu');
    expect(res.fu).toBe(25);
    expect(res.ronPayment).toBe(1600);
  });

  it('Rejeita mão SEM YAKU mesmo tendo 4 Doras', () => {
    const res = evaluateWinningHand({
      closedTiles: parseTiles('123m456p789s22m'),
      melds: [{ type: 'chi', tiles: parseTiles('345s'), open: true }],
      winTile: parseTiles('1m')[0],
      isTsumo: false,
      seatWind: SOUTH_WIND,
      roundWind: EAST_WIND,
      doraCount: 4,
    });
    expect(res.valid).toBe(false);
  });

  it('Open Pinfu com Tanyao no Ron sobe para 30 Fu (1000 pts)', () => {
    const res = evaluateWinningHand({
      closedTiles: parseTiles('234m567p44s'),
      melds: [
        { type: 'chi', tiles: parseTiles('345s'), open: true },
        { type: 'chi', tiles: parseTiles('678m'), open: true },
      ],
      winTile: parseTiles('2m')[0],
      isTsumo: false,
      seatWind: SOUTH_WIND,
      roundWind: EAST_WIND,
    });
    expect(res.valid).toBe(true);
    expect(res.yakus.map((y) => y.id)).toEqual(['tanyao']);
    expect(res.fu).toBe(30);
    expect(res.ronPayment).toBe(1000);
  });

  it('Sanankou conta no Tsumo mas NÃO conta se a 3ª trinca foi aberta por Ron', () => {
    const base = {
      closedTiles: parseTiles('222m555p888s345m66p'),
      melds: [],
      winTile: parseTiles('8s')[0], // completou a trinca de 8s!
      seatWind: SOUTH_WIND,
      roundWind: EAST_WIND,
    };
    const resTsumo = evaluateWinningHand({ ...base, isTsumo: true });
    expect(resTsumo.yakus.map((y) => y.id)).toContain('sanankou');

    const resRon = evaluateWinningHand({ ...base, isTsumo: false });
    expect(resRon.yakus.map((y) => y.id)).not.toContain('sanankou');
  });

  it('Reconhece Yakuman Daisangen (32000 non-dealer / 48000 dealer)', () => {
    const res = evaluateWinningHand({
      closedTiles: parseTiles('234m55p555z666z777z'),
      melds: [],
      winTile: parseTiles('2m')[0],
      isTsumo: false,
      seatWind: EAST_WIND,
      roundWind: EAST_WIND,
    });
    expect(res.valid).toBe(true);
    expect(res.isYakuman).toBe(true);
    expect(res.yakus.map((y) => y.id)).toContain('daisangen');
    expect(res.ronPayment).toBe(48000);
  });

  it('Todos os puzzles gerados pelo scoringQuiz são mãos válidas', () => {
    for (let i = 0; i < 30; i++) {
      const diff = (['easy', 'medium', 'hard'] as const)[i % 3];
      const p = generateScoringPuzzle(diff);
      expect(p.result.valid).toBe(true);
      expect(p.result.totalPoints).toBeGreaterThan(0);
    }
  });
});

describe('Motor de Defesa (Genbutsu, Suji, Kabe)', () => {
  it('Prioriza Genbutsu > Honra 4ª cópia > Kabe > Suji > Musuji central', () => {
    const hand = parseTiles('1m2p5s5z6s');
    // 1m é genbutsu (no rio do riichi)
    // 2p tem Kabe (quatro 3p visíveis!)
    // 5z tem 4 cópias visíveis (3 na mesa + 1 na mão)
    // 6s é musuji central perigoso
    const analysis = evaluateDefenseSafety({
      handTiles: hand,
      riichiDiscards: parseTiles('1m9p'),
      discardsAfterRiichi: [],
      allVisibleTiles: [...hand, ...parseTiles('3333p555z1m9p')],
      doraTiles: parseTiles('6s'),
    });
    const byCode = new Map(analysis.map((a) => [tileToCode(a.tile), a]));
    expect(byCode.get('1m')!.score).toBe(100);
    expect(byCode.get('5z')!.score).toBeGreaterThanOrEqual(98);
    expect(byCode.get('2p')!.category).toBe('kabe_no_chance');
    expect(byCode.get('2p')!.score).toBeGreaterThan(byCode.get('6s')!.score);
    expect(byCode.get('6s')!.isDora).toBe(true);
  });
});

describe('Simulador de Partida 4 Jogadores', () => {
  it('executa uma rodada completa preservando a soma total de pontos (100000)', () => {
    let state = createNewGame('single', true);
    let safetySteps = 0;

    while (state.phase !== 'round_over' && state.phase !== 'match_over' && safetySteps < 400) {
      safetySteps++;
      if (state.phase === 'ai_thinking') {
        state = stepAiTurn(state);
      } else if (state.phase === 'claim_prompt') {
        const ron = state.availableClaims.find((c) => c.type === 'ron');
        state = humanRespondClaim(state, ron ?? 'pass');
      } else if (state.phase === 'player_turn') {
        const human = state.players[0];
        if (canPlayerTsumo(state, human)) {
          state = humanTsumo(state);
        } else if (human.isRiichi && human.drawnTile) {
          state = humanDiscard(state, human.drawnTile.uid, false);
        } else {
          const advice = getLiveCoachAdvice(state);
          const allClosed = human.drawnTile ? [...human.hand, human.drawnTile] : human.hand;
          const target =
            allClosed.find((t) => t.tile === advice.bestTile) ?? allClosed[allClosed.length - 1];
          state = humanDiscard(state, target.uid, false);
        }
      }
    }

    expect(state.phase).toBe('round_over');
    expect(state.roundSummary).not.toBeNull();

    // Soma dos pontos dos 4 jogadores + riichi sticks que eventualmente sobraram num ryukyoku = 100000
    const riichiLeftOnTable =
      state.roundSummary?.type === 'ryukyoku' ? state.riichiSticks * 1000 : 0;
    const totalScore =
      state.players.reduce((s, p) => s + p.score, 0) + riichiLeftOnTable;
    expect(totalScore).toBe(100000);
  });
});

describe('Integridade do Currículo (WWYD e Catálogo Yaku)', () => {
  it('todos os cenários WWYD possuem exatamente 14 peças e melhores descartes válidos', () => {
    for (const sc of WWYD_SCENARIOS) {
      const tiles = parseTiles(sc.handNotation);
      expect(tiles.length, `Cenário ${sc.id} deveria ter 14 peças`).toBe(14);
      const codes = tiles.map((t) => tileToCode(t));
      for (const best of sc.bestDiscards) {
        expect(codes, `Melhor descarte ${best} deve existir em ${sc.id}`).toContain(best);
      }
    }
  });

  it('todos os exemplos do catálogo de Yaku têm 14 peças válidas', () => {
    for (const y of YAKU_CATALOG) {
      const tiles = parseTiles(y.exampleTiles);
      expect(tiles.length, `Exemplo de ${y.id} deve ter 14 peças`).toBe(14);
    }
  });

  it('glossário possui termos únicos e exemplos válidos', () => {
    const ids = new Set<string>();
    expect(GLOSSARY_TERMS.length).toBeGreaterThanOrEqual(45);
    for (const term of GLOSSARY_TERMS) {
      expect(ids.has(term.id), `Termo duplicado ${term.id}`).toBe(false);
      ids.add(term.id);
      if (term.exampleTiles) {
        expect(parseTiles(term.exampleTiles).length).toBeGreaterThan(0);
      }
    }
  });

  it('todas as 12 Missões de Yaku inicializam, analisam progresso e avançam turnos corretamente', () => {
    expect(YAKU_MISSIONS.length).toBe(12);
    for (const m of YAKU_MISSIONS) {
      // Exemplo da missão tem 14 peças válidas e ativa o Yaku alvo na engine
      const exTiles = parseTiles(m.exampleNotation);
      expect(exTiles.length, `Exemplo da missão ${m.id}`).toBe(14);
      const exEval = evaluateWinningHand({
        closedTiles: exTiles,
        melds: [],
        winTile: exTiles[0],
        isTsumo: true,
        seatWind: SOUTH_WIND,
        roundWind: EAST_WIND,
      });
      expect(
        exEval.yakus.some((y) => m.acceptedYakuIds.includes(y.id)),
        `Exemplo de ${m.id} deveria ativar ${m.acceptedYakuIds.join('/')}, mas obteve ${exEval.yakus.map((y) => y.id).join(',')}`
      ).toBe(true);

      // Fluxo de simulação por 4 turnos
      let st = createYakuMission(m.id);
      expect(st.hand.length).toBe(13);
      expect(st.drawnTile).not.toBeNull();
      const progress = analyzeMissionProgress(st);
      expect(progress.checklist.length).toBeGreaterThan(0);

      for (let step = 0; step < 4 && (st.phase === 'player_discard' || st.phase === 'table_offer'); step++) {
        if (st.phase === 'table_offer') {
          st = missionRespondOffer(st, 'pass');
        } else {
          const toDiscard = st.drawnTile ?? st.hand[0];
          st = missionDiscardTile(st, toDiscard.uid);
        }
      }
      expect(st.discards.length).toBeGreaterThan(0);
    }
  });
});
