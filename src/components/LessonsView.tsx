import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Circle, Lightbulb, ArrowRight, Clock } from 'lucide-react';
import { AppTab, LESSONS } from '../data/curriculum';
import { TileRow } from './TileRow';

interface LessonsViewProps {
  initialLessonId?: string;
  completedLessons: string[];
  showTileLabels: boolean;
  onToggleLesson: (id: string) => void;
  onNavigate: (tab: AppTab) => void;
}

export const LessonsView: React.FC<LessonsViewProps> = ({
  initialLessonId,
  completedLessons,
  showTileLabels,
  onToggleLesson,
  onNavigate,
}) => {
  const [activeId, setActiveId] = useState<string>(initialLessonId ?? LESSONS[0].id);

  useEffect(() => {
    if (initialLessonId && LESSONS.some((l) => l.id === initialLessonId)) {
      setActiveId(initialLessonId);
    }
  }, [initialLessonId]);

  const activeLesson = LESSONS.find((l) => l.id === activeId) ?? LESSONS[0];
  const isDone = completedLessons.includes(activeLesson.id);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* LISTA LATERAL DE LIÇÕES */}
      <aside className="lg:col-span-4 space-y-2.5">
        <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-white flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-emerald-400" />
              Currículo do Dojo
            </h2>
            <span className="text-xs text-emerald-400 font-semibold">
              {completedLessons.length}/{LESSONS.length}
            </span>
          </div>
          <p className="mt-1 text-xs text-stone-400">
            Lições curtas e práticas baseadas nos fundamentos do Riichi moderno de torneio.
          </p>

          <div className="mt-4 space-y-1.5">
            {LESSONS.map((lesson) => {
              const selected = lesson.id === activeLesson.id;
              const done = completedLessons.includes(lesson.id);
              return (
                <button
                  key={lesson.id}
                  onClick={() => setActiveId(lesson.id)}
                  className={`w-full flex items-start gap-2.5 rounded-xl border p-3 text-left transition cursor-pointer ${
                    selected
                      ? 'border-emerald-500/60 bg-emerald-950/40'
                      : 'border-stone-800/80 bg-stone-950/40 hover:border-stone-700'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <Circle className="h-4 w-4 text-stone-600" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold text-amber-400">#{lesson.number}</span>
                      <span className="text-xs font-semibold text-stone-100 truncate">
                        {lesson.title}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-[11px] text-stone-500">
                      <span>{lesson.level}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-0.5">
                        <Clock className="h-3 w-3" /> {lesson.readTimeMin} min
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* CONTEÚDO DA LIÇÃO */}
      <article className="lg:col-span-8 rounded-2xl border border-stone-800 bg-stone-900/60 p-6 md:p-8 space-y-6">
        <header className="border-b border-stone-800 pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
              Lição {activeLesson.number} de {LESSONS.length}
            </span>
            <span className="rounded-full bg-stone-800 px-2.5 py-0.5 text-xs text-stone-300">
              {activeLesson.level}
            </span>
            <span className="text-xs text-stone-400">~{activeLesson.readTimeMin} min de leitura</span>
          </div>
          <h1 className="mt-3 text-2xl font-extrabold text-white">{activeLesson.title}</h1>
          <p className="mt-1.5 text-sm text-stone-300">{activeLesson.subtitle}</p>
        </header>

        <div className="space-y-6">
          {activeLesson.sections.map((sec, idx) => (
            <div key={idx} className="space-y-3">
              <h3 className="text-base font-bold text-amber-300">{sec.heading}</h3>
              <p className="text-sm leading-relaxed text-stone-200">{sec.body}</p>

              {sec.tilesExample && (
                <div className="felt-table rounded-xl border border-emerald-500/25 p-4 space-y-2.5">
                  <TileRow
                    notation={sec.tilesExample}
                    size="md"
                    showLabel={showTileLabels}
                  />
                  {sec.tilesCaption && (
                    <p className="text-xs text-emerald-100/90 leading-relaxed">
                      {sec.tilesCaption}
                    </p>
                  )}
                </div>
              )}

              {sec.keyTip && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5">
                  <Lightbulb className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
                  <p className="text-xs leading-relaxed text-amber-100">
                    <strong className="text-amber-300">Dica de Torneio: </strong>
                    {sec.keyTip}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-800 pt-5">
          <button
            onClick={() => onToggleLesson(activeLesson.id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition cursor-pointer ${
              isDone
                ? 'border border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                : 'bg-emerald-600 text-white hover:bg-emerald-500'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {isDone ? 'Lição Concluída ✓' : 'Marcar como Concluída (+35 XP)'}
          </button>

          <button
            onClick={() => onNavigate(activeLesson.practiceTab)}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-stone-950 hover:bg-amber-300 transition cursor-pointer"
          >
            Praticar Agora
            <ArrowRight className="h-4 w-4" />
          </button>
        </footer>
      </article>
    </div>
  );
};
