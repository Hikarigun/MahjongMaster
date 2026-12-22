import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Flame,
  RefreshCw,
  Shield,
  XCircle,
} from 'lucide-react';
import { TileId, tileToCode, tileToShortLabel } from '../engine/tiles';
import {
  TileSafetyAnalysis,
  evaluateDefenseSafety,
  generateDefenseScenario,
} from '../engine/defense';
import { MahjongTile } from './MahjongTile';
import { playError, playSuccess, playTileClick } from '../utils/sound';

interface DefenseTrainerViewProps {
  showTileLabels: boolean;
  stats: { attempts: number; safeChoices: number; streak: number };
  onRecordDefense: (isSafe: boolean) => void;
}

type DefenseFocus = 'mixed' | 'genbutsu' | 'kabe' | 'suji';

export const DefenseTrainerView: React.FC<DefenseTrainerViewProps> = ({
  showTileLabels,
  stats,
  onRecordDefense,
}) => {
  const [focus, setFocus] = useState<DefenseFocus>('mixed');
  const [scenario, setScenario] = useState(() => generateDefenseScenario('mixed'));
  const [picked, setPicked] = useState<TileId | null>(null);

  const safetyList: TileSafetyAnalysis[] = useMemo(() => {
    const allVisible = [
      scenario.doraIndicator,
      ...scenario.riichiDiscards,
      ...scenario.otherDiscardsBefore,
      ...scenario.discardsAfterRiichi,
      ...scenario.handTiles,
    ];
    return evaluateDefenseSafety({
      handTiles: scenario.handTiles,
      riichiDiscards: scenario.riichiDiscards,
      discardsAfterRiichi: scenario.discardsAfterRiichi,
      allVisibleTiles: allVisible,
      doraTiles: [scenario.doraTile],
    });
  }, [scenario]);

  const bestScore = safetyList[0]?.score ?? 0;

  const nextScenario = (f = focus) => {
    setFocus(f);
    setScenario(generateDefenseScenario(f));
    setPicked(null);
  };

  const handlePick = (tile: TileId) => {
    if (picked !== null) return;
    playTileClick();
    setPicked(tile);
    const chosen = safetyList.find((s) => s.tile === tile);
    const isGood = (chosen?.score ?? 0) >= bestScore - 6;
    if (isGood) playSuccess();
    else playError();
    onRecordDefense(isGood);
  };

  const chosenInfo = picked !== null ? safetyList.find((s) => s.tile === picked) : null;
  const bestInfo = safetyList[0];
  const isGoodChoice = Boolean(chosenInfo && chosenInfo.score >= bestScore - 6);
  const accPct = stats.attempts > 0 ? Math.round((stats.safeChoices / stats.attempts) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Shield className="h-6 w-6 text-amber-400" />
            Treino de Defesa (Betaori, Genbutsu, Kabe &amp; Suji)
          </h1>
          <p className="text-xs text-stone-400 mt-0.5">
            Leia os rios da mesa e encontre o descarte mais seguro contra um oponente em Riichi!
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs rounded-xl border border-stone-800 bg-stone-900/70 px-3.5 py-2">
          <div>
            Sobrevivência: <strong className="text-amber-300">{accPct}%</strong> ({stats.safeChoices}/{stats.attempts})
          </div>
          <div className="inline-flex items-center gap-1 text-emerald-400 font-bold">
            <Flame className="h-3.5 w-3.5" /> {stats.streak}
          </div>
        </div>
      </div>

      {/* FILTRO DE CONCEITO */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-800 bg-stone-900/60 p-3.5">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['mixed', 'Misto (Realista)'],
              ['genbutsu', 'Foco: Genbutsu (Pós-Riichi / Rio)'],
              ['kabe', 'Foco: Kabe (No-Chance / 4 Visíveis)'],
              ['suji', 'Foco: Suji (1-4-7 / 2-5-8 / 3-6-9)'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              onClick={() => nextScenario(k)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                focus === k
                  ? 'bg-amber-500 text-stone-950'
                  : 'bg-stone-950 text-stone-400 border border-stone-800 hover:text-stone-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          onClick={() => nextScenario()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-stone-950 border border-stone-700 px-3 py-1.5 text-xs font-semibold text-stone-200 hover:bg-stone-800 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Novo Cenário
        </button>
      </div>

      {/* MESA DE DEFESA */}
      <div className="felt-table rounded-2xl border border-emerald-500/30 p-5 md:p-6 space-y-5">
        {/* TOPO: OPONENTE EM RIICHI + DORA */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-xl border border-amber-400/40 bg-stone-950/65 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="riichi-pulse rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-black text-stone-950">
                  RIICHI!
                </span>
                <span className="text-xs font-bold text-white">
                  Descartes do Oponente em Riichi {scenario.dealerIsRiichi ? '(DEALER / OYA!)' : ''}
                </span>
              </div>
              <span className="text-[11px] text-amber-300/90">
                Turno {scenario.turnNumber} • Peça deitada = Declaração de Riichi
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {scenario.riichiDiscards.map((t, i) => (
                <MahjongTile
                  key={`${t}-${i}`}
                  tile={t}
                  size="sm"
                  rotated={i === scenario.riichiDiscards.length - 1}
                  showLabel={showTileLabels}
                />
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-stone-950/65 p-4 flex items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-bold text-emerald-300">Indicador de Dora</div>
              <div className="text-xs text-stone-300">
                Peça Dora: <strong className="text-amber-300 text-sm">{tileToShortLabel(scenario.doraTile)}</strong>
              </div>
              <div className="text-[11px] text-stone-400">
                Evite descartar Dora ou peças vizinhas sem segurança!
              </div>
            </div>
            <MahjongTile tile={scenario.doraIndicator} size="md" showLabel={showTileLabels} />
          </div>
        </div>

        {/* OUTROS DESCARTES DA MESA (ANTES vs DEPOIS DO RIICHI) */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-stone-950/50 p-3.5 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-stone-300">
              Descartes de Outros Jogadores ANTES do Riichi (Conte Kabe / Honras!)
            </div>
            <div className="flex flex-wrap gap-1">
              {scenario.otherDiscardsBefore.map((t, i) => (
                <MahjongTile key={`${t}-${i}`} tile={t} size="sm" showLabel={showTileLabels} />
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-sky-400/30 bg-sky-950/35 p-3.5 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
              Descartes na Mesa DEPOIS do Riichi (Passaram sem Ron!)
            </div>
            <div className="flex flex-wrap gap-1">
              {scenario.discardsAfterRiichi.map((t, i) => (
                <MahjongTile key={`${t}-${i}`} tile={t} size="sm" showLabel={showTileLabels} />
              ))}
            </div>
          </div>
        </div>

        {/* SUA MÃO */}
        <div className="pt-2 text-center">
          <p className="text-xs text-emerald-100/90 mb-3">{scenario.promptPt}</p>
          <div className="flex flex-wrap justify-center gap-1 sm:gap-1.5">
            {scenario.handTiles.map((t, idx) => {
              const info = safetyList.find((s) => s.tile === t);
              const isSafest = picked !== null && info && info.score >= bestScore - 3;
              const isDangerous = picked !== null && info && info.score < 35;
              return (
                <MahjongTile
                  key={`${t}-${idx}`}
                  tile={t}
                  size="lg"
                  showLabel={showTileLabels}
                  selected={picked === t}
                  highlighted={Boolean(isSafest)}
                  dangerBadge={Boolean(isDangerous && picked === t)}
                  onClick={picked === null ? () => handlePick(t) : undefined}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* FEEDBACK DETALHADO DE SEGURANÇA */}
      {picked !== null && chosenInfo && bestInfo && (
        <div className="space-y-4 animate-tile-pop">
          <div
            className={`rounded-2xl border p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between ${
              isGoodChoice
                ? 'border-emerald-500/45 bg-emerald-950/35'
                : 'border-rose-500/45 bg-rose-950/30'
            }`}
          >
            <div className="flex items-start gap-3">
              {isGoodChoice ? (
                <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400 mt-0.5" />
              ) : (
                <XCircle className="h-6 w-6 shrink-0 text-rose-400 mt-0.5" />
              )}
              <div>
                <h3 className="font-bold text-white">
                  {isGoodChoice
                    ? `Excelente Defesa! ${tileToCode(chosenInfo.tile)} — ${chosenInfo.badgePt} (+20 XP)`
                    : `Risco Desnecessário! ${tileToCode(chosenInfo.tile)} (${chosenInfo.badgePt}) era perigosa — o mais seguro era ${tileToCode(bestInfo.tile)} (${bestInfo.badgePt})!`}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-stone-200">{chosenInfo.explanationPt}</p>
                {!isGoodChoice && (
                  <p className="mt-1.5 text-xs text-emerald-300">
                    <strong>Melhor opção ({tileToCode(bestInfo.tile)}): </strong>
                    {bestInfo.explanationPt}
                  </p>
                )}
              </div>
            </div>

            <button
              onClick={() => nextScenario()}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-stone-950 hover:bg-amber-300 cursor-pointer"
            >
              Próximo Cenário
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* RANKING DE SEGURANÇA DA MÃO */}
          <div className="rounded-2xl border border-stone-800 bg-stone-900/60 overflow-hidden">
            <div className="border-b border-stone-800 px-4 py-3 text-xs font-bold uppercase tracking-wider text-stone-300">
              Mapa de Segurança da Sua Mão (Mais Seguro → Mais Perigoso)
            </div>
            <div className="divide-y divide-stone-800/80 max-h-96 overflow-y-auto">
              {safetyList.map((item) => {
                const barColor =
                  item.score >= 85
                    ? 'bg-emerald-500'
                    : item.score >= 65
                      ? 'bg-sky-500'
                      : item.score >= 40
                        ? 'bg-amber-500'
                        : 'bg-rose-600';
                return (
                  <div
                    key={item.tile}
                    className={`flex items-start gap-3 px-4 py-3 ${
                      item.tile === picked ? 'bg-amber-500/10' : ''
                    }`}
                  >
                    <MahjongTile tile={item.tile} size="sm" showLabel={showTileLabels} />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-white">{tileToCode(item.tile)}</span>
                        <span className="rounded bg-stone-800 px-2 py-0.5 text-[11px] font-semibold text-stone-200">
                          {item.badgePt}
                        </span>
                        {item.isDora && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-rose-600/30 border border-rose-500/40 px-1.5 py-0.5 text-[10px] font-bold text-rose-300">
                            <AlertTriangle className="h-3 w-3" /> DORA
                          </span>
                        )}
                        <span className="ml-auto text-xs font-mono font-bold text-stone-300">
                          Segurança: {item.score}/100
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-800">
                        <div className={`h-full ${barColor}`} style={{ width: `${item.score}%` }} />
                      </div>
                      <p className="mt-1.5 text-xs text-stone-400 leading-relaxed">
                        {item.explanationPt}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
