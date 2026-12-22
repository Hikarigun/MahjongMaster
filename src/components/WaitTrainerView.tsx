import React, { useEffect, useState } from 'react';
import { CheckCircle2, ChevronRight, Clock, Eye, Flame, RefreshCw, XCircle } from 'lucide-react';
import { TileId, tileSuit, tileToCode } from '../engine/tiles';
import { generateTenpaiHand } from '../engine/shanten';
import { MahjongTile } from './MahjongTile';
import { playError, playSuccess, playTileClick } from '../utils/sound';

interface WaitTrainerViewProps {
  showTileLabels: boolean;
  stats: { attempts: number; perfect: number; streak: number };
  onRecordWait: (perfect: boolean) => void;
}

type WaitDifficulty = 'basic' | 'complex' | 'chinitsu';

export const WaitTrainerView: React.FC<WaitTrainerViewProps> = ({
  showTileLabels,
  stats,
  onRecordWait,
}) => {
  const [difficulty, setDifficulty] = useState<WaitDifficulty>('basic');
  const [puzzle, setPuzzle] = useState(() => generateTenpaiHand('basic'));
  const [selected, setSelected] = useState<Set<TileId>>(new Set());
  const [submitted, setSubmitted] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (submitted) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [submitted, puzzle]);

  const startNew = (diff = difficulty) => {
    setDifficulty(diff);
    setPuzzle(generateTenpaiHand(diff));
    setSelected(new Set());
    setSubmitted(false);
    setSeconds(0);
  };

  const toggleTile = (t: TileId) => {
    if (submitted) return;
    playTileClick();
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(t)) next.delete(t);
      else next.add(t);
      return next;
    });
  };

  const handleSubmit = () => {
    if (submitted) return;
    setSubmitted(true);
    const waitSet = new Set(puzzle.waits);
    const perfect =
      selected.size === waitSet.size &&
      Array.from(selected).every((t) => waitSet.has(t));
    if (perfect) playSuccess();
    else playError();
    onRecordWait(perfect);
  };

  const waitSet = new Set(puzzle.waits);
  const isPerfect =
    submitted &&
    selected.size === waitSet.size &&
    Array.from(selected).every((t) => waitSet.has(t));

  // Determina quais naipes exibir no seletor para agilizar a UX (no Chinitsu, só o naipe da mão!)
  const presentSuits = new Set(puzzle.hand13.map(tileSuit));
  const pickerRows: Array<{ label: string; tiles: TileId[] }> = [];
  if (difficulty === 'chinitsu') {
    const base = puzzle.hand13[0] < 9 ? 0 : puzzle.hand13[0] < 18 ? 9 : 18;
    const label = base === 0 ? 'Manzu (m)' : base === 9 ? 'Pinzu (p)' : 'Souzu (s)';
    pickerRows.push({
      label,
      tiles: Array.from({ length: 9 }, (_, i) => base + i),
    });
  } else {
    if (presentSuits.has('m')) pickerRows.push({ label: 'Manzu', tiles: [0, 1, 2, 3, 4, 5, 6, 7, 8] });
    if (presentSuits.has('p')) pickerRows.push({ label: 'Pinzu', tiles: [9, 10, 11, 12, 13, 14, 15, 16, 17] });
    if (presentSuits.has('s')) pickerRows.push({ label: 'Souzu', tiles: [18, 19, 20, 21, 22, 23, 24, 25, 26] });
    if (presentSuits.has('z')) pickerRows.push({ label: 'Honras', tiles: [27, 28, 29, 30, 31, 32, 33] });
  }

  const accPct = stats.attempts > 0 ? Math.round((stats.perfect / stats.attempts) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Eye className="h-6 w-6 text-sky-400" />
            Treino de Esperas &amp; Tenpai (Waits)
          </h1>
          <p className="text-xs text-stone-400 mt-0.5">
            Enxergue TODAS as peças vencedoras sem hesitar — essencial para evitar Furiten e Chombo no torneio!
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs rounded-xl border border-stone-800 bg-stone-900/70 px-3.5 py-2">
          <div>
            Perfeitas: <strong className="text-sky-400">{accPct}%</strong> ({stats.perfect}/{stats.attempts})
          </div>
          <div className="inline-flex items-center gap-1 text-amber-300 font-bold">
            <Flame className="h-3.5 w-3.5" /> {stats.streak}
          </div>
        </div>
      </div>

      {/* SELETOR DE DIFICULDADE */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-800 bg-stone-900/60 p-3.5">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['basic', 'Nível 1: Básicas (Ryanmen/Kanchan/Shanpon)'],
              ['complex', 'Nível 2: Formas Complexas (4-7 peças)'],
              ['chinitsu', 'Nível 3: Chinitsu Pro (13 peças mesmo naipe)'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              onClick={() => startNew(k)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                difficulty === k
                  ? 'bg-sky-600 text-white'
                  : 'bg-stone-950 text-stone-400 border border-stone-800 hover:text-stone-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs text-stone-300">
          <Clock className="h-4 w-4 text-amber-400" />
          <span className="font-mono font-bold">{seconds}s</span>
        </div>
      </div>

      {/* MÃO EM TENPAI */}
      <div className="felt-table rounded-2xl border border-emerald-500/30 p-6 space-y-5">
        <div className="flex items-center justify-between">
          <span className="rounded-lg bg-stone-950/70 border border-sky-400/30 px-2.5 py-1 text-xs font-bold text-sky-300">
            Mão de 13 peças em TENPAI
          </span>
          <button
            onClick={() => startNew()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-stone-950/70 border border-white/15 px-3 py-1.5 text-xs font-semibold text-stone-200 hover:bg-stone-900 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Pular / Nova
          </button>
        </div>

        <div className="flex flex-wrap justify-center gap-1 sm:gap-1.5 py-2">
          {puzzle.hand13.map((t, i) => (
            <MahjongTile key={`${t}-${i}`} tile={t} size="lg" showLabel={showTileLabels} />
          ))}
        </div>
      </div>

      {/* SELETOR DE PEÇAS VENCEDORAS */}
      <div className="rounded-2xl border border-stone-800 bg-stone-900/70 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white">
              Selecione TODAS as peças que completam esta mão:
            </h3>
            <p className="text-xs text-stone-400">
              Selecionadas ({selected.size}):{' '}
              {selected.size > 0
                ? Array.from(selected)
                    .sort((a, b) => a - b)
                    .map((t) => tileToCode(t))
                    .join(', ')
                : 'nenhuma ainda'}
            </p>
          </div>
          {!submitted ? (
            <button
              onClick={handleSubmit}
              disabled={selected.size === 0}
              className="rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-bold text-stone-950 transition hover:bg-amber-300 disabled:opacity-40 cursor-pointer"
            >
              Confirmar Esperas
            </button>
          ) : (
            <button
              onClick={() => startNew()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-5 py-2.5 text-xs font-bold text-stone-950 hover:bg-sky-400 cursor-pointer"
            >
              Próxima Mão
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="space-y-3">
          {pickerRows.map((row) => (
            <div key={row.label} className="flex flex-wrap items-center gap-2">
              <span className="w-14 text-[11px] font-bold uppercase text-stone-400">{row.label}</span>
              <div className="flex flex-wrap gap-1.5">
                {row.tiles.map((t) => {
                  const isSel = selected.has(t);
                  const isAns = waitSet.has(t);
                  const wrongPick = submitted && isSel && !isAns;
                  const missedAns = submitted && !isSel && isAns;
                  const rightPick = submitted && isSel && isAns;
                  return (
                    <div key={t} className="relative">
                      <MahjongTile
                        tile={t}
                        size="md"
                        showLabel={showTileLabels}
                        selected={!submitted && isSel}
                        highlighted={rightPick || missedAns}
                        dangerBadge={wrongPick}
                        onClick={!submitted ? () => toggleTile(t) : undefined}
                      />
                      {missedAns && (
                        <span className="pointer-events-none absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded bg-amber-500 px-1 text-[9px] font-black text-stone-950">
                          FALTOU
                        </span>
                      )}
                      {wrongPick && (
                        <span className="pointer-events-none absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded bg-rose-600 px-1 text-[9px] font-black text-white">
                          ERRO
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {submitted && (
          <div
            className={`rounded-xl border p-4 animate-tile-pop ${
              isPerfect
                ? 'border-emerald-500/40 bg-emerald-950/35'
                : 'border-rose-500/40 bg-rose-950/30'
            }`}
          >
            <div className="flex items-start gap-3">
              {isPerfect ? (
                <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400" />
              ) : (
                <XCircle className="h-6 w-6 shrink-0 text-rose-400" />
              )}
              <div className="space-y-1.5">
                <div className="font-bold text-white">
                  {isPerfect
                    ? `Visão de Raio-X! Todas as ${puzzle.waits.length} esperas corretas em ${seconds}s! (+20 XP)`
                    : `Quase lá! As esperas corretas são: ${puzzle.waits.map((w) => tileToCode(w)).join(', ')} (${puzzle.waits.length} tipos).`}
                </div>
                <p className="text-xs text-stone-300">{puzzle.shapeHint}</p>
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] font-semibold text-emerald-300">Gabarito:</span>
                  {puzzle.waits.map((w) => (
                    <MahjongTile key={w} tile={w} size="sm" showLabel={showTileLabels} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
