export interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
  createdAt: string;
}

export interface DayRecord {
  date: string;
  completedHabitIds: string[];
}

// Semana fixa: metas escolhidas uma única vez e válidas até o fim da semana.
export type WeekRewardType = 'chest' | 'potion' | 'coins';

export interface WeekReward {
  type: WeekRewardType;
  /** Dia da semana (0 = domingo ... 6 = sábado) em que a recompensa aparece. */
  dayIndex: number;
}

export interface WeekPlan {
  /** Chave da segunda-feira que inicia a semana (ex.: '2026-12-21'). */
  weekStart: string;
  habitIds: string[];
  rewards: WeekReward[];
}

export interface RewardRecord {
  date: string;
  type: WeekRewardType;
}

export interface Profile {
  name: string;
  avatar: string;
  username: string;
  photoUri: string | null;
}

export type ThemeMode = 'light' | 'dark';

export type CloveMood = 'animated' | 'neutral' | 'angry' | 'furious';

export interface AppData {
  habits: Habit[];
  history: DayRecord[];
  frozenDates: string[];
  xp: number;
  cloveCoins: number;
  freezes: number;
  openedChests: string[];
  potions: number;
  xpBoostUntil: number | null;
  weekPlan: WeekPlan | null;
  claimedRewards: RewardRecord[];
  profile: Profile;
  theme: ThemeMode;
  lastActiveDate: string | null;
  onboarded: boolean;
  moodHistory: Record<string, CloveMood>;
}

export const HABIT_ICONS = [
  '💧',
  '🏋️',
  '📚',
  '🧘',
  '🥗',
  '😴',
  '🚶',
  '✍️',
  '🎸',
  '🦷',
  '💊',
  '🌞',
  '💻',
  '🏠',
  '🎨',
  '🏃',
] as const;

export const HABIT_COLORS = [
  '#58CC02',
  '#1CB0F6',
  '#FF9600',
  '#CE82FF',
  '#FF4B4B',
  '#00CD9C',
] as const;

export const XP_PER_TASK = 10;
export const XP_DAY_BONUS = 20;
export const XP_PER_CHEST = 25;
export const FREEZE_COST = 50;
export const MAX_FREEZES = 2;
export const XP_PER_LEVEL = 100;
export const POTION_COST = 100;
export const POTION_DURATION_MS = 30 * 60 * 1000;

// Economia em Clove Coins (a Loja NUNCA gasta XP — XP só cresce).
export const COINS_PER_CHEST = 15;
export const COINS_POTION_COST = 60;
export const COINS_FREEZE_COST = 40;

/** Segunda-feira da semana (dominical? não: semana começa segunda) da data. */
export function weekStartKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const dow = dt.getDay();
  const diff = dow === 0 ? -6 : 1 - dow;
  dt.setDate(dt.getDate() + diff);
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${dt.getFullYear()}-${mm}-${dd}`;
}

/** Recompensas padrão posicionadas na trilha da semana (quarta, sexta, domingo). */
export const DEFAULT_WEEK_REWARDS: WeekReward[] = [
  { type: 'chest', dayIndex: 3 },
  { type: 'coins', dayIndex: 5 },
  { type: 'potion', dayIndex: 6 },
];

export function levelFromXp(xp: number): number {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}

export function levelProgressFromXp(xp: number): number {
  return xp % XP_PER_LEVEL;
}
