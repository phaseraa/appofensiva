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

export type ThemeMode = 'system' | 'light' | 'dark';

export type WeekPathStatus = 'draft' | 'locked';

export type WeekRhythm = 'padrao' | 'leve' | 'bonus';

export const WEEK_RHYTHM_LABELS: Record<WeekRhythm, string> = {
  padrao: 'Padrão',
  leve: 'Leve',
  bonus: 'Bônus',
};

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
  profile: Profile;
  theme: ThemeMode;
  lastActiveDate: string | null;
  /** Semana ativa (domingo que a inicia). Null = semana em preparação (edição liberada). */
  weekKey: string | null;
  /** Caminho da semana: 'draft' em preparação, 'locked' após confirmar a prévia. */
  weekPathStatus: WeekPathStatus;
  /** Identificador da semana selada (persistido para nunca ficar preso em rascunho). */
  lockedWeekId: string | null;
  /** Ritmo escolhido ao confirmar o caminho da semana. */
  weekRhythm: WeekRhythm;
  /** Trava anti-fraude: o Passe de Ajuste pode ser usado no máximo 1x por semana. */
  adjustPassUsed: boolean;
  onboarded: boolean;
  moodHistory: Record<string, CloveMood>;
}

// Chaves dos ícones (PNGs em assets/icones_final); emojis antigos são
// convertidos para as chaves na leitura dos dados salvos (iconKeyFor).
export const HABIT_ICONS = [
  'agua',
  'academia',
  'leitura',
  'meditacao',
  'salada',
  'dormir',
  'caminhada',
  'escrever',
  'musica',
  'dentes',
  'remedio',
  'sol',
  'computador',
  'casa',
  'arte',
  'corrida',
] as const;

export const HABIT_COLORS = [
  '#58CC02',
  '#1CB0F6',
  '#FF9600',
  '#CE82FF',
  '#FF4B4B',
  '#00CD9C',
] as const;

export const XP_PER_TASK = 20;
export const COINS_PER_TASK = 10;
export const XP_DAY_BONUS = 30;
export const COINS_DAY_BONUS = 25;
export const XP_PER_CHEST = 50;
export const COINS_PER_CHEST = 60;
export const XP_WEEK_BONUS = 150;
export const COINS_WEEK_BONUS = 150;
export const FREEZE_COST = 50;
export const MAX_FREEZES = 2;
export const XP_PER_LEVEL = 100;
export const POTION_COIN_COST = 120;
export const FREEZE_COIN_COST = 200;
export const POTION_DURATION_MS = 30 * 60 * 1000;
export const ADJUST_PASS_COST = 100;

export function levelFromXp(xp: number): number {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}

export function levelProgressFromXp(xp: number): number {
  return xp % XP_PER_LEVEL;
}
