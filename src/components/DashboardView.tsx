import React, { useState } from 'react';
import {
  Award,
  BookA,
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  Download,
  Flame,
  Gamepad2,
  Shield,
  Sparkles,
  Target,
  Upload,
  Calculator,
  Eye,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { AppTab, FOURTEEN_DAY_PLAN } from '../data/curriculum';
import { UserProgress, getDojoRank } from '../store/progress';

interface DashboardViewProps {
  progress: UserProgress;
  onNavigate: (tab: AppTab, lessonId?: string) => void;
  onToggleDay: (day: number) => void;
  onUpdateTournamentDate: (date: string) => void;
  onExportJson: () => string;
  onImportJson: (raw: string) => boolean;
  onResetProgress: () => void;
}

function pct(ok: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((ok / total) * 100);
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  progress,
  onNavigate,
  onToggleDay,
  onUpdateTournamentDate,
  onExportJson,
  onImportJson,
  onResetProgress,
}) => {
  const [selectedWeek, setSelectedWeek] = useState<1 | 2>(1);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [importText, setImportText] = useState('');
  const [syncMsg, setSyncMsg] = useState('');

  const rank = getDojoRank(progress.xp);

  // Calcula dias restantes até o torneio
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(progress.tournamentDate + 'T00:00:00');
  const daysLeft = Math.max(0, Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));

  const effAcc = pct(progress.stats.efficiency.optimal, progress.stats.efficiency.attempts);
  const waitAcc = pct(progress.stats.waits.perfect, progress.stats.waits.attempts);
  const defAcc = pct(progress.stats.defense.safeChoices, progress.stats.defense.attempts);
  const scoreAcc = pct(progress.stats.scoring.correct, progress.stats.scoring.attempts);
  const coachAcc = pct(progress.stats.matches.coachOptimal, progress.stats.matches.coachTotal);

  const planCompletion = Math.round((progress.completedDays.length / 14) * 100);

  const pillars = [
    {
      name: 'Eficiência (Ukeire)',
      acc: effAcc,
      count: progress.stats.efficiency.attempts,
      target: 'Meta: 80%+',
      color: 'bg-emerald-500',
      tab: 'discard' as AppTab,
    },
    {
      name: 'Leitura de Esperas',
      acc: waitAcc,
      count: progress.stats.waits.attempts,
      target: 'Meta: 85%+',
      color: 'bg-sky-500',
      tab: 'waits' as AppTab,
    },
    {
      name: 'Defesa (Betaori)',
      acc: defAcc,
      count: progress.stats.defense.attempts,
      target: 'Meta: 85%+',
      color: 'bg-amber-500',
      tab: 'defense' as AppTab,
    },
    {
      name: 'Yaku & Pontuação',
      acc: scoreAcc,
      count: progress.stats.scoring.attempts,
      target: 'Meta: 80%+',
      color: 'bg-purple-500',
      tab: 'scoring' as AppTab,
    },
    {
      name: 'Partidas (Coach IA)',
      acc: coachAcc,
      count: progress.stats.matches.roundsPlayed,
      target: `${progress.stats.matches.wins} vitórias`,
      color: 'bg-rose-500',
      tab: 'match' as AppTab,
    },
  ];

  const handleCopyExport = () => {
    const data = onExportJson();
    navigator.clipboard?.writeText(data);
    setSyncMsg('Progresso copiado para a área de transferência! Cole no outro dispositivo.');
  };

  const handleImport = () => {
    if (onImportJson(importText)) {
      setSyncMsg('Progresso restaurado com sucesso!');
      setImportText('');
    } else {
      setSyncMsg('JSON inválido. Verifique se copiou todo o texto exportado.');
    }
  };

  return (
    <div className="space-y-6">
      {/* HERO BANNER */}
      <section className="felt-table relative overflow-hidden rounded-2xl border border-emerald-500/30 p-6 md:p-8">
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              BOOTCAMP INTENSIVO DE TORNEIO • RIICHI MAHJONG
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-4xl">
              Riichi Dojo: Rumo ao Pódio em 14 Dias
            </h1>
            <p className="text-sm leading-relaxed text-emerald-100/85 md:text-base">
              Treine exatamente o que decide torneios: <strong>eficiência de descarte (Ukeire)</strong>,{' '}
              <strong>leitura instantânea de esperas</strong>, <strong>defesa Betaori (Genbutsu/Kabe/Suji)</strong>,{' '}
              <strong>Yaku &amp; Han/Fu</strong> e <strong>partidas reais contra IA com Coach ao vivo</strong>.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                onClick={() => onNavigate('discard')}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-stone-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-300 cursor-pointer"
              >
                <Target className="h-4 w-4" />
                Treinar Descartes Agora
              </button>
              <button
                onClick={() => onNavigate('match')}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-950/60 px-4 py-2.5 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-900/70 cursor-pointer"
              >
                <Gamepad2 className="h-4 w-4" />
                Jogar Mesa com Coach IA
              </button>
            </div>
          </div>

          {/* CARD CONTAGEM REGRESSIVA & RANK */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2 lg:w-80 shrink-0">
            <div className="rounded-xl border border-white/10 bg-stone-950/60 p-3.5 backdrop-blur">
              <div className="flex items-center gap-1.5 text-xs text-emerald-300/80">
                <Calendar className="h-3.5 w-3.5" />
                Faltam p/ Torneio
              </div>
              <div className="mt-1 text-3xl font-black text-amber-400">
                {daysLeft} <span className="text-sm font-semibold text-stone-300">dias</span>
              </div>
              <input
                type="date"
                value={progress.tournamentDate}
                onChange={(e) => onUpdateTournamentDate(e.target.value)}
                className="mt-1.5 w-full rounded bg-stone-900/90 px-1.5 py-0.5 text-[11px] text-stone-300 border border-stone-700"
                title="Alterar data do torneio"
              />
            </div>

            <div className="rounded-xl border border-white/10 bg-stone-950/60 p-3.5 backdrop-blur">
              <div className="flex items-center gap-1.5 text-xs text-emerald-300/80">
                <Flame className="h-3.5 w-3.5 text-orange-400" />
                Sequência &amp; XP
              </div>
              <div className="mt-1 text-2xl font-black text-white">
                {progress.xp} <span className="text-xs font-semibold text-emerald-400">XP</span>
              </div>
              <div className="mt-1 text-[11px] font-medium text-amber-300">{rank.title}</div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-800">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-amber-400"
                  style={{ width: `${Math.min(100, Math.round((progress.xp / rank.nextXp) * 100))}%` }}
                />
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1 lg:col-span-2 rounded-xl border border-white/10 bg-stone-950/60 p-3.5 backdrop-blur flex items-center justify-between">
              <div>
                <div className="text-xs text-emerald-300/80">Plano de 14 Dias</div>
                <div className="text-lg font-bold text-white">
                  {progress.completedDays.length}/14 dias concluídos
                </div>
              </div>
              <div className="text-2xl font-black text-emerald-400">{planCompletion}%</div>
            </div>
          </div>
        </div>
      </section>

      {/* ATALHOS DOS MÓDULOS */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[
          {
            tab: 'discard' as AppTab,
            title: 'Eficiência & WWYD',
            desc: 'Engine real de Shanten/Ukeire + 10 dilemas clássicos de torneio.',
            icon: Target,
            accent: 'text-emerald-400 border-emerald-500/25 hover:border-emerald-400/60',
            badge: `${progress.stats.efficiency.attempts} treinos`,
          },
          {
            tab: 'yaku-mission' as AppTab,
            title: 'Missões de Yaku (Mãos Específicas)',
            desc: 'Simulador onde seu objetivo é montar um Yaku alvo (Tanyao, Pinfu, Honitsu, Chiitoi...).',
            icon: Award,
            accent: 'text-amber-300 border-amber-500/30 hover:border-amber-400/70',
            badge: `${progress.stats.yakuMissions.completedIds.length}/12 medalhas`,
          },
          {
            tab: 'waits' as AppTab,
            title: 'Leitura de Esperas',
            desc: 'Identifique todas as esperas em mãos básicas, complexas e Chinitsu.',
            icon: Eye,
            accent: 'text-sky-400 border-sky-500/25 hover:border-sky-400/60',
            badge: `${progress.stats.waits.attempts} mãos`,
          },
          {
            tab: 'defense' as AppTab,
            title: 'Defesa & Betaori',
            desc: 'Encontre Genbutsu, Kabe (No-Chance) e Suji contra oponentes em Riichi.',
            icon: Shield,
            accent: 'text-amber-400 border-amber-500/25 hover:border-amber-400/60',
            badge: `${progress.stats.defense.attempts} cenários`,
          },
          {
            tab: 'scoring' as AppTab,
            title: 'Yaku, Han & Fu',
            desc: 'Domine contagem de Fu (20/25/30/40) e pagamentos de torneio presencial.',
            icon: Calculator,
            accent: 'text-purple-400 border-purple-500/25 hover:border-purple-400/60',
            badge: `${progress.stats.scoring.attempts} cálculos`,
          },
          {
            tab: 'match' as AppTab,
            title: 'Mesa 4 Jogadores + Coach',
            desc: 'Partida real contra 3 IAs com dicas ao vivo e review dos seus descartes!',
            icon: Gamepad2,
            accent: 'text-rose-400 border-rose-500/25 hover:border-rose-400/60',
            badge: `${progress.stats.matches.roundsPlayed} rodadas`,
          },
          {
            tab: 'lessons' as AppTab,
            title: 'Lições & Enciclopédia Yaku',
            desc: '8 guias diretos ao ponto + todos os Yakus e tabela oficial Han/Fu.',
            icon: BookOpen,
            accent: 'text-teal-400 border-teal-500/25 hover:border-teal-400/60',
            badge: `${progress.completedLessons.length}/8 lidas`,
          },
          {
            tab: 'glossary' as AppTab,
            title: 'Glossário de Termos',
            desc: 'Significado claro de todas as palavras do Riichi (Ukeire, Suji, Kabe, Furiten, Oya...).',
            icon: BookA,
            accent: 'text-cyan-400 border-cyan-500/25 hover:border-cyan-400/60',
            badge: '50+ termos',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.tab}
              onClick={() => onNavigate(card.tab)}
              className={`group flex flex-col justify-between rounded-2xl border bg-stone-900/70 p-4 text-left transition hover:bg-stone-900 cursor-pointer ${card.accent}`}
            >
              <div className="flex items-start justify-between">
                <div className="rounded-xl bg-stone-950/80 p-2.5">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-stone-800 px-2.5 py-0.5 text-[11px] font-medium text-stone-300">
                  {card.badge}
                </span>
              </div>
              <div className="mt-3">
                <h3 className="font-bold text-stone-100 group-hover:text-white flex items-center justify-between">
                  {card.title}
                  <ArrowRight className="h-4 w-4 opacity-50 transition group-hover:translate-x-1 group-hover:opacity-100" />
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-stone-400">{card.desc}</p>
              </div>
            </button>
          );
        })}
      </section>

      {/* PAINEL DUPLO: PLANO 14 DIAS + MÉTRICAS DE PRONTIDÃO */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* PLANO 14 DIAS */}
        <section className="lg:col-span-2 rounded-2xl border border-stone-800 bg-stone-900/60 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Award className="h-5 w-5 text-amber-400" />
                Cronograma de 14 Dias para o Torneio
              </h2>
              <p className="text-xs text-stone-400 mt-0.5">
                30 minutos por dia seguindo esta ordem garante a maior evolução possível em 2 semanas.
              </p>
            </div>
            <div className="flex rounded-xl bg-stone-950 p-1 border border-stone-800">
              <button
                onClick={() => setSelectedWeek(1)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  selectedWeek === 1
                    ? 'bg-emerald-600 text-white'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                Semana 1 (Base &amp; Velocidade)
              </button>
              <button
                onClick={() => setSelectedWeek(2)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  selectedWeek === 2
                    ? 'bg-emerald-600 text-white'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                Semana 2 (Defesa &amp; Torneio)
              </button>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {FOURTEEN_DAY_PLAN.filter((d) => d.week === selectedWeek).map((item) => {
              const done = progress.completedDays.includes(item.day);
              return (
                <div
                  key={item.day}
                  className={`flex flex-col gap-3 rounded-xl border p-3.5 transition sm:flex-row sm:items-center sm:justify-between ${
                    done
                      ? 'border-emerald-500/35 bg-emerald-950/25'
                      : 'border-stone-800 bg-stone-950/50 hover:border-stone-700'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => onToggleDay(item.day)}
                      className="mt-0.5 shrink-0 text-emerald-400 hover:scale-110 transition cursor-pointer"
                      title={done ? 'Desmarcar dia' : 'Marcar dia como concluído'}
                    >
                      {done ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      ) : (
                        <Circle className="h-5 w-5 text-stone-600" />
                      )}
                    </button>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-stone-800 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                          DIA {item.day}
                        </span>
                        <span className={`font-semibold text-sm ${done ? 'line-through text-stone-400' : 'text-stone-100'}`}>
                          {item.title}
                        </span>
                        <span className="text-[11px] text-stone-500">~{item.durationMin} min</span>
                      </div>
                      <p className="mt-1 text-xs text-stone-400">{item.goal}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => onNavigate(item.targetTab, item.lessonId)}
                    className="shrink-0 self-end sm:self-center rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition cursor-pointer"
                  >
                    Estudar →
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* PRONTIDÃO & SYNC */}
        <section className="space-y-4">
          <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-5">
            <h2 className="text-base font-bold text-white">Prontidão por Pilar</h2>
            <p className="text-xs text-stone-400 mt-0.5">
              Foque seus treinos nos pilares com menor taxa de acerto.
            </p>
            <div className="mt-4 space-y-3.5">
              {pillars.map((p) => (
                <div key={p.name}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <button
                      onClick={() => onNavigate(p.tab)}
                      className="font-medium text-stone-200 hover:text-emerald-300 cursor-pointer"
                    >
                      {p.name}
                    </button>
                    <span className="text-stone-400">
                      <strong className="text-stone-100">{p.acc}%</strong> ({p.count}) • {p.target}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-stone-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${p.color}`}
                      style={{ width: `${Math.max(4, p.acc)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SINCRONIZAÇÃO ENTRE CELULAR E PC */}
          <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-5">
            <h3 className="text-sm font-bold text-white">Progresso &amp; Backup (Celular ⇄ PC)</h3>
            <p className="mt-1 text-xs text-stone-400">
              Seu progresso fica salvo automaticamente neste navegador. Use exportar/importar para transferir entre celular e computador.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={handleCopyExport}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-800 px-3 py-1.5 text-xs font-medium text-stone-200 hover:bg-stone-700 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Copiar Backup
              </button>
              <button
                onClick={() => setShowSyncModal((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-800 px-3 py-1.5 text-xs font-medium text-stone-200 hover:bg-stone-700 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                Importar
              </button>
              <button
                onClick={() => {
                  if (window.confirm('Tem certeza que deseja zerar todo o seu progresso?')) {
                    onResetProgress();
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-950/30 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-950/60 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Resetar
              </button>
            </div>
            {syncMsg && <p className="mt-2 text-xs text-emerald-400">{syncMsg}</p>}
            {showSyncModal && (
              <div className="mt-3 space-y-2">
                <textarea
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder="Cole aqui o JSON copiado do outro dispositivo..."
                  className="h-24 w-full rounded-lg border border-stone-700 bg-stone-950 p-2 text-xs text-stone-200"
                />
                <button
                  onClick={handleImport}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer"
                >
                  Restaurar Progresso
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
