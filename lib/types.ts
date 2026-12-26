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

export interface Profile {
  name: string;
  avatar: string;
  username: string;
  photoUri: string | null;
}

export type ThemeMode = 'light' | 'dark';

export type CloveMood = 'animated' | 'neutral' | 'angry' | 'furious';

export type WeekReward = 'chest' | 'xpPotion' | 'coins';

export interface WeekRewardSlot {
  /** Posição na trilha (índice), começa em 1. */
  afterHabitIndex: number;
  reward: WeekReward;
}

export interface WeekPlan {
  /** Data (YYYY-MM-DD) do início da semana (domingo). */
  start: string;
  /** Metas fixas escolhidas para a semana, em ordem da trilha. */
  habits: Habit[];
  rewards: WeekRewardSlot[];
  /** Metas concluídas por data da semana (YYYY-MM-DD → ids). */
  progress: Record<string, string[]>;
}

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
  profile: Profile;
  theme: ThemeMode;
  lastActiveDate: string | null;
  onboarded: boolean;
  moodHistory: Record<string, CloveMood>;
  week: WeekPlan | null;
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
export const COINS_PER_CHEST = 15;
export const COINS_FOR_COIN_REWARD = 20;

export function levelFromXp(xp: number): number {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}

export function levelProgressFromXp(xp: number): number {
  return xp % XP_PER_LEVEL;
}
