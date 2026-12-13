import { useEffect, useMemo, useState } from 'react';
import { DailySummary } from './components/DailySummary';
import { GymSection } from './components/GymSection';
import { HabitSection } from './components/HabitSection';
import { Navbar } from './components/Navbar';
import { PrayerSection } from './components/PrayerSection';
import type {
  GymDayId,
  GymDayPlan,
  GymExercise,
  HabitTrackerState,
  PrayerHistoryMap,
  PrayerKey,
} from './types/tracker';
import { getGymDayIdForDate, toLocalDateKey } from './utils/date';
import {
  STORAGE_KEYS,
  addExerciseToGymDay,
  computeDailySummary,
  confirmHabitSuccessForDate,
  createDefaultGymSchedule,
  createDefaultHabitState,
  deleteGymExercise,
  loadFromStorage,
  recordHabitRelapse,
  resetWeeklyGymCompletion,
  saveToStorage,
  toggleGymExercise,
  togglePrayerInHistory,
  undoHabitSuccessForDate,
  updateGymDayMeta,
  updateGymExercise,
} from './utils/storage';

export function App() {
  const [todayDate, setTodayDate] = useState<Date>(() => new Date());
  const todayKey = toLocalDateKey(todayDate);
  const todayGymDayId = getGymDayIdForDate(todayDate);

  const [selectedPrayerDate, setSelectedPrayerDate] = useState<string>(todayKey);

  const [prayersHistory, setPrayersHistory] = useState<PrayerHistoryMap>(() =>
    loadFromStorage<PrayerHistoryMap>(STORAGE_KEYS.prayers, () => ({})),
  );

  const [gymSchedule, setGymSchedule] = useState<GymDayPlan[]>(() =>
    loadFromStorage<GymDayPlan[]>(STORAGE_KEYS.gym, createDefaultGymSchedule),
  );

  const [habitState, setHabitState] = useState<HabitTrackerState>(() =>
    loadFromStorage<HabitTrackerState>(STORAGE_KEYS.habit, createDefaultHabitState),
  );

  // Persist automatically on every state change
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.prayers, prayersHistory);
  }, [prayersHistory]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.gym, gymSchedule);
  }, [gymSchedule]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.habit, habitState);
  }, [habitState]);

  // Keep today's date fresh if tab stays open across midnight
  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = new Date();
      if (toLocalDateKey(now) !== toLocalDateKey(todayDate)) {
        setTodayDate(now);
      }
    }, 60_000);
    return () => window.clearInterval(interval);
  }, [todayDate]);

  const dailySummary = useMemo(
    () => computeDailySummary(prayersHistory, gymSchedule, habitState, todayDate),
    [prayersHistory, gymSchedule, habitState, todayDate],
  );

  // Prayer handlers
  function handleTogglePrayer(dateKey: string, prayerKey: PrayerKey) {
    setPrayersHistory((prev) => togglePrayerInHistory(prev, dateKey, prayerKey));
  }

  // Gym handlers
  function handleUpdateGymDayMeta(
    dayId: GymDayId,
    updates: Partial<Pick<GymDayPlan, 'title' | 'category'>>,
  ) {
    setGymSchedule((prev) => updateGymDayMeta(prev, dayId, updates));
  }

  function handleAddExercise(
    dayId: GymDayId,
    exercise: Omit<GymExercise, 'id' | 'completed'>,
  ) {
    setGymSchedule((prev) => addExerciseToGymDay(prev, dayId, exercise));
  }

  function handleUpdateExercise(
    dayId: GymDayId,
    exerciseId: string,
    updates: Partial<Pick<GymExercise, 'name' | 'setsReps' | 'weight'>>,
  ) {
    setGymSchedule((prev) => updateGymExercise(prev, dayId, exerciseId, updates));
  }

  function handleToggleExercise(dayId: GymDayId, exerciseId: string) {
    setGymSchedule((prev) => toggleGymExercise(prev, dayId, exerciseId));
  }

  function handleDeleteExercise(dayId: GymDayId, exerciseId: string) {
    setGymSchedule((prev) => deleteGymExercise(prev, dayId, exerciseId));
  }

  function handleResetWeekMarks() {
    setGymSchedule((prev) => resetWeeklyGymCompletion(prev));
  }

  // Habit handlers
  function handleUpdateHabitTitle(title: string) {
    setHabitState((prev) => ({ ...prev, habitTitle: title }));
  }

  function handleConfirmHabitToday() {
    setHabitState((prev) => confirmHabitSuccessForDate(prev, todayKey));
  }

  function handleUndoHabitToday() {
    setHabitState((prev) => undoHabitSuccessForDate(prev, todayKey));
  }

  function handleRecordRelapse(note: string) {
    setHabitState((prev) => recordHabitRelapse(prev, note, todayKey));
  }

  function handleDeleteRelapseLog(logId: string) {
    setHabitState((prev) => ({
      ...prev,
      relapseLogs: prev.relapseLogs.filter((entry) => entry.id !== logId),
    }));
  }

  return (
    <div className="min-h-screen bg-[#0B1117] text-slate-100">
      <Navbar todayKey={todayKey} overallPercent={dailySummary.overallPercent} />

      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-8">
        <DailySummary summary={dailySummary} />

        <PrayerSection
          selectedDate={selectedPrayerDate}
          todayKey={todayKey}
          history={prayersHistory}
          onSelectDate={setSelectedPrayerDate}
          onTogglePrayer={handleTogglePrayer}
        />

        <GymSection
          schedule={gymSchedule}
          todayGymDayId={todayGymDayId}
          onUpdateDayMeta={handleUpdateGymDayMeta}
          onAddExercise={handleAddExercise}
          onUpdateExercise={handleUpdateExercise}
          onToggleExercise={handleToggleExercise}
          onDeleteExercise={handleDeleteExercise}
          onResetWeekMarks={handleResetWeekMarks}
        />

        <HabitSection
          habit={habitState}
          todayKey={todayKey}
          onUpdateTitle={handleUpdateHabitTitle}
          onConfirmToday={handleConfirmHabitToday}
          onUndoToday={handleUndoHabitToday}
          onRecordRelapse={handleRecordRelapse}
          onDeleteRelapseLog={handleDeleteRelapseLog}
        />
      </main>

      <footer className="border-t border-slate-800/70 py-6 text-center text-xs text-slate-500">
        جميع بياناتك محفوظة محلياً على جهازك تلقائياً عبر LocalStorage
      </footer>
    </div>
  );
}

export default App;
