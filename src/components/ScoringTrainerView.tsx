import React, { useMemo, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { tileNamePt, tileToCode } from '../engine/tiles';
import { generateScoringPuzzle } from '../engine/scoringQuiz';
import { MahjongTile } from './MahjongTile';
import { playError, playSuccess } from '../utils/sound';

interface ScoringTrainerViewProps {
  showTileLabels: boolean;
  stats: { attempts: number; correct: number };
  onRecordScoring: (correct: boolean) => void;
}

export const ScoringTrainerView: React.FC<ScoringTrainerViewProps> = ({
  showTileLabels,
  stats,
  onRecordScoring,
}) => {
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [puzzle, setPuzzle] = useState(() => generateScoringPuzzle('medium'));
  const [pickedHan, setPickedHan] = useState<number | null>(null);
  const [pickedFu, setPickedFu] = useState<number | null>(null);
  const [pickedPts, setPickedPts] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const startNew = (diff = difficulty) => {
    setDifficulty(diff);
    setPuzzle(generateScoringPuzzle(diff));
    setPickedHan(null);
    setPickedFu(null);
    setPickedPts(null);
    setShowHint(false);
    setSubmitted(false);
  };

  const res = puzzle.result;
  const isDealer = puzzle.context.seatWind === 27;

  // Gera 4 opções plausíveis de pontos totais para treinar memória de tabela!
  const pointChoices = useMemo(() => {
    const correct = res.totalPoints;
    const pool = isDealer
      ? [1500, 2000, 2400, 2900, 3900, 4800, 5800, 6000, 7700, 9600, 11600, 12000, 18000, 24000, 36000, 48000]
      : [1000, 1300, 1500, 1600, 2000, 2600, 2700, 3200, 3900, 4000, 5200, 6400, 7700, 8000, 12000, 16000, 24000, 32000];
    const distractors = pool
      .filter((p) => p !== correct)
      .sort((a, b) => Math.abs(a - correct) - Math.abs(b - correct))
      .slice(0, 6)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    return [correct, ...distractors].sort((a, b) => a - b);
  }, [res.totalPoints, isDealer]);

  const isLimitHand = res.limitName !== '' || res.totalHan >= 5;

  const handleSubmit = () => {
    if (submitted) return;
    setSubmitted(true);
    const hanOk = pickedHan === res.totalHan || (res.totalHan >= 13 && pickedHan === 13);
    const fuOk = isLimitHand || pickedFu === res.fu;
    const ptsOk = pickedPts === res.totalPoints;
    const allOk = hanOk && fuOk && ptsOk;
    if (allOk) playSuccess();
    else playError();
    onRecordScoring(allOk);
  };

  // Separa as peças fechadas (removendo 1 instância da winTile para exibir separada como peça vencedora!)
  const closedDisplay = useMemo(() => {
    const list = [...puzzle.context.closedTiles];
    const idx = list.indexOf(puzzle.context.winTile);
    if (idx !== -1) list.splice(idx, 1);
    list.sort((a, b) => a - b);
    return list;
  }, [puzzle]);

  const accPct = stats.attempts > 0 ? Math.round((stats.correct / stats.attempts) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Calculator className="h-6 w-6 text-purple-400" />
            Treino de Yaku, Han, Fu &amp; Pontuação
          </h1>
          <p className="text-xs text-stone-400 mt-0.5">
            Fundamental para torneios presenciais: calcule Han, Fu (arredondado) e o valor total da mão!
          </p>
        </div>

        <div className="text-xs rounded-xl border border-stone-800 bg-stone-900/70 px-3.5 py-2">
          Precisão: <strong className="text-purple-300">{accPct}%</strong> ({stats.correct}/{stats.attempts})
        </div>
      </div>

      {/* DIFICULDADE */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-800 bg-stone-900/60 p-3.5">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['easy', 'Fácil (Pinfu / Tanyao / Chiitoi)'],
              ['medium', 'Médio (Mãos de Torneio)'],
              ['hard', 'Difícil (Trincas / Fu Alto / Honitsu)'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              onClick={() => startNew(k)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                difficulty === k
                  ? 'bg-purple-600 text-white'
                  : 'bg-stone-950 text-stone-400 border border-stone-800 hover:text-stone-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowHint((h) => !h)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-stone-950 border border-amber-500/30 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-stone-800 cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            Dica
          </button>
          <button
            onClick={() => startNew()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-stone-950 border border-stone-700 px-3 py-1.5 text-xs font-semibold text-stone-200 hover:bg-stone-800 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Nova Mão
          </button>
        </div>
      </div>

      {/* MESA COM A MÃO VENCEDORA */}
      <div className="felt-table rounded-2xl border border-emerald-500/30 p-5 md:p-6 space-y-5">
        {/* CONDIÇÕES DA RODADA */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-stone-950/65 border border-white/10 p-3.5">
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-md bg-stone-800 px-2.5 py-1 font-semibold text-stone-200">
              Rodada: <strong className="text-white">{tileNamePt(puzzle.context.roundWind).split(' ')[1]}</strong>
            </span>
            <span
              className={`rounded-md px-2.5 py-1 font-semibold ${
                isDealer ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30' : 'bg-stone-800 text-stone-200'
              }`}
            >
              Assento: <strong>{tileNamePt(puzzle.context.seatWind).split(' ')[1]}</strong>
              {isDealer ? ' (DEALER!)' : ' (Non-Dealer)'}
            </span>
            <span
              className={`rounded-md px-2.5 py-1 font-bold ${
                puzzle.context.isTsumo ? 'bg-emerald-500/20 text-emerald-300' : 'bg-sky-500/20 text-sky-300'
              }`}
            >
              {puzzle.context.isTsumo ? 'Vitória por TSUMO' : 'Vitória por RON'}
            </span>
            {puzzle.context.isRiichi && (
              <span className="rounded-md bg-amber-400 px-2.5 py-1 font-black text-stone-950">
                RIICHI
              </span>
            )}
            {(puzzle.context.akaDoraCount ?? 0) > 0 && (
              <span className="rounded-md bg-rose-500/25 border border-rose-400/40 px-2.5 py-1 font-bold text-rose-200">
                +{puzzle.context.akaDoraCount} Aka-Dora (Red 5)
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="text-right text-[11px]">
              <div className="text-stone-400">Indicador Dora</div>
              <div className="font-bold text-amber-300">Dora = {tileToCode(puzzle.doraTile)}</div>
            </div>
            <MahjongTile tile={puzzle.doraIndicator} size="sm" showLabel={showTileLabels} />
          </div>
        </div>

        {/* EXIBIÇÃO DA MÃO: FECHADA + PEÇA VENCEDORA + MELDS ABERTOS */}
        <div className="flex flex-wrap items-end justify-center gap-4 py-2">
          <div className="flex flex-wrap items-center gap-1">
            {closedDisplay.map((t, i) => (
              <MahjongTile key={`${t}-${i}`} tile={t} size="lg" showLabel={showTileLabels} />
            ))}
          </div>

          <div className="flex flex-col items-center">
            <span className="mb-1 rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-stone-950">
              {puzzle.context.isTsumo ? 'TSUMO' : 'RON'}
            </span>
            <MahjongTile
              tile={puzzle.context.winTile}
              size="lg"
              highlighted
              showLabel={showTileLabels}
            />
          </div>

          {puzzle.context.melds.length > 0 && (
            <div className="flex flex-wrap items-end gap-2.5 border-l border-emerald-300/25 pl-4">
              {puzzle.context.melds.map((m, mi) => (
                <div key={mi} className="flex items-end gap-0.5">
                  <span className="sr-only">{m.type}</span>
                  {m.tiles.map((t, ti) => (
                    <MahjongTile
                      key={`${mi}-${ti}`}
                      tile={t}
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

        {showHint && (
          <div className="rounded-xl border border-amber-400/35 bg-amber-950/50 p-3 text-xs text-amber-100">
            <strong>Dica: </strong>
            {puzzle.hintPt}
          </div>
        )}
      </div>

      {/* RESPOSTA DO USUÁRIO */}
      <div className="rounded-2xl border border-stone-800 bg-stone-900/70 p-5 space-y-5">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* 1. TOTAL DE HAN */}
          <div>
            <label className="text-xs font-bold uppercase text-stone-300">
              1. Total de Han (Yakus + Doras)
            </label>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((h) => (
                <button
                  key={h}
                  disabled={submitted}
                  onClick={() => setPickedHan(h)}
                  className={`h-9 min-w-[2.4rem] rounded-lg px-2 text-xs font-bold transition cursor-pointer ${
                    pickedHan === h
                      ? 'bg-purple-500 text-white ring-2 ring-purple-300'
                      : 'bg-stone-950 text-stone-300 border border-stone-800 hover:border-stone-600'
                  }`}
                >
                  {h === 13 ? '13+' : h}
                </button>
              ))}
            </div>
          </div>

          {/* 2. FU ARREDONDADO */}
          <div>
            <label className="text-xs font-bold uppercase text-stone-300">
              2. Fu (arredondado) {isLimitHand && submitted ? '— Limit Hand!' : ''}
            </label>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[20, 25, 30, 40, 50, 60, 70].map((fu) => (
                <button
                  key={fu}
                  disabled={submitted}
                  onClick={() => setPickedFu(fu)}
                  className={`h-9 px-3 rounded-lg text-xs font-bold transition cursor-pointer ${
                    pickedFu === fu
                      ? 'bg-sky-500 text-stone-950 ring-2 ring-sky-300'
                      : 'bg-stone-950 text-stone-300 border border-stone-800 hover:border-stone-600'
                  }`}
                >
                  {fu} Fu
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] text-stone-500">
              Se for Mangan (5+ Han), o Fu não altera o pagamento — pode deixar opcional ou estimar!
            </p>
          </div>

          {/* 3. PONTOS TOTAIS */}
          <div>
            <label className="text-xs font-bold uppercase text-stone-300">
              3. Total de Pontos Ganhos
            </label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {pointChoices.map((pts) => (
                <button
                  key={pts}
                  disabled={submitted}
                  onClick={() => setPickedPts(pts)}
                  className={`rounded-lg py-2.5 px-3 text-xs font-extrabold transition cursor-pointer ${
                    pickedPts === pts
                      ? 'bg-amber-400 text-stone-950 ring-2 ring-amber-200'
                      : 'bg-stone-950 text-stone-200 border border-stone-800 hover:border-stone-600'
                  }`}
                >
                  {pts.toLocaleString('pt-BR')} pts
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          {!submitted ? (
            <button
              onClick={handleSubmit}
              disabled={pickedHan === null || pickedPts === null}
              className="rounded-xl bg-amber-400 px-6 py-2.5 text-sm font-bold text-stone-950 hover:bg-amber-300 disabled:opacity-40 cursor-pointer"
            >
              Verificar Cálculo
            </button>
          ) : (
            <button
              onClick={() => startNew()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-purple-500 px-6 py-2.5 text-sm font-bold text-white hover:bg-purple-400 cursor-pointer"
            >
              Próxima Mão
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* GABARITO DETALHADO */}
        {submitted && (
          <div className="rounded-2xl border border-stone-700 bg-stone-950/75 p-5 space-y-4 animate-tile-pop">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 pb-3">
              <div className="flex items-center gap-2.5">
                {pickedHan === res.totalHan && pickedPts === res.totalPoints && (isLimitHand || pickedFu === res.fu) ? (
                  <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                ) : (
                  <XCircle className="h-6 w-6 text-amber-400" />
                )}
                <div>
                  <div className="text-base font-extrabold text-white">
                    Gabarito: {res.totalHan} Han • {res.fu} Fu{' '}
                    {res.limitName && <span className="text-amber-300">({res.limitName})</span>} ={' '}
                    <span className="text-emerald-400">{res.totalPoints.toLocaleString('pt-BR')} pts</span>
                  </div>
                  <div className="text-xs text-stone-400">
                    {puzzle.context.isTsumo
                      ? isDealer
                        ? `Dealer Tsumo: ${res.tsumoNonDealerPay} de cada oponente`
                        : `Non-Dealer Tsumo: ${res.tsumoNonDealerPay} (Ko) / ${res.tsumoDealerPay} (Dealer)`
                      : `Ron direto: ${res.ronPayment} pontos`}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* LISTA DE YAKUS E DORAS */}
              <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-3.5">
                <div className="text-xs font-bold uppercase text-purple-300 mb-2">
                  Composição dos Han ({res.totalHan} Han)
                </div>
                <ul className="space-y-1.5 text-xs">
                  {res.yakus.map((y, idx) => (
                    <li key={`${y.id}-${idx}`} className="flex justify-between">
                      <span className="text-stone-200">
                        <strong>{y.nameJp}</strong> <span className="text-stone-400">({y.namePt})</span>
                      </span>
                      <span className="font-bold text-amber-300">+{y.han} Han</span>
                    </li>
                  ))}
                  {res.doraHan > 0 && (
                    <li className="flex justify-between text-emerald-300">
                      <span>Dora ({tileToCode(puzzle.doraTile)})</span>
                      <span className="font-bold">+{res.doraHan} Han</span>
                    </li>
                  )}
                  {res.akaDoraHan > 0 && (
                    <li className="flex justify-between text-rose-300">
                      <span>Aka-Dora (Red 5)</span>
                      <span className="font-bold">+{res.akaDoraHan} Han</span>
                    </li>
                  )}
                </ul>
              </div>

              {/* DETALHAMENTO DOS FU */}
              <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-3.5">
                <div className="text-xs font-bold uppercase text-sky-300 mb-2">
                  Composição dos Fu ({res.rawFu} → {res.fu} Fu)
                </div>
                <ul className="space-y-1.5 text-xs">
                  {res.fuBreakdown.map((f, idx) => (
                    <li key={idx} className="flex justify-between">
                      <span className="text-stone-300">{f.label}</span>
                      <span className="font-bold text-sky-300">+{f.fu} Fu</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
