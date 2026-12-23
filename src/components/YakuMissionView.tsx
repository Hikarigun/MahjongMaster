import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bot,
  CheckCircle2,
  ChevronRight,
  Circle,
  Flame,
  HelpCircle,
  Lock,
  RefreshCw,
  Shuffle,
  Sparkles,
  Trophy,
  Unlock,
} from 'lucide-react';
import {
  YAKU_MISSIONS,
  YakuMissionId,
  YakuMissionState,
  analyzeMissionProgress,
  canDeclareMissionTsumo,
  createYakuMission,
  missionDeclareTsumo,
  missionDiscardTile,
  missionRespondOffer,
} from '../engine/yakuTrainer';
import { getDoraFromIndicator, tileToShortLabel } from '../engine/tiles';
import { MahjongTile } from './MahjongTile';
import { TileRow } from './TileRow';
import { playError, playSuccess, playTileClick, playWin } from '../utils/sound';

interface YakuMissionViewProps {
  showTileLabels: boolean;
  missionStats: { attempts: number; completed: number; completedIds: string[] };
  onRecordYakuMission: (missionId: string, success: boolean) => void;
}

export const YakuMissionView: React.FC<YakuMissionViewProps> = ({
  showTileLabels,
  missionStats,
  onRecordYakuMission,
}) => {
  const [selectedMissionId, setSelectedMissionId] = useState<YakuMissionId>('tanyao');
  const [state, setState] = useState<YakuMissionState>(() => createYakuMission('tanyao'));
  const [coachOn, setCoachOn] = useState(true);
  const [showRules, setShowRules] = useState(false);

  const recordedKeyRef = useRef<string>('');

  const startMission = (id: YakuMissionId) => {
    setSelectedMissionId(id);
    recordedKeyRef.current = '';
    setState(createYakuMission(id));
  };

  const startRandomMission = () => {
    const pick = YAKU_MISSIONS[Math.floor(Math.random() * YAKU_MISSIONS.length)];
    startMission(pick.id);
  };

  // Registra vitória ou derrota uma única vez por tentativa
  useEffect(() => {
    if (state.phase !== 'won' && state.phase !== 'failed') return;
    const key = `${state.mission.id}-${state.turn}-${state.discards.length}-${state.phase}`;
    if (recordedKeyRef.current === key) return;
    recordedKeyRef.current = key;
    onRecordYakuMission(state.mission.id, state.phase === 'won');
  }, [state, onRecordYakuMission]);

  const analysis = useMemo(() => analyzeMissionProgress(state), [state]);
  const tsumoCheck = useMemo(() => canDeclareMissionTsumo(state), [state]);

  const doraTile = getDoraFromIndicator(state.doraIndicator.tile);

  const handleDiscard = (uid: number) => {
    if (state.phase !== 'player_discard') return;
    playTileClick();
    setState((prev) => missionDiscardTile(prev, uid));
  };

  const handleOffer = (choice: YakuMissionState['availableCalls'][number] | 'pass') => {
    if (choice === 'pass') playTileClick();
    else if (choice.type === 'ron') playWin();
    else playSuccess();
    setState((prev) => missionRespondOffer(prev, choice));
  };

  const handleTsumo = () => {
    if (tsumoCheck.hasTargetYaku) playWin();
    else playError();
    setState((prev) => missionDeclareTsumo(prev));
  };

  const nextMissionId = () => {
    const idx = YAKU_MISSIONS.findIndex((m) => m.id === selectedMissionId);
    return YAKU_MISSIONS[(idx + 1) % YAKU_MISSIONS.length].id;
  };

  return (
    <div className="space-y-5">
      {/* CABEÇALHO */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Award className="h-6 w-6 text-amber-400" />
            Treino de Mãos Específicas (Missões de Yaku)
          </h1>
          <p className="text-xs text-stone-400 mt-0.5">
            Escolha um Yaku específico e jogue uma simulação turno a turno para aprender a construir essa mão na prática!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-300">
            Medalhas: {missionStats.completedIds.length} / {YAKU_MISSIONS.length}
          </span>
          <button
            onClick={startRandomMission}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-stone-900 px-3 py-1.5 text-xs font-semibold text-stone-200 hover:bg-stone-800 cursor-pointer"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Missão Aleatória
          </button>
        </div>
      </div>

      {/* SELETOR DAS 12 MISSÕES DE YAKU */}
      <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-3.5">
        <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-2.5">
          Escolha o Yaku que deseja treinar montar:
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {YAKU_MISSIONS.map((m) => {
            const active = m.id === selectedMissionId;
            const completed = missionStats.completedIds.includes(m.id);
            return (
              <button
                key={m.id}
                onClick={() => startMission(m.id)}
                className={`relative rounded-xl border p-2.5 text-left transition cursor-pointer ${
                  active
                    ? 'border-amber-400 bg-amber-500/15 shadow-sm shadow-amber-500/20'
                    : completed
                      ? 'border-emerald-500/35 bg-emerald-950/25 hover:border-emerald-400/60'
                      : 'border-stone-800 bg-stone-950/60 hover:border-stone-700'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-extrabold text-white truncate">{m.nameJp}</span>
                  {completed && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
                </div>
                <div className="mt-0.5 text-[10px] text-stone-400 truncate">{m.namePt}</div>
                <div className="mt-1.5 flex items-center justify-between text-[9px]">
                  <span
                    className={`rounded px-1.5 py-0.5 font-bold ${
                      m.difficulty === 'Iniciante'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : m.difficulty === 'Intermediário'
                          ? 'bg-sky-500/15 text-sky-300'
                          : 'bg-purple-500/15 text-purple-300'
                    }`}
                  >
                    {m.difficulty}
                  </span>
                  <span className="text-stone-500 inline-flex items-center gap-0.5">
                    {m.allowOpen ? <Unlock className="h-2.5 w-2.5" /> : <Lock className="h-2.5 w-2.5" />}
                    {m.allowOpen ? 'Abre' : 'Fech.'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* BRIEFING + PROGRESSO + CONTROLES */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* COLUNA ESQUERDA: OBJETIVO E CHECKLIST VIVO */}
        <div className="lg:col-span-4 rounded-2xl border border-stone-800 bg-stone-900/70 p-4 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                <Flame className="h-3 w-3" />
                OBJETIVO ATUAL
              </div>
              <h2 className="mt-1.5 text-xl font-black text-white">{state.mission.nameJp}</h2>
              <p className="text-xs text-emerald-300 font-semibold">{state.mission.namePt}</p>
              <p className="text-[11px] text-stone-400 mt-0.5">{state.mission.hanText}</p>
            </div>

            <button
              onClick={() => setShowRules((v) => !v)}
              className="rounded-lg border border-stone-700 bg-stone-950 p-2 text-amber-300 hover:bg-stone-800 cursor-pointer"
              title="Ver exemplo e regras deste Yaku"
            >
              <HelpCircle className="h-4 w-4" />
            </button>
          </div>

          <p className="text-xs leading-relaxed text-stone-300">{state.mission.summaryPt}</p>

          {showRules && (
            <div className="rounded-xl border border-amber-500/30 bg-stone-950/80 p-3 space-y-2.5 animate-tile-pop">
              <div className="text-[11px] font-bold uppercase text-amber-300">Como montar na prática:</div>
              <ul className="space-y-1 text-xs text-stone-300 list-disc pl-4">
                {state.mission.keyRulesPt.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
              <div className="pt-1">
                <div className="text-[10px] text-stone-400 mb-1">Exemplo de mão pronta:</div>
                <TileRow notation={state.mission.exampleNotation} size="xs" showLabel={showTileLabels} />
              </div>
            </div>
          )}

          {/* BARRA DE PROGRESSO DO YAKU */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-stone-200">Progresso do Yaku</span>
              <span className="font-mono font-bold text-emerald-400">
                {state.phase === 'won' ? '100%' : `${analysis.progressPct}%`}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-stone-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300"
                style={{ width: `${state.phase === 'won' ? 100 : analysis.progressPct}%` }}
              />
            </div>
          </div>

          {/* CHECKLIST EM TEMPO REAL */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold uppercase text-stone-400">Checklist da Mão</div>
            {analysis.checklist.map((item, idx) => (
              <div
                key={idx}
                className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
                  item.done
                    ? 'border-emerald-500/30 bg-emerald-950/30 text-emerald-200'
                    : item.warn
                      ? 'border-rose-500/35 bg-rose-950/30 text-rose-200'
                      : 'border-stone-800 bg-stone-950/50 text-stone-300'
                }`}
              >
                {item.done ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                ) : item.warn ? (
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-stone-600" />
                )}
                <span>{item.label}</span>
              </div>
            ))}
          </div>

          {/* DICA DO COACH */}
          <div className="flex items-center justify-between border-t border-stone-800 pt-3">
            <button
              onClick={() => setCoachOn((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                coachOn
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-stone-700 bg-stone-950 text-stone-400'
              }`}
            >
              <Bot className="h-3.5 w-3.5" />
              Coach: {coachOn ? 'ON' : 'OFF'}
            </button>

            <button
              onClick={() => startMission(selectedMissionId)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-950 px-2.5 py-1.5 text-xs font-semibold text-stone-200 hover:bg-stone-800 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reiniciar
            </button>
          </div>
        </div>

        {/* COLUNA DIREITA: MESA INTERATIVA */}
        <div className="lg:col-span-8 space-y-4">
          {/* BANNER DO COACH */}
          {coachOn && state.phase !== 'won' && state.phase !== 'failed' && (
            <div className="rounded-2xl border border-emerald-500/35 bg-emerald-950/30 p-3.5 flex items-start gap-3">
              <Sparkles className="h-5 w-5 shrink-0 text-emerald-400 mt-0.5" />
              <div className="space-y-0.5 text-xs">
                <div className="font-extrabold text-white">{analysis.headlinePt}</div>
                <p className="text-emerald-100/90">{analysis.tipPt}</p>
                {analysis.offendingTiles.length > 0 && (
                  <p className="text-rose-300 font-semibold">
                    Peças com borda vermelha atrapalham/anulam {state.mission.nameJp} — priorize descartá-las!
                  </p>
                )}
              </div>
            </div>
          )}

          {/* AVISO SE FECHOU SEM O YAKU ALVO */}
          {state.wrongYakuWarning && (
            <div className="rounded-xl border border-amber-400 bg-amber-950/60 p-3.5 flex items-start gap-2.5 text-xs text-amber-100 animate-tile-pop">
              <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
              <span>{state.wrongYakuWarning}</span>
            </div>
          )}

          {/* MESA DE FELTRO */}
          <div className="felt-table rounded-2xl border border-emerald-500/35 p-5 space-y-5">
            {/* TOPO DA MESA */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-stone-950/60 border border-white/10 p-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-md bg-amber-500/20 border border-amber-400/30 px-2.5 py-1 font-extrabold text-amber-300">
                  Turno {state.turn} / {state.maxTurns}
                </span>
                <span className="rounded-md bg-stone-800 px-2.5 py-1 font-semibold text-stone-200">
                  Rodada: Leste • Seu Assento: Sul
                </span>
                <span className="rounded-md bg-stone-800 px-2.5 py-1 text-stone-300">
                  {state.mission.allowOpen ? 'Chi/Pon liberados' : 'Somente Mão Fechada'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="text-right text-[11px]">
                  <div className="text-stone-400">Indicador Dora</div>
                  <div className="font-bold text-amber-300">Dora: {tileToShortLabel(doraTile)}</div>
                </div>
                <MahjongTile
                  tile={state.doraIndicator.tile}
                  isRed={state.doraIndicator.isRed}
                  size="sm"
                  showLabel={showTileLabels}
                />
              </div>
            </div>

            {/* RIOS (MESA + SEUS DESCARTES) */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-xl bg-stone-950/45 border border-white/10 p-3 space-y-1.5">
                <div className="text-[10px] font-bold uppercase text-stone-400">
                  Descartes da Mesa ({state.tableDiscards.length})
                </div>
                <div className="flex flex-wrap gap-1 min-h-[40px]">
                  {state.tableDiscards.length === 0 ? (
                    <span className="text-[11px] text-stone-500 italic">Aguardando jogadas...</span>
                  ) : (
                    state.tableDiscards.map((t, i) => (
                      <MahjongTile
                        key={`${t.uid}-${i}`}
                        tile={t.tile}
                        isRed={t.isRed}
                        size="xs"
                        showLabel={showTileLabels}
                      />
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-xl bg-stone-950/45 border border-white/10 p-3 space-y-1.5">
                <div className="text-[10px] font-bold uppercase text-emerald-300/80">
                  Seus Descartes ({state.discards.length})
                </div>
                <div className="flex flex-wrap gap-1 min-h-[40px]">
                  {state.discards.length === 0 ? (
                    <span className="text-[11px] text-stone-500 italic">Nenhum descarte ainda</span>
                  ) : (
                    state.discards.map((t, i) => (
                      <MahjongTile
                        key={`${t.uid}-${i}`}
                        tile={t.tile}
                        isRed={t.isRed}
                        size="xs"
                        showLabel={showTileLabels}
                      />
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* NOTIFICAÇÃO / OFERTA DE CHAMADA (RON / PON / CHI) */}
            {state.phase === 'table_offer' && state.pendingTableTile ? (
              <div className="rounded-xl border-2 border-amber-400 bg-amber-950/65 p-4 flex flex-wrap items-center justify-between gap-3 animate-tile-pop">
                <div className="flex items-center gap-3">
                  <MahjongTile
                    tile={state.pendingTableTile.tile}
                    isRed={state.pendingTableTile.isRed}
                    size="md"
                    highlighted
                    showLabel={showTileLabels}
                  />
                  <div className="text-xs">
                    <div className="font-bold text-amber-300">
                      A mesa descartou {tileToShortLabel(state.pendingTableTile.tile)}!
                    </div>
                    <div className="text-stone-200">
                      Deseja chamar para avançar seu <strong>{state.mission.nameJp}</strong> ou passar?
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {state.availableCalls.map((c, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleOffer(c)}
                      className={`rounded-xl px-4 py-2 text-xs font-black transition cursor-pointer ${
                        c.type === 'ron'
                          ? 'bg-rose-500 text-white hover:bg-rose-400 shadow-lg'
                          : c.type === 'pon'
                            ? 'bg-amber-400 text-stone-950 hover:bg-amber-300'
                            : 'bg-sky-500 text-stone-950 hover:bg-sky-400'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                  <button
                    onClick={() => handleOffer('pass')}
                    className="rounded-xl border border-stone-600 bg-stone-900 px-4 py-2 text-xs font-semibold text-stone-200 hover:bg-stone-800 cursor-pointer"
                  >
                    Passar
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-stone-950/55 border border-white/10 px-3.5 py-2.5 text-xs">
                <span className="text-emerald-100 font-medium">{state.lastNotice}</span>
                {tsumoCheck.canComplete && state.phase === 'player_discard' && (
                  <button
                    onClick={handleTsumo}
                    className={`rounded-xl px-4 py-1.5 text-xs font-black shadow-lg cursor-pointer ${
                      tsumoCheck.hasTargetYaku
                        ? 'bg-rose-500 text-white hover:bg-rose-400 shadow-rose-500/35'
                        : 'bg-amber-500 text-stone-950 hover:bg-amber-400'
                    }`}
                  >
                    {tsumoCheck.hasTargetYaku
                      ? `TSUMO! (${state.mission.nameJp} — ${tsumoCheck.result?.totalPoints.toLocaleString('pt-BR')} pts)`
                      : 'Testar Tsumo (Atenção: falta Yaku alvo!)'}
                  </button>
                )}
              </div>
            )}

            {/* SUA MÃO + COMPRA + MELDS */}
            <div className="flex flex-wrap items-end justify-center gap-3 pt-1">
              <div className="flex flex-wrap items-end justify-center gap-1">
                {state.hand.map((inst) => {
                  const isCoachRec =
                    coachOn &&
                    state.phase === 'player_discard' &&
                    analysis.recommendedDiscard === inst.tile;
                  const isOffending =
                    coachOn && analysis.offendingTiles.includes(inst.tile);
                  return (
                    <MahjongTile
                      key={inst.uid}
                      tile={inst.tile}
                      isRed={inst.isRed}
                      size="md"
                      showLabel={showTileLabels}
                      highlighted={isCoachRec}
                      dangerBadge={isOffending && !isCoachRec}
                      disabled={state.phase !== 'player_discard'}
                      onClick={
                        state.phase === 'player_discard'
                          ? () => handleDiscard(inst.uid)
                          : undefined
                      }
                    />
                  );
                })}
              </div>

              {state.drawnTile && (
                <div className="flex flex-col items-center pl-2 border-l border-emerald-400/25">
                  <span className="text-[9px] font-bold uppercase text-amber-300 mb-0.5">Compra</span>
                  <MahjongTile
                    tile={state.drawnTile.tile}
                    isRed={state.drawnTile.isRed}
                    size="md"
                    showLabel={showTileLabels}
                    highlighted={
                      coachOn &&
                      state.phase === 'player_discard' &&
                      analysis.recommendedDiscard === state.drawnTile.tile
                    }
                    dangerBadge={
                      coachOn &&
                      analysis.offendingTiles.includes(state.drawnTile.tile) &&
                      analysis.recommendedDiscard !== state.drawnTile.tile
                    }
                    disabled={state.phase !== 'player_discard'}
                    onClick={
                      state.phase === 'player_discard'
                        ? () => handleDiscard(state.drawnTile!.uid)
                        : undefined
                    }
                  />
                </div>
              )}

              {state.melds.length > 0 && (
                <div className="flex flex-wrap items-end gap-2 pl-3 border-l border-white/15">
                  {state.melds.map((m, mi) => (
                    <div key={mi} className="flex items-end gap-0.5">
                      {m.tiles.map((t, ti) => (
                        <MahjongTile
                          key={t.uid}
                          tile={t.tile}
                          isRed={t.isRed}
                          size="md"
                          rotated={ti === 0 && m.open}
                          showLabel={showTileLabels}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RESULTADO: MISSÃO CUMPRIDA OU FIM DOS TURNOS */}
          {state.phase === 'won' && state.winResult && (
            <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-950/40 p-6 space-y-4 animate-tile-pop">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Trophy className="h-9 w-9 text-amber-400 shrink-0" />
                  <div>
                    <div className="text-xs font-black uppercase text-amber-300">
                      MISSÃO CUMPRIDA EM {state.turn} TURNOS! (+35 XP)
                    </div>
                    <h3 className="text-xl font-black text-white">
                      {state.mission.nameJp} concluído por {state.winWasTsumo ? 'TSUMO' : 'RON'}!
                    </h3>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => startMission(selectedMissionId)}
                    className="rounded-xl border border-emerald-400/40 bg-emerald-950/60 px-4 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-900/70 cursor-pointer"
                  >
                    Treinar de Novo
                  </button>
                  <button
                    onClick={() => startMission(nextMissionId())}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-stone-950 hover:bg-amber-300 cursor-pointer"
                  >
                    Próximo Yaku
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-stone-800 bg-stone-950/75 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-amber-300 mb-2">
                  <span>
                    Yakus obtidos ({state.winResult.totalHan} Han • {state.winResult.fu} Fu
                    {state.winResult.limitName ? ` — ${state.winResult.limitName}` : ''})
                  </span>
                  <span className="text-emerald-400 text-sm">
                    {state.winResult.totalPoints.toLocaleString('pt-BR')} pontos
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {state.winResult.yakus.map((y, idx) => (
                    <span
                      key={idx}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                        state.mission.acceptedYakuIds.includes(y.id)
                          ? 'bg-amber-400 text-stone-950'
                          : 'bg-stone-800 text-stone-200'
                      }`}
                    >
                      {y.nameJp} (+{y.han} Han)
                    </span>
                  ))}
                  {state.winResult.doraHan > 0 && (
                    <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-300">
                      Dora +{state.winResult.doraHan}
                    </span>
                  )}
                  {state.winResult.akaDoraHan > 0 && (
                    <span className="rounded-lg bg-rose-500/20 px-2.5 py-1 text-xs font-bold text-rose-300">
                      Aka-Dora +{state.winResult.akaDoraHan}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {state.phase === 'failed' && (
            <div className="rounded-2xl border border-amber-500/45 bg-amber-950/30 p-5 flex flex-wrap items-center justify-between gap-3 animate-tile-pop">
              <div>
                <h3 className="font-bold text-white">Acabaram os {state.maxTurns} turnos desta tentativa!</h3>
                <p className="text-xs text-stone-300 mt-0.5">
                  No Mahjong nem toda mão fecha, mas cada tentativa fixa o padrão do <strong>{state.mission.nameJp}</strong> na memória!
                </p>
              </div>
              <button
                onClick={() => startMission(selectedMissionId)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-black text-stone-950 hover:bg-amber-300 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Tentar Novamente
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
