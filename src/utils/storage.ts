import type {
  DailySummaryMetrics,
  DayPrayerStatus,
  GymDayCategory,
  GymDayId,
  GymDayPlan,
  GymExercise,
  HabitTrackerState,
  PrayerHistoryMap,
  PrayerKey,
  PrayerMeta,
} from '../types/tracker';
import { getGymDayIdForDate, toLocalDateKey } from './date';

export const STORAGE_KEYS = {
  prayers: 'iltizam_prayers_v1',
  gym: 'iltizam_gym_v1',
  habit: 'iltizam_habit_v1',
} as const;

export const PRAYERS: PrayerMeta[] = [
  { key: 'fajr', label: 'الفجر', timeHint: 'بداية اليوم والبركة' },
  { key: 'dhuhr', label: 'الظهر', timeHint: 'منتصف النهار' },
  { key: 'asr', label: 'العصر', timeHint: 'الصلاة الوسطى' },
  { key: 'maghrib', label: 'المغرب', timeHint: 'عند غروب الشمس' },
  { key: 'isha', label: 'العشاء', timeHint: 'ختام اليوم' },
];

export const GYM_CATEGORIES: GymDayCategory[] = ['حديد', 'كارديو', 'راحة', 'لياقة', 'مخصص'];

export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createEmptyDayPrayers(): DayPrayerStatus {
  return {
    fajr: false,
    dhuhr: false,
    asr: false,
    maghrib: false,
    isha: false,
  };
}

export function createDefaultGymSchedule(): GymDayPlan[] {
  return [
    {
      id: 'saturday',
      dayName: 'السبت',
      title: 'صدر وتراي',
      category: 'حديد',
      exercises: [
        { id: 'ex_sat_1', name: 'بنش برس بار مستوي', setsReps: '4 × 8-10', weight: '60 كجم', completed: false },
        { id: 'ex_sat_2', name: 'تجميع دمبل مائل', setsReps: '3 × 10-12', weight: '20 كجم', completed: false },
        { id: 'ex_sat_3', name: 'ترايسبس حبل', setsReps: '3 × 12-15', weight: '25 كجم', completed: false },
      ],
    },
    {
      id: 'sunday',
      dayName: 'الأحد',
      title: 'ظهر وباي',
      category: 'حديد',
      exercises: [
        { id: 'ex_sun_1', name: 'سحب أمامي عريض', setsReps: '4 × 10', weight: '55 كجم', completed: false },
        { id: 'ex_sun_2', name: 'تجديف بالبار', setsReps: '3 × 10', weight: '50 كجم', completed: false },
        { id: 'ex_sun_3', name: 'بايسبس دمبل تبادل', setsReps: '3 × 12', weight: '14 كجم', completed: false },
      ],
    },
    {
      id: 'monday',
      dayName: 'الإثنين',
      title: 'كارديو ومرونة',
      category: 'كارديو',
      exercises: [
        { id: 'ex_mon_1', name: 'جري أو مشي سريع على السير', setsReps: '30 دقيقة', weight: 'سرعة متوسطة', completed: false },
        { id: 'ex_mon_2', name: 'تمارين بطن (بلانك + كرنش)', setsReps: '3 × 45 ثانية', weight: 'وزن الجسم', completed: false },
      ],
    },
    {
      id: 'tuesday',
      dayName: 'الثلاثاء',
      title: 'أرجل وأكتاف',
      category: 'حديد',
      exercises: [
        { id: 'ex_tue_1', name: 'سكوات', setsReps: '4 × 8', weight: '70 كجم', completed: false },
        { id: 'ex_tue_2', name: 'ضغط أكتاف دمبل', setsReps: '3 × 10', weight: '16 كجم', completed: false },
        { id: 'ex_tue_3', name: 'رفرفة جانبية', setsReps: '3 × 15', weight: '8 كجم', completed: false },
      ],
    },
    {
      id: 'wednesday',
      dayName: 'الأربعاء',
      title: 'استشفاء وراحة',
      category: 'راحة',
      exercises: [],
    },
    {
      id: 'thursday',
      dayName: 'الخميس',
      title: 'جسم كامل ولياقة',
      category: 'لياقة',
      exercises: [
        { id: 'ex_thu_1', name: 'عقلة أو سحب علوي', setsReps: '3 × 10', weight: 'وزن الجسم', completed: false },
        { id: 'ex_thu_2', name: 'ضغط (Push-ups)', setsReps: '3 × 15', weight: 'وزن الجسم', completed: false },
        { id: 'ex_thu_3', name: 'دراجة هوائية', setsReps: '20 دقيقة', weight: 'مقاومة متوسطة', completed: false },
      ],
    },
    {
      id: 'friday',
      dayName: 'الجمعة',
      title: 'راحة أسبوعية',
      category: 'راحة',
      exercises: [],
    },
  ];
}

export function createDefaultHabitState(): HabitTrackerState {
  return {
    habitTitle: 'الابتعاد عن العادة السلبية',
    currentStreak: 0,
    bestStreak: 0,
    lastConfirmedDate: null,
    relapseLogs: [],
  };
}

export function loadFromStorage<T>(key: string, fallback: () => T): T {
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback();
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback();
    return JSON.parse(raw) as T;
  } catch {
    return fallback();
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota/privacy-mode errors gracefully
  }
}

// --- Pure Prayer Helpers ---

export function getDayPrayerStatus(history: PrayerHistoryMap, dateKey: string): DayPrayerStatus {
  return history[dateKey] ?? createEmptyDayPrayers();
}

export function togglePrayerInHistory(
  history: PrayerHistoryMap,
  dateKey: string,
  prayerKey: PrayerKey,
): PrayerHistoryMap {
  const current = getDayPrayerStatus(history, dateKey);
  return {
    ...history,
    [dateKey]: {
      ...current,
      [prayerKey]: !current[prayerKey],
    },
  };
}

export function countCompletedPrayers(status: DayPrayerStatus): number {
  return PRAYERS.reduce((sum, prayer) => (status[prayer.key] ? sum + 1 : sum), 0);
}

export function getPrayerCompletionPercent(status: DayPrayerStatus): number {
  return Math.round((countCompletedPrayers(status) / PRAYERS.length) * 100);
}

// --- Pure Gym Helpers ---

export function updateGymDayMeta(
  schedule: GymDayPlan[],
  dayId: GymDayId,
  updates: Partial<Pick<GymDayPlan, 'title' | 'category'>>,
): GymDayPlan[] {
  return schedule.map((day) => (day.id === dayId ? { ...day, ...updates } : day));
}

export function addExerciseToGymDay(
  schedule: GymDayPlan[],
  dayId: GymDayId,
  exercise: Omit<GymExercise, 'id' | 'completed'>,
): GymDayPlan[] {
  const trimmedName = exercise.name.trim();
  if (!trimmedName) return schedule;

  const newExercise: GymExercise = {
    id: createId('ex'),
    name: trimmedName,
    setsReps: exercise.setsReps.trim() || '3 × 10',
    weight: exercise.weight.trim() || '—',
    completed: false,
  };

  return schedule.map((day) =>
    day.id === dayId ? { ...day, exercises: [...day.exercises, newExercise] } : day,
  );
}

export function updateGymExercise(
  schedule: GymDayPlan[],
  dayId: GymDayId,
  exerciseId: string,
  updates: Partial<Pick<GymExercise, 'name' | 'setsReps' | 'weight'>>,
): GymDayPlan[] {
  return schedule.map((day) => {
    if (day.id !== dayId) return day;
    return {
      ...day,
      exercises: day.exercises.map((ex) =>
        ex.id === exerciseId
          ? {
              ...ex,
              name: updates.name !== undefined ? updates.name.trim() || ex.name : ex.name,
              setsReps: updates.setsReps !== undefined ? updates.setsReps.trim() || '—' : ex.setsReps,
              weight: updates.weight !== undefined ? updates.weight.trim() || '—' : ex.weight,
            }
          : ex,
      ),
    };
  });
}

export function toggleGymExercise(
  schedule: GymDayPlan[],
  dayId: GymDayId,
  exerciseId: string,
): GymDayPlan[] {
  return schedule.map((day) => {
    if (day.id !== dayId) return day;
    return {
      ...day,
      exercises: day.exercises.map((ex) =>
        ex.id === exerciseId ? { ...ex, completed: !ex.completed } : ex,
      ),
    };
  });
}

export function deleteGymExercise(
  schedule: GymDayPlan[],
  dayId: GymDayId,
  exerciseId: string,
): GymDayPlan[] {
  return schedule.map((day) => {
    if (day.id !== dayId) return day;
    return {
      ...day,
      exercises: day.exercises.filter((ex) => ex.id !== exerciseId),
    };
  });
}

export function resetWeeklyGymCompletion(schedule: GymDayPlan[]): GymDayPlan[] {
  return schedule.map((day) => ({
    ...day,
    exercises: day.exercises.map((ex) => ({ ...ex, completed: false })),
  }));
}

// --- Pure Habit Recovery Helpers ---

export function confirmHabitSuccessForDate(
  state: HabitTrackerState,
  dateKey: string = toLocalDateKey(),
): HabitTrackerState {
  if (state.lastConfirmedDate === dateKey) {
    return state;
  }
  const nextStreak = state.currentStreak + 1;
  return {
    ...state,
    currentStreak: nextStreak,
    bestStreak: Math.max(state.bestStreak, nextStreak),
    lastConfirmedDate: dateKey,
  };
}

export function undoHabitSuccessForDate(
  state: HabitTrackerState,
  dateKey: string = toLocalDateKey(),
): HabitTrackerState {
  if (state.lastConfirmedDate !== dateKey) {
    return state;
  }
  const nextStreak = Math.max(0, state.currentStreak - 1);
  return {
    ...state,
    currentStreak: nextStreak,
    lastConfirmedDate: null,
  };
}

export function recordHabitRelapse(
  state: HabitTrackerState,
  note: string,
  dateKey: string = toLocalDateKey(),
): HabitTrackerState {
  const newEntry = {
    id: createId('relapse'),
    date: dateKey,
    streakBeforeReset: state.currentStreak,
    note: note.trim(),
    createdAt: new Date().toISOString(),
  };

  return {
    ...state,
    currentStreak: 0,
    lastConfirmedDate: null,
    relapseLogs: [newEntry, ...state.relapseLogs].slice(0, 30),
  };
}

// --- Daily Achievement Summary ---

export function computeDailySummary(
  prayersHistory: PrayerHistoryMap,
  gymSchedule: GymDayPlan[],
  habitState: HabitTrackerState,
  todayDate: Date = new Date(),
): DailySummaryMetrics {
  const todayKey = toLocalDateKey(todayDate);
  const todayPrayers = getDayPrayerStatus(prayersHistory, todayKey);
  const prayersCompleted = countCompletedPrayers(todayPrayers);
  const prayersTotal = PRAYERS.length;
  const prayerPercent = Math.round((prayersCompleted / prayersTotal) * 100);

  const todayGymId = getGymDayIdForDate(todayDate);
  const todayGymDay = gymSchedule.find((d) => d.id === todayGymId) ?? gymSchedule[0];
  const gymTotal = todayGymDay.exercises.length;
  const gymCompleted = todayGymDay.exercises.filter((ex) => ex.completed).length;
  const isGymRestDay = todayGymDay.category === 'راحة' && gymTotal === 0;
  const gymPercent = isGymRestDay
    ? 100
    : gymTotal > 0
      ? Math.round((gymCompleted / gymTotal) * 100)
      : 0;

  const habitConfirmedToday = habitState.lastConfirmedDate === todayKey;
  const habitScore = habitConfirmedToday ? 100 : 0;

  // Weighted overall daily commitment score: Prayers (50%), Gym (30% or excluded if empty non-rest), Habit (20%)
  const hasGymTargets = gymTotal > 0 || isGymRestDay;
  const overallPercent = hasGymTargets
    ? Math.round(prayerPercent * 0.5 + gymPercent * 0.3 + habitScore * 0.2)
    : Math.round(prayerPercent * 0.7 + habitScore * 0.3);

  return {
    prayersCompleted,
    prayersTotal,
    prayerPercent,
    todayGymDay,
    gymCompleted,
    gymTotal,
    gymPercent,
    isGymRestDay,
    habitConfirmedToday,
    currentStreak: habitState.currentStreak,
    overallPercent,
  };
}
