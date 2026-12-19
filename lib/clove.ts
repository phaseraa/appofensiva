import type { CloveMood, DayRecord, Habit } from './types';
import { addDays } from './date';

export const MOOD_LABELS: Record<CloveMood, string> = {
  animated: 'Animada',
  neutral: 'Neutra',
  angry: 'Brava',
  furious: 'Furiosa',
};

// Regra de fechamento do dia: um dia em aberto conta como 'neutral' até ser
// fechado (100% → 'animated'). Se a virada pegar o dia em aberto, ele é
// avaliado: perdido com bloqueio → 'neutral'; perdido sem bloqueio →
// 'angry' (ou 'furious' se quebrou uma ofensiva de 3+ dias).
export function isDayComplete(history: DayRecord[], habits: Habit[], dateKey: string): boolean {
  const record = history.find((r) => r.date === dateKey);
  return !!record && habits.length > 0 && habits.every((h) => record.completedHabitIds.includes(h.id));
}

export function streakBeforeDate(history: DayRecord[], habits: Habit[], dateKey: string): number {
  let cursor = addDays(dateKey, -1);
  let count = 0;
  while (isDayComplete(history, habits, cursor)) {
    count += 1;
    cursor = addDays(cursor, -1);
  }
  return count;
}

export function missedDayMood(streakBefore: number): Extract<CloveMood, 'angry' | 'furious'> {
  return streakBefore >= 3 ? 'furious' : 'angry';
}

export function moodForClosedDay(params: {
  wasComplete: boolean;
  wasFrozen: boolean;
  streakBefore: number;
}): CloveMood {
  if (params.wasComplete) return 'animated';
  if (params.wasFrozen) return 'neutral';
  return missedDayMood(params.streakBefore);
}

export function currentCloveMood(params: {
  dayComplete: boolean;
  hasHabits: boolean;
  history: DayRecord[];
  habits: Habit[];
  frozenDates: string[];
  today: string;
}): CloveMood {
  if (params.dayComplete) return 'animated';
  if (!params.hasHabits) return 'neutral';
  const yesterday = addDays(params.today, -1);
  const yComplete = isDayComplete(params.history, params.habits, yesterday);
  const yFrozen = params.frozenDates.includes(yesterday);
  if (!yComplete && !yFrozen) {
    return missedDayMood(streakBeforeDate(params.history, params.habits, yesterday));
  }
  return 'neutral';
}

export interface MoodStats {
  animatedStreak: number;
  bestStreak: number;
  recent: { date: string; mood: CloveMood | null }[];
}

export function computeMoodStats(moodHistory: Record<string, CloveMood>, today: string): MoodStats {
  const start = moodHistory[today] === 'animated' ? today : addDays(today, -1);
  let animatedStreak = 0;
  let cursor = start;
  while (moodHistory[cursor] === 'animated') {
    animatedStreak += 1;
    cursor = addDays(cursor, -1);
  }

  const animatedKeys = Object.keys(moodHistory)
    .filter((k) => moodHistory[k] === 'animated')
    .sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const k of animatedKeys) {
    run = prev !== null && addDays(prev, 1) === k ? run + 1 : 1;
    if (run > best) best = run;
    prev = k;
  }

  const recent: { date: string; mood: CloveMood | null }[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = addDays(today, -i);
    recent.push({ date, mood: moodHistory[date] ?? null });
  }

  return { animatedStreak, bestStreak: Math.max(best, animatedStreak), recent };
}
