import React, { useState } from 'react';
import {
  Award,
  BookA,
  BookMarked,
  BookOpen,
  Calculator,
  Eye,
  Gamepad2,
  LayoutDashboard,
  Shield,
  Tag,
  Target,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AppTab } from './data/curriculum';
import { useProgress, getDojoRank } from './store/progress';
import { DashboardView } from './components/DashboardView';
import { DiscardTrainerView } from './components/DiscardTrainerView';
import { WaitTrainerView } from './components/WaitTrainerView';
import { DefenseTrainerView } from './components/DefenseTrainerView';
import { ScoringTrainerView } from './components/ScoringTrainerView';
import { YakuMissionView } from './components/YakuMissionView';
import { MatchView } from './components/MatchView';
import { LessonsView } from './components/LessonsView';
import { YakuReferenceView } from './components/YakuReferenceView';
import { GlossaryQuickModal, GlossaryView } from './components/GlossaryView';

const NAV_ITEMS: Array<{ id: AppTab; label: string; short: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Dojo & Plano 14d', short: 'Dojo', icon: LayoutDashboard },
  { id: 'discard', label: 'Descarte (Ukeire)', short: 'Descarte', icon: Target },
  { id: 'yaku-mission', label: 'Missões de Yaku', short: 'Missões', icon: Award },
  { id: 'waits', label: 'Esperas & Tenpai', short: 'Esperas', icon: Eye },
  { id: 'defense', label: 'Defesa (Betaori)', short: 'Defesa', icon: Shield },
  { id: 'scoring', label: 'Han, Fu & Pontos', short: 'Pontos', icon: Calculator },
  { id: 'match', label: 'Partida + Coach', short: 'Partida', icon: Gamepad2 },
  { id: 'lessons', label: 'Lições', short: 'Lições', icon: BookOpen },
  { id: 'yaku', label: 'Yaku & Tabela', short: 'Yaku', icon: BookMarked },
  { id: 'glossary', label: 'Glossário', short: 'Termos', icon: BookA },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [activeLessonId, setActiveLessonId] = useState<string | undefined>(undefined);
  const [quickDictOpen, setQuickDictOpen] = useState(false);

  const {
    progress,
    recordEfficiency,
    recordWwyd,
    recordWait,
    recordDefense,
    recordScoring,
    recordYakuMission,
    recordMatchRound,
    toggleDayComplete,
    toggleLessonComplete,
    updateSettings,
    exportJson,
    importJson,
    resetProgress,
  } = useProgress();

  const rank = getDojoRank(progress.xp);

  const handleNavigate = (tab: AppTab, lessonId?: string) => {
    setActiveTab(tab);
    if (lessonId) setActiveLessonId(lessonId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#09110e] text-stone-100 flex flex-col">
      {/* TOP BAR FIXA */}
      <header className="sticky top-0 z-40 border-b border-stone-800/90 bg-[#09110e]/92 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-2.5 flex items-center justify-between gap-3">
          <button
            onClick={() => handleNavigate('dashboard')}
            className="flex items-center gap-2.5 text-left cursor-pointer group"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-800 border border-emerald-300/40 shadow-md shadow-emerald-950 text-lg font-black text-white">
              中
            </div>
            <div>
              <div className="text-sm font-black tracking-tight text-white group-hover:text-emerald-300 transition">
                MahjongMaster
              </div>
              <div className="text-[10px] font-semibold text-amber-300/90">
                Riichi Dojo • {rank.title} ({progress.xp} XP)
              </div>
            </div>
          </button>

          {/* TOGGLES GLOBAIS: DICIONÁRIO RÁPIDO + LABELS NAS PEÇAS + SOM */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setQuickDictOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-teal-500/40 bg-teal-500/15 px-2.5 py-1.5 text-xs font-semibold text-teal-200 hover:bg-teal-500/25 transition cursor-pointer"
              title="Abrir Dicionário Rápido de termos sem sair da tela atual"
            >
              <BookA className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Dicionário</span>
            </button>

            <button
              onClick={() => updateSettings({ showTileLabels: !progress.showTileLabels })}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                progress.showTileLabels
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-stone-700 bg-stone-900 text-stone-400 hover:text-stone-200'
              }`}
              title="Mostrar/Ocultar códigos auxiliares (1m, 5p, E) nas peças"
            >
              <Tag className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Índices: {progress.showTileLabels ? 'ON' : 'OFF'}</span>
            </button>

            <button
              onClick={() => updateSettings({ soundEnabled: !progress.soundEnabled })}
              className={`inline-flex items-center justify-center rounded-lg border p-1.5 transition cursor-pointer ${
                progress.soundEnabled
                  ? 'border-stone-700 bg-stone-900 text-emerald-300 hover:bg-stone-800'
                  : 'border-stone-800 bg-stone-950 text-stone-500'
              }`}
              title={progress.soundEnabled ? 'Silenciar efeitos sonoros' : 'Ativar efeitos sonoros'}
            >
              {progress.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* NAVEGAÇÃO HORIZONTAL */}
        <nav className="mx-auto max-w-7xl px-3 pb-2 overflow-x-auto">
          <div className="flex items-center gap-1 min-w-max">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-950'
                      : 'text-stone-400 hover:bg-stone-900 hover:text-stone-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">{item.label}</span>
                  <span className="md:hidden">{item.short}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            progress={progress}
            onNavigate={handleNavigate}
            onToggleDay={toggleDayComplete}
            onUpdateTournamentDate={(date) => updateSettings({ tournamentDate: date })}
            onExportJson={exportJson}
            onImportJson={importJson}
            onResetProgress={resetProgress}
          />
        )}

        {activeTab === 'discard' && (
          <DiscardTrainerView
            showTileLabels={progress.showTileLabels}
            stats={progress.stats.efficiency}
            wwydStats={progress.stats.wwyd}
            onRecordEfficiency={recordEfficiency}
            onRecordWwyd={recordWwyd}
          />
        )}

        {activeTab === 'waits' && (
          <WaitTrainerView
            showTileLabels={progress.showTileLabels}
            stats={progress.stats.waits}
            onRecordWait={recordWait}
          />
        )}

        {activeTab === 'defense' && (
          <DefenseTrainerView
            showTileLabels={progress.showTileLabels}
            stats={progress.stats.defense}
            onRecordDefense={recordDefense}
          />
        )}

        {activeTab === 'scoring' && (
          <ScoringTrainerView
            showTileLabels={progress.showTileLabels}
            stats={progress.stats.scoring}
            onRecordScoring={recordScoring}
          />
        )}

        {activeTab === 'yaku-mission' && (
          <YakuMissionView
            showTileLabels={progress.showTileLabels}
            missionStats={progress.stats.yakuMissions}
            onRecordYakuMission={recordYakuMission}
          />
        )}

        {activeTab === 'match' && (
          <MatchView
            showTileLabels={progress.showTileLabels}
            onRecordMatchRound={recordMatchRound}
          />
        )}

        {activeTab === 'lessons' && (
          <LessonsView
            initialLessonId={activeLessonId}
            completedLessons={progress.completedLessons}
            showTileLabels={progress.showTileLabels}
            onToggleLesson={toggleLessonComplete}
            onNavigate={handleNavigate}
          />
        )}

        {activeTab === 'yaku' && (
          <YakuReferenceView showTileLabels={progress.showTileLabels} />
        )}

        {activeTab === 'glossary' && (
          <GlossaryView showTileLabels={progress.showTileLabels} />
        )}
      </main>

      <GlossaryQuickModal
        open={quickDictOpen}
        onClose={() => setQuickDictOpen(false)}
        showTileLabels={progress.showTileLabels}
      />

      <footer className="border-t border-stone-900 py-4 text-center text-[11px] text-stone-500">
        MahjongMaster — Riichi Dojo de Torneio • Desenvolvido para preparação intensiva de 14 dias
      </footer>
    </div>
  );
}
