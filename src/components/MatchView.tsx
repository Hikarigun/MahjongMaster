import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Crown,
  Flame,
  Gamepad2,
  RefreshCw,
  Shield,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  GameMode,
  GameState,
  PlayerState,
  advanceToNextRound,
  canPlayerTsumo,
  createNewGame,
  getLiveCoachAdvice,
  getRiichiDiscardUids,
  humanDiscard,
  humanRespondClaim,
  humanTsumo,
  stepAiTurn,
} from '../engine/game';
import {
  EAST_WIND,
  getDoraFromIndicator,
  tileToCode,
} from '../engine/tiles';
import { MahjongTile } from './MahjongTile';
import { playRiichi, playSuccess, playTileClick, playWin } from '../utils/sound';

interface MatchViewProps {
  showTileLabels: boolean;
  onRecordMatchRound: (info: {
    won: boolean;
    dealtIn: boolean;
    coachOptimal: number;
    coachTotal: number;
  }) => void;
}

const WIND_CHAR: Record<number, string> = {
  27: '東',
  28: '南',
  29: '西',
  30: '北',
};

const WIND_PT: Record<number, string> = {
  27: 'Leste',
  28: 'Sul',
  29: 'Oeste',
  30: 'Norte',
};

function OpponentPanel({
  player,
  isTurn,
  showTileLabels,
  compact = false,
}: {
  player: PlayerState;
  isTurn: boolean;
  showTileLabels: boolean;
  compact?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-3 transition ${
        player.isRiichi
          ? 'border-amber-400/70 bg-amber-950/35'
          : isTurn
            ? 'border-emerald-400/70 bg-stone-950/75'
            : 'border-white/10 bg-stone-950/55'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-black ${
              player.seatWind === EAST_WIND
                ? 'bg-amber-400 text-stone-950'
                : 'bg-stone-800 text-stone-200'
            }`}
            title={`Vento ${WIND_PT[player.seatWind]}`}
          >
            {WIND_CHAR[player.seatWind]}
          </span>
          <span className="text-xs font-bold text-stone-100 truncate">{player.name}</span>
          {player.isRiichi && (
            <span className="riichi-pulse rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-stone-950">
              RIICHI
            </span>
          )}
        </div>
        <span className="text-xs font-mono font-bold text-emerald-300 shrink-0">
          {player.score.toLocaleString('pt-BR')}
        </span>
      </div>

      {/* Melds abertos do oponente */}
      {player.melds.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {player.melds.map((m, mi) => (
            <div key={mi} className="flex items-end gap-0.5 rounded bg-stone-900/70 px-1 py-0.5">
              {m.tiles.map((t, ti) => (
                <MahjongTile
                  key={t.uid}
                  tile={t.tile}
                  isRed={t.isRed}
                  size="xs"
                  rotated={ti === 0 && m.open}
                  showLabel={showTileLabels}
                />
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Rio de descartes */}
      <div className={`mt-2 flex flex-wrap items-center gap-0.5 ${compact ? 'min-h-[42px]' : 'min-h-[44px]'}`}>
        {player.discards.length === 0 ? (
          <span className="text-[10px] text-stone-500 italic">Sem descartes ainda</span>
        ) : (
          player.discards.map((d, idx) => (
            <MahjongTile
              key={`${d.tile.uid}-${idx}`}
              tile={d.tile.tile}
              isRed={d.tile.isRed}
              size="xs"
              rotated={d.isRiichiDeclare}
              dimmed={d.wasCalled}
              showLabel={showTileLabels}
            />
          ))
        )}
      </div>
    </div>
  );
}

export const MatchView: React.FC<MatchViewProps> = ({
  showTileLabels,
  onRecordMatchRound,
}) => {
  const [mode, setMode] = useState<GameMode>('tonpuusen');
  const [coachEnabled, setCoachEnabled] = useState(true);
  const [game, setGame] = useState<GameState>(() => createNewGame('tonpuusen', true));
  const [riichiSelectMode, setRiichiSelectMode] = useState(false);

  // Evita registrar a mesma rodada duas vezes no progresso
  const recordedRoundKeyRef = useRef<string>('');

  // Loop suave de turnos das IAs
  useEffect(() => {
    if (game.phase !== 'ai_thinking') return;
    const timer = window.setTimeout(() => {
      setGame((prev) => {
        if (prev.phase !== 'ai_thinking') return prev;
        const next = stepAiTurn(prev);
        if (next.phase === 'round_over' && next.roundSummary?.type !== 'ryukyoku') {
          playWin();
        } else if (next.lastActionText.includes('RIICHI')) {
          playRiichi();
        } else {
          playTileClick();
        }
        return next;
      });
    }, 380);
    return () => window.clearTimeout(timer);
  }, [game.phase, game.turnCount, game.turn]);

  // Registra estatísticas ao encerrar uma rodada
  useEffect(() => {
    if (game.phase !== 'round_over' || !game.roundSummary) return;
    const key = `${game.roundWind}-${game.roundNumber}-${game.honba}-${game.turnCount}`;
    if (recordedRoundKeyRef.current === key) return;
    recordedRoundKeyRef.current = key;

    const optimalCount = game.coachLogs.filter((l) => l.wasOptimal).length;
    onRecordMatchRound({
      won: game.roundSummary.winnerId === 0,
      dealtIn: game.roundSummary.loserId === 0,
      coachOptimal: optimalCount,
      coachTotal: game.coachLogs.length,
    });
  }, [game, onRecordMatchRound]);

  const human = game.players[0];
  const shimocha = game.players[1];
  const toimen = game.players[2];
  const kamicha = game.players[3];

  const tsumoResult = useMemo(
    () => (game.phase === 'player_turn' ? canPlayerTsumo(game, human) : null),
    [game, human]
  );

  const riichiUids = useMemo(
    () => (game.phase === 'player_turn' ? getRiichiDiscardUids(game, human) : []),
    [game, human]
  );

  const coachAdvice = useMemo(() => getLiveCoachAdvice(game), [game]);

  const startNewMatch = (newMode = mode) => {
    setMode(newMode);
    setRiichiSelectMode(false);
    recordedRoundKeyRef.current = '';
    setGame(createNewGame(newMode, true));
  };

  const handleTileDiscard = (uid: number) => {
    if (game.phase !== 'player_turn') return;
    if (human.isRiichi) {
      // Em Riichi, só pode descartar a peça recém comprada
      if (!human.drawnTile || human.drawnTile.uid !== uid) return;
      playTileClick();
      setGame((prev) => humanDiscard(prev, uid, false));
      return;
    }

    if (riichiSelectMode) {
      if (!riichiUids.includes(uid)) return;
      playRiichi();
      setRiichiSelectMode(false);
      setGame((prev) => humanDiscard(prev, uid, true));
      return;
    }

    playTileClick();
    setGame((prev) => humanDiscard(prev, uid, false));
  };

  const handleTsumo = () => {
    playWin();
    setRiichiSelectMode(false);
    setGame((prev) => humanTsumo(prev));
  };

  const handleClaim = (claim: GameState['availableClaims'][number] | 'pass') => {
    if (claim !== 'pass' && claim.type === 'ron') playWin();
    else if (claim !== 'pass') playSuccess();
    else playTileClick();
    setGame((prev) => humanRespondClaim(prev, claim));
  };

  const doraInd = game.doraIndicators[0];
  const doraTile = getDoraFromIndicator(doraInd.tile);
  const roundLabel = `${WIND_PT[game.roundWind]} ${game.roundNumber}`;

  const coachOptCount = game.coachLogs.filter((l) => l.wasOptimal).length;
  const coachAccPct =
    game.coachLogs.length > 0 ? Math.round((coachOptCount / game.coachLogs.length) * 100) : 100;

  return (
    <div className="space-y-4">
      {/* HEADER DE CONTROLES */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Gamepad2 className="h-6 w-6 text-rose-400" />
            Mesa de Partida (4 Jogadores + Coach IA)
          </h1>
          <p className="text-xs text-stone-400 mt-0.5">
            Pratique decisões reais sob pressão contra 3 IAs com estilos distintos e receba feedback ao vivo!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl bg-stone-900 p-1 border border-stone-800">
            <button
              onClick={() => startNewMatch('tonpuusen')}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                mode === 'tonpuusen' ? 'bg-emerald-600 text-white' : 'text-stone-400'
              }`}
            >
              Tonpuusen (4 Rodadas)
            </button>
            <button
              onClick={() => startNewMatch('single')}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                mode === 'single' ? 'bg-emerald-600 text-white' : 'text-stone-400'
              }`}
            >
              1 Mão Rápida
            </button>
          </div>

          <button
            onClick={() => setCoachEnabled((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition cursor-pointer ${
              coachEnabled
                ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
                : 'border-stone-700 bg-stone-900 text-stone-400'
            }`}
          >
            <Bot className="h-4 w-4" />
            Coach IA: {coachEnabled ? 'ON' : 'OFF (Modo Torneio)'}
          </button>

          <button
            onClick={() => startNewMatch()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 text-xs font-semibold text-stone-200 hover:bg-stone-800 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reiniciar
          </button>
        </div>
      </div>

      {/* PAINEL DO COACH IA AO VIVO */}
      {coachEnabled && game.phase !== 'round_over' && game.phase !== 'match_over' && (
        <div
          className={`rounded-2xl border p-3.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between ${
            coachAdvice.mode === 'defense'
              ? 'border-amber-400/60 bg-amber-950/40'
              : coachAdvice.mode === 'tenpai' || coachAdvice.mode === 'riichi_locked'
                ? 'border-sky-400/50 bg-sky-950/35'
                : 'border-emerald-500/40 bg-emerald-950/30'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {coachAdvice.mode === 'defense' ? (
              <Shield className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
            ) : (
              <Sparkles className="h-5 w-5 shrink-0 text-emerald-400 mt-0.5" />
            )}
            <div>
              <div className="text-xs font-extrabold text-white flex flex-wrap items-center gap-2">
                <span>COACH IA: {coachAdvice.headlinePt}</span>
                {coachAdvice.furiten && (
                  <span className="inline-flex items-center gap-1 rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-black text-white">
                    <AlertTriangle className="h-3 w-3" /> FURITEN!
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-200/90 mt-0.5">{coachAdvice.detailPt}</p>
            </div>
          </div>
          {coachAdvice.waits.length > 0 && (
            <div className="flex items-center gap-1 shrink-0">
              <span className="text-[11px] font-bold text-sky-300 mr-1">Esperas:</span>
              {coachAdvice.waits.map((w) => (
                <MahjongTile key={w} tile={w} size="xs" showLabel={showTileLabels} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* MESA PRINCIPAL */}
      <div className="felt-table rounded-2xl border border-emerald-500/35 p-4 md:p-5 space-y-4">
        {/* TOPO: TOIMEN */}
        <div className="max-w-xl mx-auto">
          <OpponentPanel
            player={toimen}
            isTurn={game.turn === 2}
            showTileLabels={showTileLabels}
          />
        </div>

        {/* MEIO: KAMICHA | CENTRO | SHIMOCHA */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-4">
            <OpponentPanel
              player={kamicha}
              isTurn={game.turn === 3}
              showTileLabels={showTileLabels}
              compact
            />
          </div>

          {/* PLACAR CENTRAL */}
          <div className="lg:col-span-4 rounded-xl border border-amber-400/25 bg-stone-950/75 p-3.5 flex flex-col justify-between gap-2.5 text-center">
            <div className="flex items-center justify-between text-xs">
              <span className="rounded bg-amber-500/20 border border-amber-400/30 px-2 py-0.5 font-extrabold text-amber-300">
                {roundLabel}
              </span>
              <span className="text-stone-300 font-semibold">
                Restam <strong className="text-white">{game.wall.length}</strong> peças
              </span>
            </div>

            <div className="flex items-center justify-center gap-4 py-1">
              <div className="flex flex-col items-center">
                <span className="text-[10px] uppercase text-stone-400 mb-0.5">Indicador Dora</span>
                <div className="flex items-center gap-1.5">
                  <MahjongTile
                    tile={doraInd.tile}
                    isRed={doraInd.isRed}
                    size="sm"
                    showLabel={showTileLabels}
                  />
                  <div className="text-left text-[11px]">
                    <div className="text-stone-400">Dora:</div>
                    <div className="font-black text-amber-300">{tileToCode(doraTile)}</div>
                  </div>
                </div>
              </div>

              <div className="border-l border-stone-800 pl-3 text-left text-[11px] space-y-1">
                <div className="text-stone-400">
                  Riichi mesa: <strong className="text-amber-300">{game.riichiSticks} × 1000</strong>
                </div>
                <div className="text-stone-400">
                  Honba: <strong className="text-white">{game.honba} (+{game.honba * 300})</strong>
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-stone-900/90 border border-stone-800 px-2.5 py-1.5 text-[11px] text-emerald-200 font-medium">
              {game.lastActionText}
            </div>
          </div>

          <div className="lg:col-span-4">
            <OpponentPanel
              player={shimocha}
              isTurn={game.turn === 1}
              showTileLabels={showTileLabels}
              compact
            />
          </div>
        </div>

        {/* ÁREA DO JOGADOR HUMANO */}
        <div className="rounded-2xl border border-white/15 bg-stone-950/60 p-4 space-y-3.5">
          {/* INFO + RIO DO HUMANO */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-sm font-black ${
                  human.seatWind === EAST_WIND
                    ? 'bg-amber-400 text-stone-950'
                    : 'bg-emerald-600 text-white'
                }`}
              >
                {WIND_CHAR[human.seatWind]}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">Você ({WIND_PT[human.seatWind]})</span>
                  {human.seatWind === EAST_WIND && (
                    <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                      DEALER
                    </span>
                  )}
                  {human.isRiichi && (
                    <span className="riichi-pulse rounded bg-amber-400 px-2 py-0.5 text-[10px] font-black text-stone-950">
                      RIICHI ATIVO
                    </span>
                  )}
                </div>
                <div className="text-xs font-mono font-bold text-emerald-400">
                  {human.score.toLocaleString('pt-BR')} pontos
                </div>
              </div>
            </div>

            {/* SEUS DESCARTES */}
            <div className="flex flex-wrap items-center gap-0.5 max-w-xl justify-end">
              <span className="text-[10px] text-stone-400 mr-1.5">Seus descartes:</span>
              {human.discards.length === 0 ? (
                <span className="text-[11px] text-stone-500 italic">nenhum</span>
              ) : (
                human.discards.map((d, idx) => (
                  <MahjongTile
                    key={`${d.tile.uid}-${idx}`}
                    tile={d.tile.tile}
                    isRed={d.tile.isRed}
                    size="xs"
                    rotated={d.isRiichiDeclare}
                    dimmed={d.wasCalled}
                    showLabel={showTileLabels}
                  />
                ))
              )}
            </div>
          </div>

          {/* PROMPT DE CHAMADA (RON / PON / CHI / PASSAR) */}
          {game.phase === 'claim_prompt' && game.pendingDiscard && (
            <div className="rounded-xl border-2 border-amber-400 bg-amber-950/60 p-3.5 flex flex-wrap items-center justify-between gap-3 animate-tile-pop">
              <div className="flex items-center gap-3">
                <MahjongTile
                  tile={game.pendingDiscard.tile.tile}
                  isRed={game.pendingDiscard.tile.isRed}
                  size="md"
                  highlighted
                  showLabel={showTileLabels}
                />
                <div className="text-xs">
                  <div className="font-bold text-amber-300">
                    {game.players[game.pendingDiscard.fromPlayer].name} descartou{' '}
                    {tileToCode(game.pendingDiscard.tile.tile)}!
                  </div>
                  <div className="text-stone-200">Escolha uma ação ou clique em Passar:</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {game.availableClaims.map((c, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleClaim(c)}
                    className={`rounded-xl px-4 py-2 text-xs font-black transition cursor-pointer ${
                      c.type === 'ron'
                        ? 'bg-rose-500 text-white hover:bg-rose-400 shadow-lg shadow-rose-500/30'
                        : c.type === 'pon'
                          ? 'bg-amber-400 text-stone-950 hover:bg-amber-300'
                          : 'bg-sky-500 text-stone-950 hover:bg-sky-400'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
                <button
                  onClick={() => handleClaim('pass')}
                  className="rounded-xl border border-stone-600 bg-stone-900 px-4 py-2 text-xs font-semibold text-stone-300 hover:bg-stone-800 cursor-pointer"
                >
                  Passar
                </button>
              </div>
            </div>
          )}

          {/* BARRA DE AÇÕES NO SEU TURNO (TSUMO / RIICHI) */}
          {game.phase === 'player_turn' && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-950/50 border border-emerald-500/35 px-3.5 py-2">
              <span className="text-xs font-bold text-emerald-200">
                {riichiSelectMode
                  ? 'MODO RIICHI: clique em uma das peças destacadas com ★ verde para declarar RIICHI!'
                  : human.isRiichi
                    ? 'Você está em RIICHI — clique na peça recém-comprada à direita (ou Tsumo)!'
                    : 'SUA VEZ! Clique na peça da sua mão que deseja descartar.'}
              </span>

              <div className="flex flex-wrap gap-2">
                {tsumoResult && (
                  <button
                    onClick={handleTsumo}
                    className="rounded-xl bg-rose-500 px-4 py-1.5 text-xs font-black text-white shadow-lg shadow-rose-500/35 hover:bg-rose-400 cursor-pointer"
                  >
                    TSUMO! ({tsumoResult.totalPoints.toLocaleString('pt-BR')} pts)
                  </button>
                )}

                {!human.isRiichi && riichiUids.length > 0 && (
                  <button
                    onClick={() => setRiichiSelectMode((v) => !v)}
                    className={`inline-flex items-center gap-1 rounded-xl px-4 py-1.5 text-xs font-black transition cursor-pointer ${
                      riichiSelectMode
                        ? 'bg-stone-700 text-stone-200'
                        : 'bg-amber-400 text-stone-950 hover:bg-amber-300 shadow-lg shadow-amber-500/25'
                    }`}
                  >
                    <Flame className="h-3.5 w-3.5" />
                    {riichiSelectMode ? 'Cancelar Riichi' : 'Declarar RIICHI! (-1000)'}
                  </button>
                )}

                {human.isRiichi && human.drawnTile && !tsumoResult && (
                  <button
                    onClick={() => handleTileDiscard(human.drawnTile!.uid)}
                    className="rounded-xl bg-emerald-500 px-4 py-1.5 text-xs font-bold text-stone-950 hover:bg-emerald-400 cursor-pointer"
                  >
                    Descartar {tileToCode(human.drawnTile.tile)} (Tsumogiri)
                  </button>
                )}
              </div>
            </div>
          )}

          {/* SUA MÃO + PEÇA COMPRADA + SEUS MELDS ABERTOS */}
          <div className="flex flex-wrap items-end justify-center gap-3 pt-1">
            {/* Mão fechada */}
            <div className="flex flex-wrap items-end justify-center gap-1">
              {human.hand.map((inst) => {
                const canClick =
                  game.phase === 'player_turn' &&
                  !human.isRiichi &&
                  (!riichiSelectMode || riichiUids.includes(inst.uid));
                const coachHighlight =
                  !riichiSelectMode &&
                  coachEnabled &&
                  game.phase === 'player_turn' &&
                  coachAdvice.bestTile === inst.tile;
                const coachSafe =
                  !riichiSelectMode &&
                  coachEnabled &&
                  coachAdvice.mode === 'defense' &&
                  coachAdvice.safeTiles.includes(inst.tile);
                const riichiHighlight = riichiSelectMode && riichiUids.includes(inst.uid);

                return (
                  <MahjongTile
                    key={inst.uid}
                    tile={inst.tile}
                    isRed={inst.isRed}
                    size="lg"
                    showLabel={showTileLabels}
                    highlighted={riichiHighlight || coachHighlight}
                    safeBadge={coachSafe && !coachHighlight}
                    dimmed={riichiSelectMode && !riichiHighlight}
                    disabled={!canClick}
                    onClick={canClick ? () => handleTileDiscard(inst.uid) : undefined}
                  />
                );
              })}
            </div>

            {/* Peça comprada (separada à direita!) */}
            {human.drawnTile && (
              <div className="flex flex-col items-center pl-2 border-l border-emerald-400/25">
                <span className="text-[9px] font-bold uppercase text-amber-300 mb-0.5">Compra</span>
                <MahjongTile
                  tile={human.drawnTile.tile}
                  isRed={human.drawnTile.isRed}
                  size="lg"
                  showLabel={showTileLabels}
                  highlighted={
                    (riichiSelectMode && riichiUids.includes(human.drawnTile.uid)) ||
                    (!riichiSelectMode &&
                      coachEnabled &&
                      game.phase === 'player_turn' &&
                      coachAdvice.bestTile === human.drawnTile.tile)
                  }
                  disabled={
                    game.phase !== 'player_turn' ||
                    (riichiSelectMode && !riichiUids.includes(human.drawnTile.uid))
                  }
                  onClick={
                    game.phase === 'player_turn' &&
                    (!riichiSelectMode || riichiUids.includes(human.drawnTile.uid))
                      ? () => handleTileDiscard(human.drawnTile!.uid)
                      : undefined
                  }
                />
              </div>
            )}

            {/* Seus melds abertos */}
            {human.melds.length > 0 && (
              <div className="flex flex-wrap items-end gap-2 pl-3 border-l border-white/15">
                {human.melds.map((m, mi) => (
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
      </div>

      {/* RESUMO DO FIM DE RODADA + REVIEW DO COACH */}
      {game.phase === 'round_over' && game.roundSummary && (
        <div className="rounded-2xl border-2 border-amber-400/60 bg-stone-900/95 p-6 space-y-5 animate-tile-pop">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 pb-4">
            <div>
              <span className="rounded-full bg-amber-400 px-3 py-0.5 text-xs font-black text-stone-950">
                {game.roundSummary.type === 'tsumo'
                  ? 'TSUMO!'
                  : game.roundSummary.type === 'ron'
                    ? 'RON!'
                    : 'RYUKYOKU (EMPATE)'}
              </span>
              <h2 className="mt-2 text-2xl font-black text-white">
                {game.roundSummary.type === 'ryukyoku'
                  ? 'Muralha Esgotada!'
                  : `${game.players[game.roundSummary.winnerId!].name} venceu ${
                      game.roundSummary.scoreResult?.totalPoints.toLocaleString('pt-BR')
                    } pontos!`}
              </h2>
            </div>

            <button
              onClick={() => {
                setRiichiSelectMode(false);
                setGame((prev) => advanceToNextRound(prev));
              }}
              className="rounded-xl bg-amber-400 px-5 py-3 text-sm font-black text-stone-950 hover:bg-amber-300 cursor-pointer"
            >
              {mode === 'single' ? 'Ver Placar Final →' : 'Próxima Rodada →'}
            </button>
          </div>

          {/* MÃO VENCEDORA + YAKUS */}
          {game.roundSummary.scoreResult && game.roundSummary.winningHand && (
            <div className="space-y-4">
              <div className="felt-table rounded-xl border border-emerald-500/25 p-4 flex flex-wrap items-end justify-center gap-3">
                <div className="flex flex-wrap gap-1">
                  {game.roundSummary.winningHand.map((t) => (
                    <MahjongTile
                      key={t.uid}
                      tile={t.tile}
                      isRed={t.isRed}
                      size="md"
                      showLabel={showTileLabels}
                    />
                  ))}
                </div>
                {game.roundSummary.winTile && (
                  <div className="pl-2 border-l border-amber-400/40">
                    <MahjongTile
                      tile={game.roundSummary.winTile.tile}
                      isRed={game.roundSummary.winTile.isRed}
                      size="md"
                      highlighted
                      showLabel={showTileLabels}
                    />
                  </div>
                )}
                {game.roundSummary.winningMelds && game.roundSummary.winningMelds.length > 0 && (
                  <div className="flex flex-wrap gap-2 pl-2 border-l border-white/15">
                    {game.roundSummary.winningMelds.map((m, mi) => (
                      <div key={mi} className="flex items-end gap-0.5">
                        {m.tiles.map((t, ti) => (
                          <MahjongTile
                            key={t.uid}
                            tile={t.tile}
                            isRed={t.isRed}
                            size="sm"
                            rotated={ti === 0 && m.open}
                            showLabel={showTileLabels}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-stone-800 bg-stone-950/70 p-4">
                  <div className="text-xs font-bold uppercase text-amber-300 mb-2">
                    Yakus ({game.roundSummary.scoreResult.totalHan} Han • {game.roundSummary.scoreResult.fu} Fu{' '}
                    {game.roundSummary.scoreResult.limitName && `— ${game.roundSummary.scoreResult.limitName}`})
                  </div>
                  <ul className="space-y-1 text-xs">
                    {game.roundSummary.scoreResult.yakus.map((y, idx) => (
                      <li key={idx} className="flex justify-between">
                        <span className="text-stone-200">
                          <strong>{y.nameJp}</strong> ({y.namePt})
                        </span>
                        <span className="font-bold text-amber-300">+{y.han} Han</span>
                      </li>
                    ))}
                    {game.roundSummary.scoreResult.doraHan > 0 && (
                      <li className="flex justify-between text-emerald-300">
                        <span>Dora</span>
                        <span className="font-bold">+{game.roundSummary.scoreResult.doraHan} Han</span>
                      </li>
                    )}
                    {game.roundSummary.scoreResult.akaDoraHan > 0 && (
                      <li className="flex justify-between text-rose-300">
                        <span>Aka-Dora (Red 5)</span>
                        <span className="font-bold">+{game.roundSummary.scoreResult.akaDoraHan} Han</span>
                      </li>
                    )}
                    {game.roundSummary.scoreResult.uraDoraHan > 0 && (
                      <li className="flex justify-between text-purple-300">
                        <span>Uradora (Riichi!)</span>
                        <span className="font-bold">+{game.roundSummary.scoreResult.uraDoraHan} Han</span>
                      </li>
                    )}
                  </ul>
                </div>

                {/* TRANSFERÊNCIA DE PONTOS */}
                <div className="rounded-xl border border-stone-800 bg-stone-950/70 p-4">
                  <div className="text-xs font-bold uppercase text-emerald-300 mb-2">
                    Placar da Mesa Após a Rodada
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {game.players.map((p, idx) => {
                      const delta = game.roundSummary!.scoreDeltas[idx];
                      return (
                        <div key={p.id} className="flex items-center justify-between">
                          <span className="text-stone-200 font-medium">{p.name}</span>
                          <div className="flex items-center gap-3 font-mono">
                            <span
                              className={`font-bold ${
                                delta > 0
                                  ? 'text-emerald-400'
                                  : delta < 0
                                    ? 'text-rose-400'
                                    : 'text-stone-500'
                              }`}
                            >
                              {delta > 0 ? `+${delta}` : delta}
                            </span>
                            <span className="font-bold text-white w-16 text-right">
                              {p.score.toLocaleString('pt-BR')}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* RELATÓRIO DE REVIEW DO COACH IA */}
          {game.coachLogs.length > 0 && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <Bot className="h-4 w-4 text-emerald-400" />
                  Review do Coach IA desta Mão
                </div>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-black text-emerald-300">
                  Precisão: {coachAccPct}% ({coachOptCount}/{game.coachLogs.length} ótimos)
                </span>
              </div>

              {game.coachLogs.filter((l) => !l.wasOptimal).length === 0 ? (
                <p className="text-xs text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  Mão impecável! Todas as suas decisões de descarte acompanharam a linha ótima!
                </p>
              ) : (
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {game.coachLogs
                    .filter((l) => !l.wasOptimal)
                    .map((log, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2 rounded-lg bg-stone-950/70 border border-stone-800 px-3 py-2 text-xs"
                      >
                        <XCircle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                        <div className="text-stone-300">
                          <span className="font-bold text-amber-300">Turno {log.turn}:</span>{' '}
                          {log.commentPt}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* PÓDIO DE FIM DE PARTIDA */}
      {game.phase === 'match_over' && (
        <div className="rounded-2xl border-2 border-amber-400 bg-stone-900/95 p-6 text-center space-y-5 animate-tile-pop">
          <Trophy className="h-12 w-12 text-amber-400 mx-auto" />
          <h2 className="text-2xl font-black text-white">Fim da Partida! Classificação Final</h2>
          <div className="max-w-md mx-auto space-y-2">
            {[...game.players]
              .sort((a, b) => b.score - a.score)
              .map((p, rank) => (
                <div
                  key={p.id}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 ${
                    p.isHuman
                      ? 'border-emerald-400 bg-emerald-950/40'
                      : 'border-stone-800 bg-stone-950/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base font-black text-amber-400">#{rank + 1}</span>
                    {rank === 0 && <Crown className="h-4 w-4 text-amber-400" />}
                    <span className="font-bold text-white text-sm">{p.name}</span>
                  </div>
                  <span className="font-mono font-black text-emerald-300">
                    {p.score.toLocaleString('pt-BR')} pts
                  </span>
                </div>
              ))}
          </div>
          <button
            onClick={() => startNewMatch()}
            className="rounded-xl bg-amber-400 px-6 py-3 text-sm font-black text-stone-950 hover:bg-amber-300 cursor-pointer"
          >
            Jogar Nova Partida
          </button>
        </div>
      )}
    </div>
  );
};
