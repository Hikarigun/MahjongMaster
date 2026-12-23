import { useEffect, useState } from 'react';
import { setSoundEnabled } from '../utils/sound';

export interface UserProgress {
  xp: number;
  streakDays: number;
  lastStudyDate: string; // YYYY-MM-DD
  tournamentDate: string; // YYYY-MM-DD
  showTileLabels: boolean;
  soundEnabled: boolean;
  completedDays: number[];
  completedLessons: string[];
  stats: {
    efficiency: { attempts: number; optimal: number; streak: number; bestStreak: number };
    wwyd: { attempts: number; correct: number };
    waits: { attempts: number; perfect: number; streak: number };
    defense: { attempts: number; safeChoices: number; streak: number };
    scoring: { attempts: number; correct: number };
    yakuMissions: { attempts: number; completed: number; completedIds: string[] };
    matches: {
      roundsPlayed: number;
      wins: number;
      dealIns: number;
      coachOptimal: number;
      coachTotal: number;
    };
  };
}

const STORAGE_KEY = 'mahjong_master_dojo_progress_v1';

function todayStr(): string {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

function defaultTournamentDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().slice(0, 10);
}

export function createDefaultProgress(): UserProgress {
  return {
    xp: 0,
    streakDays: 1,
    lastStudyDate: todayStr(),
    tournamentDate: defaultTournamentDate(),
    showTileLabels: true,
    soundEnabled: true,
    completedDays: [],
    completedLessons: [],
    stats: {
      efficiency: { attempts: 0, optimal: 0, streak: 0, bestStreak: 0 },
      wwyd: { attempts: 0, correct: 0 },
      waits: { attempts: 0, perfect: 0, streak: 0 },
      defense: { attempts: 0, safeChoices: 0, streak: 0 },
      scoring: { attempts: 0, correct: 0 },
      yakuMissions: { attempts: 0, completed: 0, completedIds: [] },
      matches: { roundsPlayed: 0, wins: 0, dealIns: 0, coachOptimal: 0, coachTotal: 0 },
    },
  };
}

function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const def = createDefaultProgress();
    return {
      ...def,
      ...parsed,
      stats: {
        efficiency: { ...def.stats.efficiency, ...parsed.stats?.efficiency },
        wwyd: { ...def.stats.wwyd, ...parsed.stats?.wwyd },
        waits: { ...def.stats.waits, ...parsed.stats?.waits },
        defense: { ...def.stats.defense, ...parsed.stats?.defense },
        scoring: { ...def.stats.scoring, ...parsed.stats?.scoring },
        yakuMissions: {
          ...def.stats.yakuMissions,
          ...parsed.stats?.yakuMissions,
          completedIds: parsed.stats?.yakuMissions?.completedIds ?? [],
        },
        matches: { ...def.stats.matches, ...parsed.stats?.matches },
      },
    };
  } catch {
    return createDefaultProgress();
  }
}

export function getDojoRank(xp: number): { title: string; nextXp: number; level: number } {
  const ranks = [
    { title: 'Novato (10-Kyu)', min: 0 },
    { title: 'Aprendiz (7-Kyu)', min: 150 },
    { title: 'Estudante (4-Kyu)', min: 400 },
    { title: 'Competidor (1-Kyu)', min: 800 },
    { title: 'Shodan (1-Dan)', min: 1400 },
    { title: 'Nidan (2-Dan)', min: 2200 },
    { title: 'Sandan (3-Dan)', min: 3200 },
    { title: 'Mestre de Torneio (5-Dan)', min: 4500 },
    { title: 'Janshi Lendário (Tenhoui)', min: 6500 },
  ];
  let idx = 0;
  for (let i = 0; i < ranks.length; i++) {
    if (xp >= ranks[i].min) idx = i;
  }
  const nextXp = ranks[idx + 1]?.min ?? ranks[idx].min + 2000;
  return { title: ranks[idx].title, nextXp, level: idx + 1 };
}

export function useProgress() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());

  useEffect(() => {
    setSoundEnabled(progress.soundEnabled);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore quota errors
    }
  }, [progress]);

  const touchStreak = (prev: UserProgress): { streakDays: number; lastStudyDate: string } => {
    const today = todayStr();
    if (prev.lastStudyDate === today) {
      return { streakDays: prev.streakDays, lastStudyDate: today };
    }
    const last = new Date(prev.lastStudyDate + 'T00:00:00');
    const now = new Date(today + 'T00:00:00');
    const diffDays = Math.round((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
    return {
      streakDays: diffDays === 1 ? prev.streakDays + 1 : 1,
      lastStudyDate: today,
    };
  };

  const recordEfficiency = (isOptimal: boolean) => {
    setProgress((prev) => {
      const s = touchStreak(prev);
      const nextStreak = isOptimal ? prev.stats.efficiency.streak + 1 : 0;
      return {
        ...prev,
        ...s,
        xp: prev.xp + (isOptimal ? 15 : 5),
        stats: {
          ...prev.stats,
          efficiency: {
            attempts: prev.stats.efficiency.attempts + 1,
            optimal: prev.stats.efficiency.optimal + (isOptimal ? 1 : 0),
            streak: nextStreak,
            bestStreak: Math.max(prev.stats.efficiency.bestStreak, nextStreak),
          },
        },
      };
    });
  };

  const recordWwyd = (correct: boolean) => {
    setProgress((prev) => ({
      ...prev,
      ...touchStreak(prev),
      xp: prev.xp + (correct ? 25 : 8),
      stats: {
        ...prev.stats,
        wwyd: {
          attempts: prev.stats.wwyd.attempts + 1,
          correct: prev.stats.wwyd.correct + (correct ? 1 : 0),
        },
      },
    }));
  };

  const recordWait = (perfect: boolean) => {
    setProgress((prev) => ({
      ...prev,
      ...touchStreak(prev),
      xp: prev.xp + (perfect ? 20 : 6),
      stats: {
        ...prev.stats,
        waits: {
          attempts: prev.stats.waits.attempts + 1,
          perfect: prev.stats.waits.perfect + (perfect ? 1 : 0),
          streak: perfect ? prev.stats.waits.streak + 1 : 0,
        },
      },
    }));
  };

  const recordDefense = (isSafe: boolean) => {
    setProgress((prev) => ({
      ...prev,
      ...touchStreak(prev),
      xp: prev.xp + (isSafe ? 20 : 5),
      stats: {
        ...prev.stats,
        defense: {
          attempts: prev.stats.defense.attempts + 1,
          safeChoices: prev.stats.defense.safeChoices + (isSafe ? 1 : 0),
          streak: isSafe ? prev.stats.defense.streak + 1 : 0,
        },
      },
    }));
  };

  const recordScoring = (correct: boolean) => {
    setProgress((prev) => ({
      ...prev,
      ...touchStreak(prev),
      xp: prev.xp + (correct ? 25 : 8),
      stats: {
        ...prev.stats,
        scoring: {
          attempts: prev.stats.scoring.attempts + 1,
          correct: prev.stats.scoring.correct + (correct ? 1 : 0),
        },
      },
    }));
  };

  const recordYakuMission = (missionId: string, success: boolean) => {
    setProgress((prev) => {
      const existing = prev.stats.yakuMissions.completedIds;
      const completedIds =
        success && !existing.includes(missionId) ? [...existing, missionId] : existing;
      return {
        ...prev,
        ...touchStreak(prev),
        xp: prev.xp + (success ? 35 : 10),
        stats: {
          ...prev.stats,
          yakuMissions: {
            attempts: prev.stats.yakuMissions.attempts + 1,
            completed: prev.stats.yakuMissions.completed + (success ? 1 : 0),
            completedIds,
          },
        },
      };
    });
  };

  const recordMatchRound = (info: {
    won: boolean;
    dealtIn: boolean;
    coachOptimal: number;
    coachTotal: number;
  }) => {
    setProgress((prev) => ({
      ...prev,
      ...touchStreak(prev),
      xp: prev.xp + (info.won ? 45 : 20) + info.coachOptimal * 3,
      stats: {
        ...prev.stats,
        matches: {
          roundsPlayed: prev.stats.matches.roundsPlayed + 1,
          wins: prev.stats.matches.wins + (info.won ? 1 : 0),
          dealIns: prev.stats.matches.dealIns + (info.dealtIn ? 1 : 0),
          coachOptimal: prev.stats.matches.coachOptimal + info.coachOptimal,
          coachTotal: prev.stats.matches.coachTotal + info.coachTotal,
        },
      },
    }));
  };

  const toggleDayComplete = (day: number) => {
    setProgress((prev) => {
      const exists = prev.completedDays.includes(day);
      const completedDays = exists
        ? prev.completedDays.filter((d) => d !== day)
        : [...prev.completedDays, day].sort((a, b) => a - b);
      return {
        ...prev,
        ...touchStreak(prev),
        xp: prev.xp + (exists ? 0 : 40),
        completedDays,
      };
    });
  };

  const toggleLessonComplete = (lessonId: string) => {
    setProgress((prev) => {
      const exists = prev.completedLessons.includes(lessonId);
      const completedLessons = exists
        ? prev.completedLessons.filter((l) => l !== lessonId)
        : [...prev.completedLessons, lessonId];
      return {
        ...prev,
        ...touchStreak(prev),
        xp: prev.xp + (exists ? 0 : 35),
        completedLessons,
      };
    });
  };

  const updateSettings = (partial: Partial<Pick<UserProgress, 'showTileLabels' | 'soundEnabled' | 'tournamentDate'>>) => {
    setProgress((prev) => ({ ...prev, ...partial }));
  };

  const exportJson = (): string => JSON.stringify(progress, null, 2);

  const importJson = (raw: string): boolean => {
    try {
      const parsed = JSON.parse(raw) as UserProgress;
      if (typeof parsed.xp !== 'number' || !parsed.stats) return false;
      setProgress(parsed);
      return true;
    } catch {
      return false;
    }
  };

  const resetProgress = () => {
    setProgress(createDefaultProgress());
  };

  return {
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
  };
}
