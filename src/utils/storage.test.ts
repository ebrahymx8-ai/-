import { describe, expect, it } from 'vitest';
import { getGymDayIdForDate, getRecentDateKeys, shiftDateKey, toLocalDateKey } from './date';
import {
  addExerciseToGymDay,
  computeDailySummary,
  confirmHabitSuccessForDate,
  countCompletedPrayers,
  createDefaultGymSchedule,
  createDefaultHabitState,
  deleteGymExercise,
  getDayPrayerStatus,
  getPrayerCompletionPercent,
  recordHabitRelapse,
  resetWeeklyGymCompletion,
  toggleGymExercise,
  togglePrayerInHistory,
  updateGymDayMeta,
  updateGymExercise,
} from './storage';

describe('date utilities', () => {
  it('formats and shifts local date keys accurately', () => {
    const d = new Date(2026, 11, 13, 13, 0, 0); // Dec 13, 2026 (Sunday)
    expect(toLocalDateKey(d)).toBe('2026-12-13');
    expect(shiftDateKey('2026-12-13', -1)).toBe('2026-12-12');
    expect(shiftDateKey('2026-12-13', 1)).toBe('2026-12-14');
    expect(getGymDayIdForDate(d)).toBe('sunday');
  });

  it('returns recent date keys in chronological order', () => {
    expect(getRecentDateKeys(3, '2026-12-13')).toEqual([
      '2026-12-11',
      '2026-12-12',
      '2026-12-13',
    ]);
  });
});

describe('prayer tracking logic', () => {
  it('toggles prayers and updates daily percentage accurately', () => {
    let history = {};
    const dateKey = '2026-12-13';

    expect(countCompletedPrayers(getDayPrayerStatus(history, dateKey))).toBe(0);
    expect(getPrayerCompletionPercent(getDayPrayerStatus(history, dateKey))).toBe(0);

    history = togglePrayerInHistory(history, dateKey, 'fajr');
    history = togglePrayerInHistory(history, dateKey, 'asr');
    expect(countCompletedPrayers(getDayPrayerStatus(history, dateKey))).toBe(2);
    expect(getPrayerCompletionPercent(getDayPrayerStatus(history, dateKey))).toBe(40);

    history = togglePrayerInHistory(history, dateKey, 'fajr');
    expect(countCompletedPrayers(getDayPrayerStatus(history, dateKey))).toBe(1);
    expect(getPrayerCompletionPercent(getDayPrayerStatus(history, dateKey))).toBe(20);
  });
});

describe('gym schedule CRUD and weekly reset', () => {
  it('supports editing day info, adding/editing/toggling/deleting exercises, and resetting weekly marks', () => {
    let schedule = createDefaultGymSchedule();
    expect(schedule).toHaveLength(7);
    expect(schedule[0].id).toBe('saturday');
    expect(schedule[6].id).toBe('friday');

    schedule = updateGymDayMeta(schedule, 'wednesday', { title: 'كارديو خفيف', category: 'كارديو' });
    const wed = schedule.find((d) => d.id === 'wednesday')!;
    expect(wed.title).toBe('كارديو خفيف');
    expect(wed.category).toBe('كارديو');

    schedule = addExerciseToGymDay(schedule, 'wednesday', {
      name: 'مشي مائل',
      setsReps: '25 دقيقة',
      weight: 'ميل 8',
    });
    expect(schedule.find((d) => d.id === 'wednesday')!.exercises).toHaveLength(1);

    const addedId = schedule.find((d) => d.id === 'wednesday')!.exercises[0].id;
    schedule = updateGymExercise(schedule, 'wednesday', addedId, { weight: 'ميل 10' });
    expect(schedule.find((d) => d.id === 'wednesday')!.exercises[0].weight).toBe('ميل 10');

    schedule = toggleGymExercise(schedule, 'wednesday', addedId);
    expect(schedule.find((d) => d.id === 'wednesday')!.exercises[0].completed).toBe(true);

    // Reset marks without deleting exercises
    schedule = resetWeeklyGymCompletion(schedule);
    const wedAfterReset = schedule.find((d) => d.id === 'wednesday')!;
    expect(wedAfterReset.exercises).toHaveLength(1);
    expect(wedAfterReset.exercises[0].completed).toBe(false);

    // Delete exercise
    schedule = deleteGymExercise(schedule, 'wednesday', addedId);
    expect(schedule.find((d) => d.id === 'wednesday')!.exercises).toHaveLength(0);
  });
});

describe('habit recovery tracker logic', () => {
  it('increments streak once per day, tracks best streak, and resets cleanly on relapse', () => {
    let habit = createDefaultHabitState();

    habit = confirmHabitSuccessForDate(habit, '2026-12-11');
    expect(habit.currentStreak).toBe(1);
    expect(habit.bestStreak).toBe(1);

    // Clicking again on the same day should not double-increment
    habit = confirmHabitSuccessForDate(habit, '2026-12-11');
    expect(habit.currentStreak).toBe(1);

    habit = confirmHabitSuccessForDate(habit, '2026-12-12');
    habit = confirmHabitSuccessForDate(habit, '2026-12-13');
    expect(habit.currentStreak).toBe(3);
    expect(habit.bestStreak).toBe(3);

    // Relapse resets currentStreak to 0, keeps bestStreak at 3, and saves log
    habit = recordHabitRelapse(habit, 'سهر وتصفح بدون هدف', '2026-12-13');
    expect(habit.currentStreak).toBe(0);
    expect(habit.bestStreak).toBe(3);
    expect(habit.relapseLogs).toHaveLength(1);
    expect(habit.relapseLogs[0].streakBeforeReset).toBe(3);
    expect(habit.relapseLogs[0].note).toBe('سهر وتصفح بدون هدف');
  });
});

describe('daily achievement summary', () => {
  it('computes accurate summary across prayers, today gym day, and habit state', () => {
    const today = new Date(2026, 11, 13, 13, 0, 0); // Sunday
    let prayers = {};
    prayers = togglePrayerInHistory(prayers, '2026-12-13', 'fajr');
    prayers = togglePrayerInHistory(prayers, '2026-12-13', 'dhuhr');
    prayers = togglePrayerInHistory(prayers, '2026-12-13', 'asr');

    let gym = createDefaultGymSchedule();
    const sunFirstId = gym.find((d) => d.id === 'sunday')!.exercises[0].id;
    gym = toggleGymExercise(gym, 'sunday', sunFirstId); // 1 of 3 = 33%

    let habit = createDefaultHabitState();
    habit = confirmHabitSuccessForDate(habit, '2026-12-13');

    const summary = computeDailySummary(prayers, gym, habit, today);
    expect(summary.prayersCompleted).toBe(3);
    expect(summary.prayerPercent).toBe(60);
    expect(summary.todayGymDay.id).toBe('sunday');
    expect(summary.gymCompleted).toBe(1);
    expect(summary.gymTotal).toBe(3);
    expect(summary.habitConfirmedToday).toBe(true);
    // 60*0.5 + 33*0.3 + 100*0.2 = 30 + 9.9 + 20 = 60
    expect(summary.overallPercent).toBe(60);
  });
});
