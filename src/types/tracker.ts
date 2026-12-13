export type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface PrayerMeta {
  key: PrayerKey;
  label: string;
  timeHint: string;
}

export type DayPrayerStatus = Record<PrayerKey, boolean>;

export type PrayerHistoryMap = Record<string, DayPrayerStatus>;

export type GymDayId =
  | 'saturday'
  | 'sunday'
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday';

export type GymDayCategory = 'حديد' | 'كارديو' | 'راحة' | 'لياقة' | 'مخصص';

export interface GymExercise {
  id: string;
  name: string;
  setsReps: string;
  weight: string;
  completed: boolean;
}

export interface GymDayPlan {
  id: GymDayId;
  dayName: string;
  title: string;
  category: GymDayCategory;
  exercises: GymExercise[];
}

export interface RelapseLogEntry {
  id: string;
  date: string;
  streakBeforeReset: number;
  note: string;
  createdAt: string;
}

export interface HabitTrackerState {
  habitTitle: string;
  currentStreak: number;
  bestStreak: number;
  lastConfirmedDate: string | null;
  relapseLogs: RelapseLogEntry[];
}

export interface DailySummaryMetrics {
  prayersCompleted: number;
  prayersTotal: number;
  prayerPercent: number;
  todayGymDay: GymDayPlan;
  gymCompleted: number;
  gymTotal: number;
  gymPercent: number;
  isGymRestDay: boolean;
  habitConfirmedToday: boolean;
  currentStreak: number;
  overallPercent: number;
}
