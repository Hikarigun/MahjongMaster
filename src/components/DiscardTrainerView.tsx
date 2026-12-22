import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Flame,
  Info,
  RefreshCw,
  Sparkles,
  Target,
  XCircle,
  Play,
} from 'lucide-react';
import {
  TileId,
  countsFromTiles,
  getDoraFromIndicator,
  parseTiles,
  tileToCode,
} from '../engine/tiles';
import {
  DiscardOption,
  analyzeDiscards,
  calculateShanten,
  generateTrainingHand,
} from '../engine/shanten';
import { WWYD_SCENARIOS } from '../data/curriculum';
import { MahjongTile } from './MahjongTile';
import { playError, playSuccess, playTileClick } from '../utils/sound';

interface DiscardTrainerViewProps {
  showTileLabels: boolean;
  stats: { attempts: number; optimal: number; streak: number; bestStreak: number };
  wwydStats: { attempts: number; correct: number };
  onRecordEfficiency: (isOptimal: boolean) => void;
  onRecordWwyd: (correct: boolean) => void;
}

type EffFilter = 'mixed' | '1sh' | '2sh' | 'no-honors' | 'chinitsu';

function makeHandForFilter(filter: EffFilter): TileId[] {
  if (filter === '1sh') return generateTrainingHand({ targetShanten: 1, mode: 'standard' });
  if (filter === '2sh') return generateTrainingHand({ targetShanten: 2, mode: 'standard' });
  if (filter === 'no-honors') return generateTrainingHand({ targetShanten: 1, mode: 'no-honors' });
  if (filter === 'chinitsu') return generateTrainingHand({ mode: 'chinitsu' });
  const target = Math.random() < 0.55 ? 1 : 2;
  return generateTrainingHand({ targetShanten: target, mode: 'standard' });
}

export const DiscardTrainerView: React.FC<DiscardTrainerViewProps> = ({
  showTileLabels,
  stats,
  wwydStats,
  onRecordEfficiency,
  onRecordWwyd,
}) => {
  const [subMode, setSubMode] = useState<'efficiency' | 'wwyd'>('efficiency');
  const [filter, setFilter] = useState<EffFilter>('mixed');

  // Estado do modo Eficiência Infinita + Continuar Mão (Solo Run)
  const [hand, setHand] = useState<TileId[]>(() => makeHandForFilter('mixed'));
  const [drawnTilesHistory, setDrawnTilesHistory] = useState<TileId[]>([]);
  const [selectedDiscard, setSelectedDiscard] = useState<TileId | null>(null);
  const [stepCount, setStepCount] = useState(1);

  // Estado do modo WWYD Curado
  const [wwydIdx, setWwydIdx] = useState(0);
  const [wwydPicked, setWwydPicked] = useState<TileId | null>(null);

  const visibleCounts = useMemo(() => {
    const c = countsFromTiles([...hand, ...drawnTilesHistory]);
    return c;
  }, [hand, drawnTilesHistory]);

  const currentShanten = useMemo(() => calculateShanten(countsFromTiles(hand)).shanten, [hand]);

  const analysis: DiscardOption[] = useMemo(() => {
    return analyzeDiscards(countsFromTiles(hand), visibleCounts, 0, true);
  }, [hand, visibleCounts]);

  const handleNewHand = (nextFilter = filter) => {
    setFilter(nextFilter);
    setHand(makeHandForFilter(nextFilter));
    setDrawnTilesHistory([]);
    setSelectedDiscard(null);
    setStepCount(1);
  };

  const handlePickEfficiency = (tile: TileId) => {
    if (selectedDiscard !== null) return;
    playTileClick();
    setSelectedDiscard(tile);
    const chosen = analysis.find((a) => a.discard === tile);
    const isOpt = Boolean(chosen?.isOptimal);
    if (isOpt) playSuccess();
    else playError();
    onRecordEfficiency(isOpt);
  };

  const handleContinueHand = () => {
    if (selectedDiscard === null) return;
    // Remove a peça descartada e compra uma peça aleatória viva da muralha!
    const nextHand = [...hand];
    const idx = nextHand.indexOf(selectedDiscard);
    if (idx !== -1) nextHand.splice(idx, 1);

    const nextDiscards = [...drawnTilesHistory, selectedDiscard];
    const used = countsFromTiles([...nextHand, ...nextDiscards]);

    // Monta pool coerente com o filtro
    const candidates: TileId[] = [];
    const maxTile = filter === 'no-honors' ? 27 : 34;
    if (filter === 'chinitsu') {
      const base = hand[0] < 9 ? 0 : hand[0] < 18 ? 9 : 18;
      for (let t = base; t < base + 9; t++) {
        for (let k = used[t]; k < 4; k++) candidates.push(t);
      }
    } else {
      for (let t = 0; t < maxTile; t++) {
        for (let k = used[t]; k < 4; k++) candidates.push(t);
      }
    }

    if (candidates.length === 0) {
      handleNewHand();
      return;
    }

    const drawn = candidates[Math.floor(Math.random() * candidates.length)];
    nextHand.push(drawn);
    nextHand.sort((a, b) => a - b);

    setHand(nextHand);
    setDrawnTilesHistory(nextDiscards);
    setSelectedDiscard(null);
    setStepCount((s) => s + 1);
  };

  const chosenOption = selectedDiscard !== null
    ? analysis.find((a) => a.discard === selectedDiscard)
    : null;
  const bestOption = analysis[0];

  // WWYD
  const scenario = WWYD_SCENARIOS[wwydIdx];
  const wwydHand = useMemo(() => parseTiles(scenario.handNotation), [scenario]);
  const wwydDoraInd = useMemo(() => parseTiles(scenario.doraIndicator)[0], [scenario]);
  const wwydDora = useMemo(() => getDoraFromIndicator(wwydDoraInd), [wwydDoraInd]);

  const handlePickWwyd = (tile: TileId) => {
    if (wwydPicked !== null) return;
    playTileClick();
    setWwydPicked(tile);
    const code = tileToCode(tile);
    const isBest = scenario.bestDiscards.includes(code);
    const isAcc = scenario.acceptableDiscards?.includes(code) ?? false;
    if (isBest || isAcc) playSuccess();
    else playError();
    onRecordWwyd(isBest || isAcc);
  };

  const accPct = stats.attempts > 0 ? Math.round((stats.optimal / stats.attempts) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* CABEÇALHO + SWITCH MODO */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Target className="h-6 w-6 text-emerald-400" />
            Treino de Descarte (Eficiência &amp; WWYD)
          </h1>
          <p className="text-xs text-stone-400 mt-0.5">
            O treino mais poderoso para melhorar rapidamente: maximize seu Shanten e Ukeire (peças úteis).
          </p>
        </div>

        <div className="flex rounded-xl bg-stone-900 p-1 border border-stone-800">
          <button
            onClick={() => setSubMode('efficiency')}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              subMode === 'efficiency' ? 'bg-emerald-600 text-white' : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            Eficiência Infinita (Ukeire)
          </button>
          <button
            onClick={() => setSubMode('wwyd')}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              subMode === 'wwyd' ? 'bg-amber-500 text-stone-950' : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            Dilemas de Torneio ({WWYD_SCENARIOS.length})
          </button>
        </div>
      </div>

      {subMode === 'efficiency' ? (
        <div className="space-y-5">
          {/* BARRA DE CONTROLES E STATS */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-800 bg-stone-900/60 p-3.5">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['mixed', 'Misto (1-2 sh)'],
                  ['1sh', '1-Shanten (Crítico!)'],
                  ['2sh', '2-Shanten (5 Blocos)'],
                  ['no-honors', 'Sem Honras'],
                  ['chinitsu', 'Chinitsu Pro'],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  onClick={() => handleNewHand(k)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                    filter === k
                      ? 'bg-emerald-600 text-white'
                      : 'bg-stone-950 text-stone-400 border border-stone-800 hover:text-stone-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4 text-xs">
              <div className="text-stone-400">
                Precisão: <strong className="text-emerald-400">{accPct}%</strong> ({stats.optimal}/{stats.attempts})
              </div>
              <div className="inline-flex items-center gap-1 text-amber-300 font-bold">
                <Flame className="h-3.5 w-3.5" />
                {stats.streak} <span className="text-stone-500 font-normal">(rec: {stats.bestStreak})</span>
              </div>
            </div>
          </div>

          {/* MESA DE FELTRO COM A MÃO */}
          <div className="felt-table rounded-2xl border border-emerald-500/30 p-5 md:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-stone-950/70 border border-emerald-400/30 px-2.5 py-1 text-xs font-bold text-emerald-300">
                  Turno #{stepCount}
                </span>
                <span className="rounded-lg bg-stone-950/70 border border-white/10 px-2.5 py-1 text-xs font-semibold text-stone-200">
                  {currentShanten === -1
                    ? 'TSUMO! MÃO COMPLETA!'
                    : currentShanten === 0
                      ? 'Estado atual: TENPAI (0-shanten)'
                      : `Estado atual: ${currentShanten}-Shanten`}
                </span>
              </div>
              <button
                onClick={() => handleNewHand()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-stone-950/70 border border-white/15 px-3 py-1.5 text-xs font-semibold text-stone-200 hover:bg-stone-900 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Nova Mão
              </button>
            </div>

            {/* DESCARTES ANTERIORES (SE ESTIVER CONTINUANDO A MÃO) */}
            {drawnTilesHistory.length > 0 && (
              <div className="rounded-xl bg-stone-950/45 border border-white/10 p-3">
                <div className="text-[11px] font-semibold text-emerald-200/75 mb-1.5">
                  Seus descartes anteriores nesta mão (contados como mortos na muralha):
                </div>
                <div className="flex flex-wrap gap-1">
                  {drawnTilesHistory.map((t, i) => (
                    <MahjongTile key={`${t}-${i}`} tile={t} size="xs" showLabel={showTileLabels} />
                  ))}
                </div>
              </div>
            )}

            {currentShanten === -1 ? (
              <div className="rounded-xl bg-amber-500/20 border border-amber-400/50 p-5 text-center space-y-3">
                <div className="text-2xl font-black text-amber-300">TSUMO! Você completou a mão em {stepCount} turnos!</div>
                <div className="flex flex-wrap justify-center gap-1">
                  {hand.map((t, idx) => (
                    <MahjongTile key={`${t}-${idx}`} tile={t} size="lg" showLabel={showTileLabels} />
                  ))}
                </div>
                <button
                  onClick={() => handleNewHand()}
                  className="rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-stone-950 hover:bg-amber-300 cursor-pointer"
                >
                  Treinar Próxima Mão →
                </button>
              </div>
            ) : (
              <>
                <div className="text-center">
                  <p className="text-xs font-medium text-emerald-100/85 mb-3">
                    {selectedDiscard === null
                      ? 'Clique na peça que você DESCARTARIA para maximizar a velocidade da mão:'
                      : 'Resultado da sua decisão abaixo — clique em "Nova Mão" ou "Comprar e Continuar"!'}
                  </p>
                  <div className="flex flex-wrap justify-center gap-1 sm:gap-1.5">
                    {hand.map((t, idx) => {
                      const isBest = selectedDiscard !== null && bestOption && bestOption.discard === t;
                      const isPicked = selectedDiscard === t;
                      return (
                        <MahjongTile
                          key={`${t}-${idx}`}
                          tile={t}
                          size="lg"
                          showLabel={showTileLabels}
                          selected={isPicked}
                          highlighted={Boolean(isBest)}
                          onClick={selectedDiscard === null ? () => handlePickEfficiency(t) : undefined}
                        />
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* PAINEL DE FEEDBACK E RANKING DE UKEIRE */}
          {selectedDiscard !== null && chosenOption && bestOption && (
            <div className="space-y-4 animate-tile-pop">
              <div
                className={`rounded-2xl border p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between ${
                  chosenOption.isOptimal
                    ? 'border-emerald-500/45 bg-emerald-950/35'
                    : 'border-amber-500/45 bg-amber-950/25'
                }`}
              >
                <div className="flex items-start gap-3">
                  {chosenOption.isOptimal ? (
                    <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400 mt-0.5" />
                  ) : (
                    <XCircle className="h-6 w-6 shrink-0 text-amber-400 mt-0.5" />
                  )}
                  <div>
                    <h3 className="font-bold text-white text-base">
                      {chosenOption.isOptimal
                        ? `Perfeito! Cortar ${tileToCode(chosenOption.discard)} é o descarte ÓTIMO! (+15 XP)`
                        : `Cortou ${tileToCode(chosenOption.discard)} (${chosenOption.ukeireCount} peças úteis) — Melhor era ${tileToCode(bestOption.discard)} (${bestOption.ukeireCount} peças úteis)`}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-200">
                      {chosenOption.reasonPt}
                    </p>
                    {!chosenOption.isOptimal && (
                      <p className="mt-1 text-xs text-emerald-300">
                        <strong>Por que {tileToCode(bestOption.discard)} vence: </strong>
                        {bestOption.reasonPt}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    onClick={handleContinueHand}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-950/60 px-3.5 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-900/70 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Comprar Próxima Peça
                  </button>
                  <button
                    onClick={() => handleNewHand()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-stone-950 hover:bg-amber-300 cursor-pointer"
                  >
                    Próxima Mão
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* TABELA DE TODOS OS DESCARTES */}
              <div className="rounded-2xl border border-stone-800 bg-stone-900/60 overflow-hidden">
                <div className="border-b border-stone-800 px-4 py-3 flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-stone-300">
                    Comparação Completa de Eficiência (Ukeire)
                  </h4>
                  <span className="text-[11px] text-stone-400">
                    Ordenado por Shanten → Aceitação (Ukeire) → Forma 2º Nível
                  </span>
                </div>
                <div className="divide-y divide-stone-800/80 max-h-96 overflow-y-auto">
                  {analysis.slice(0, 8).map((opt, idx) => {
                    const isYours = opt.discard === selectedDiscard;
                    return (
                      <div
                        key={opt.discard}
                        className={`flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${
                          isYours
                            ? 'bg-amber-500/10'
                            : opt.isOptimal
                              ? 'bg-emerald-500/5'
                              : ''
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-5 text-xs font-bold text-stone-500">#{idx + 1}</span>
                          <MahjongTile tile={opt.discard} size="sm" showLabel={showTileLabels} />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-white">
                                Cortar {tileToCode(opt.discard)}
                              </span>
                              {opt.isOptimal && (
                                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                                  ÓTIMO
                                </span>
                              )}
                              {isYours && (
                                <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                                  SUA ESCOLHA
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-stone-400">
                              {opt.shanten === 0 ? 'Tenpai!' : `${opt.shanten}-shanten`} •{' '}
                              <strong className="text-stone-100">{opt.ukeireCount} peças úteis</strong>{' '}
                              ({opt.ukeireTiles.length} tipos)
                              {opt.shanten === 1 && opt.nextAvgUkeire > 0 && (
                                <span className="text-sky-300">
                                  {' '}• Média Tenpai: {opt.nextAvgUkeire} esperas
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1 sm:max-w-md sm:justify-end">
                          {opt.ukeireTiles.map((u) => (
                            <div
                              key={u.tile}
                              className="inline-flex items-center gap-0.5 rounded bg-stone-950 border border-stone-800 px-1 py-0.5"
                              title={`${tileToCode(u.tile)}: ${u.remaining} cópias restantes`}
                            >
                              <MahjongTile tile={u.tile} size="xs" />
                              <span className="text-[10px] font-bold text-emerald-300 pr-0.5">
                                ×{u.remaining}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* MODO WWYD CURADO */
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-stone-800 bg-stone-900/60 p-3.5">
            <div className="flex flex-wrap gap-1.5">
              {WWYD_SCENARIOS.map((sc, i) => (
                <button
                  key={sc.id}
                  onClick={() => {
                    setWwydIdx(i);
                    setWwydPicked(null);
                  }}
                  className={`h-8 w-8 rounded-lg text-xs font-bold transition cursor-pointer ${
                    i === wwydIdx
                      ? 'bg-amber-400 text-stone-950'
                      : 'bg-stone-950 text-stone-400 border border-stone-800 hover:text-white'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <div className="text-xs text-stone-400">
              Acertos WWYD: <strong className="text-amber-300">{wwydStats.correct}/{wwydStats.attempts}</strong>
            </div>
          </div>

          <div className="felt-table rounded-2xl border border-emerald-500/30 p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-400/30 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                  <Sparkles className="h-3 w-3" />
                  {scenario.conceptTag}
                </span>
                <h2 className="mt-2 text-xl font-extrabold text-white">
                  Cenário #{wwydIdx + 1}: {scenario.title}
                </h2>
                <p className="mt-1 text-xs text-emerald-100/85">{scenario.contextPt}</p>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-stone-950/65 border border-white/10 px-3.5 py-2">
                <div className="text-right text-[11px]">
                  <div className="text-stone-400">Rodada: <strong className="text-white">{scenario.roundWind}</strong></div>
                  <div className="text-stone-400">Assento: <strong className="text-amber-300">{scenario.seatWind}</strong></div>
                  <div className="text-stone-400">Dora = <strong className="text-emerald-300">{tileToCode(wwydDora)}</strong></div>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-[9px] uppercase text-stone-400 mb-0.5">Indicador</span>
                  <MahjongTile tile={wwydDoraInd} size="sm" showLabel={showTileLabels} />
                </div>
              </div>
            </div>

            <div className="text-center pt-2">
              <p className="text-xs text-emerald-100/80 mb-3">
                O que você descartaria nesta situação de torneio? Clique na peça:
              </p>
              <div className="flex flex-wrap justify-center gap-1 sm:gap-1.5">
                {wwydHand.map((t, idx) => {
                  const code = tileToCode(t);
                  const isBest = wwydPicked !== null && scenario.bestDiscards.includes(code);
                  return (
                    <MahjongTile
                      key={`${t}-${idx}`}
                      tile={t}
                      size="lg"
                      showLabel={showTileLabels}
                      selected={wwydPicked === t}
                      highlighted={isBest}
                      onClick={wwydPicked === null ? () => handlePickWwyd(t) : undefined}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {wwydPicked !== null && (
            <div className="rounded-2xl border border-stone-700 bg-stone-900/80 p-5 space-y-3 animate-tile-pop">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {scenario.bestDiscards.includes(tileToCode(wwydPicked)) ? (
                    <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                  ) : scenario.acceptableDiscards?.includes(tileToCode(wwydPicked)) ? (
                    <Info className="h-6 w-6 text-sky-400" />
                  ) : (
                    <XCircle className="h-6 w-6 text-rose-400" />
                  )}
                  <h3 className="font-bold text-white">
                    {scenario.bestDiscards.includes(tileToCode(wwydPicked))
                      ? `Jogada de Mestre! ${tileToCode(wwydPicked)} é o descarte recomendado!`
                      : scenario.acceptableDiscards?.includes(tileToCode(wwydPicked))
                        ? `${tileToCode(wwydPicked)} é aceitável — mas ${scenario.bestDiscards.join(' / ')} é ligeiramente superior.`
                        : `Você cortou ${tileToCode(wwydPicked)} — o ideal aqui é ${scenario.bestDiscards.join(' ou ')}.`}
                  </h3>
                </div>
                <button
                  onClick={() => {
                    setWwydIdx((wwydIdx + 1) % WWYD_SCENARIOS.length);
                    setWwydPicked(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-stone-950 hover:bg-amber-300 cursor-pointer"
                >
                  Próximo Cenário
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              <p className="text-sm leading-relaxed text-stone-200">{scenario.explanationPt}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
