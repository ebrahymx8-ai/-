import { useState } from 'react';
import {
  Check,
  Dumbbell,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import type {
  GymDayCategory,
  GymDayId,
  GymDayPlan,
  GymExercise,
} from '../types/tracker';
import { GYM_CATEGORIES } from '../utils/storage';

interface GymSectionProps {
  schedule: GymDayPlan[];
  todayGymDayId: GymDayId;
  onUpdateDayMeta: (
    dayId: GymDayId,
    updates: Partial<Pick<GymDayPlan, 'title' | 'category'>>,
  ) => void;
  onAddExercise: (
    dayId: GymDayId,
    exercise: Omit<GymExercise, 'id' | 'completed'>,
  ) => void;
  onUpdateExercise: (
    dayId: GymDayId,
    exerciseId: string,
    updates: Partial<Pick<GymExercise, 'name' | 'setsReps' | 'weight'>>,
  ) => void;
  onToggleExercise: (dayId: GymDayId, exerciseId: string) => void;
  onDeleteExercise: (dayId: GymDayId, exerciseId: string) => void;
  onResetWeekMarks: () => void;
}

function getCategoryStyle(category: GymDayCategory): string {
  switch (category) {
    case 'حديد':
      return 'bg-sky-500/15 text-sky-300 ring-sky-500/30';
    case 'كارديو':
      return 'bg-amber-500/15 text-amber-300 ring-amber-500/30';
    case 'راحة':
      return 'bg-slate-700/50 text-slate-300 ring-slate-600/50';
    case 'لياقة':
      return 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30';
    default:
      return 'bg-violet-500/15 text-violet-300 ring-violet-500/30';
  }
}

export function GymSection({
  schedule,
  todayGymDayId,
  onUpdateDayMeta,
  onAddExercise,
  onUpdateExercise,
  onToggleExercise,
  onDeleteExercise,
  onResetWeekMarks,
}: GymSectionProps) {
  const [selectedDayId, setSelectedDayId] = useState<GymDayId>(todayGymDayId);
  const [newName, setNewName] = useState('');
  const [newSetsReps, setNewSetsReps] = useState('');
  const [newWeight, setNewWeight] = useState('');

  const [editingExerciseId, setEditingExerciseId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editSetsReps, setEditSetsReps] = useState('');
  const [editWeight, setEditWeight] = useState('');

  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const activeDay = schedule.find((d) => d.id === selectedDayId) ?? schedule[0];
  const completedCount = activeDay.exercises.filter((ex) => ex.completed).length;
  const totalCount = activeDay.exercises.length;
  const totalWeeklyCompleted = schedule.reduce(
    (sum, d) => sum + d.exercises.filter((ex) => ex.completed).length,
    0,
  );

  function handleSelectDay(dayId: GymDayId) {
    setSelectedDayId(dayId);
    setEditingExerciseId(null);
  }

  function handleAddSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddExercise(activeDay.id, {
      name: newName,
      setsReps: newSetsReps,
      weight: newWeight,
    });
    setNewName('');
    setNewSetsReps('');
    setNewWeight('');
  }

  function startEditingExercise(ex: GymExercise) {
    setEditingExerciseId(ex.id);
    setEditName(ex.name);
    setEditSetsReps(ex.setsReps);
    setEditWeight(ex.weight);
  }

  function saveEditingExercise(exerciseId: string) {
    if (!editName.trim()) return;
    onUpdateExercise(activeDay.id, exerciseId, {
      name: editName,
      setsReps: editSetsReps,
      weight: editWeight,
    });
    setEditingExerciseId(null);
  }

  return (
    <section
      id="gym-section"
      aria-labelledby="gym-heading"
      className="scroll-mt-24 rounded-2xl border border-slate-800/90 bg-[#131C26] p-5 shadow-lg shadow-black/15 sm:p-6"
    >
      {/* Header & Weekly Reset Button */}
      <div className="flex flex-col gap-4 border-b border-slate-800 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400 ring-1 ring-sky-500/25">
            <Dumbbell className="h-5 w-5" />
          </div>
          <div>
            <h2 id="gym-heading" className="text-lg font-bold text-slate-100 sm:text-xl">
              جدول النادي الأسبوعي
            </h2>
            <p className="mt-0.5 text-sm text-slate-400">
              عدّل أيامك وتمارينك بحرية، وحدد ما أنجزته خلال الأسبوع
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!confirmResetOpen ? (
            <button
              type="button"
              disabled={totalWeeklyCompleted === 0}
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-700 bg-[#0F1720] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-sky-500/50 hover:text-sky-300 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <RotateCcw className="h-4 w-4" />
              <span>إعادة ضبط علامات الأسبوع</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-sky-500/40 bg-sky-500/10 p-1.5">
              <span className="px-2 text-xs font-medium text-sky-200">
                تصفير علامات الإنجاز مع الإبقاء على التمارين؟
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetWeekMarks();
                  setConfirmResetOpen(false);
                }}
                className="rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-sky-400"
              >
                نعم، ابدأ أسبوعاً جديداً
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700"
              >
                إلغاء
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 7-Day Selector Grid (Saturday -> Friday) */}
      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {schedule.map((day) => {
          const isSelected = day.id === activeDay.id;
          const isToday = day.id === todayGymDayId;
          const dayDone = day.exercises.filter((ex) => ex.completed).length;
          const dayTotal = day.exercises.length;
          const allDone = dayTotal > 0 && dayDone === dayTotal;

          return (
            <button
              key={day.id}
              type="button"
              onClick={() => handleSelectDay(day.id)}
              className={`flex flex-col justify-between rounded-xl border p-3 text-right transition active:scale-[0.98] ${
                isSelected
                  ? 'border-sky-400/70 bg-sky-500/12 ring-1 ring-sky-400/30'
                  : 'border-slate-800 bg-[#0F1720] hover:border-slate-700 hover:bg-[#16202C]'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-sm font-bold text-slate-100">{day.dayName}</span>
                {isToday && (
                  <span className="rounded-md bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-300">
                    اليوم
                  </span>
                )}
              </div>

              <p className="mt-1.5 truncate text-xs text-slate-300" title={day.title}>
                {day.title || 'بدون عنوان'}
              </p>

              <div className="mt-2.5 flex items-center justify-between gap-1">
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1 ${getCategoryStyle(
                    day.category,
                  )}`}
                >
                  {day.category}
                </span>
                <span
                  className={`tabular-nums text-[11px] font-semibold ${
                    allDone ? 'text-emerald-400' : 'text-slate-400'
                  }`}
                >
                  {dayTotal > 0 ? `${dayDone}/${dayTotal}` : '—'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Day Editor */}
      <div className="mt-5 rounded-2xl border border-slate-800 bg-[#0F1720] p-4 sm:p-5">
        {/* Editable Day Title & Type */}
        <div className="flex flex-col gap-4 border-b border-slate-800/80 pb-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="gym-day-title"
                className="mb-1.5 block text-xs font-medium text-slate-400"
              >
                عنوان يوم {activeDay.dayName}
              </label>
              <input
                id="gym-day-title"
                type="text"
                value={activeDay.title}
                onChange={(e) => onUpdateDayMeta(activeDay.id, { title: e.target.value })}
                placeholder="مثال: صدر وتراي، كارديو، راحة..."
                className="w-full rounded-xl border border-slate-700/80 bg-[#131C26] px-3.5 py-2.5 text-sm font-medium text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-400">
                نوع اليوم
              </span>
              <div className="flex flex-wrap gap-1.5">
                {GYM_CATEGORIES.map((category) => {
                  const active = activeDay.category === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => onUpdateDayMeta(activeDay.id, { category })}
                      className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                        active
                          ? 'bg-sky-500 text-slate-950'
                          : 'border border-slate-700/80 bg-[#131C26] text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#131C26] px-4 py-2.5 lg:min-w-[170px]">
            <span className="text-xs text-slate-400">تمارين منجزة</span>
            <span className="tabular-nums text-base font-bold text-sky-400">
              {completedCount} / {totalCount}
            </span>
          </div>
        </div>

        {/* Exercises List */}
        <div className="mt-4 space-y-2.5">
          {activeDay.exercises.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700/80 bg-[#131C26]/50 px-4 py-7 text-center">
              <p className="text-sm font-medium text-slate-300">
                {activeDay.category === 'راحة'
                  ? 'هذا يوم راحة واستشفاء — يمكنك إضافة تمارين إطالة أو مشي خفيف من النموذج أدناه إذا رغبت.'
                  : 'لا توجد تمارين مضافة لهذا اليوم بعد.'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                أضف أول تمرين باستخدام الحقول بالأسفل وسيُحفظ تلقائياً.
              </p>
            </div>
          ) : (
            activeDay.exercises.map((exercise) => {
              const isEditing = editingExerciseId === exercise.id;

              if (isEditing) {
                return (
                  <div
                    key={exercise.id}
                    className="rounded-xl border border-sky-500/50 bg-[#131C26] p-3.5"
                  >
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="اسم التمرين"
                        aria-label="تعديل اسم التمرين"
                        className="rounded-lg border border-slate-700 bg-[#0F1720] px-3 py-2 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={editSetsReps}
                        onChange={(e) => setEditSetsReps(e.target.value)}
                        placeholder="المجموعات × التكرارات"
                        aria-label="تعديل المجموعات والتكرارات"
                        className="rounded-lg border border-slate-700 bg-[#0F1720] px-3 py-2 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={editWeight}
                        onChange={(e) => setEditWeight(e.target.value)}
                        placeholder="الوزن"
                        aria-label="تعديل الوزن"
                        className="rounded-lg border border-slate-700 bg-[#0F1720] px-3 py-2 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
                      />
                    </div>
                    <div className="mt-3 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingExerciseId(null)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>إلغاء</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => saveEditingExercise(exercise.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-400"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>حفظ التعديل</span>
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={exercise.id}
                  className={`flex flex-col gap-3 rounded-xl border p-3.5 transition sm:flex-row sm:items-center sm:justify-between ${
                    exercise.completed
                      ? 'border-emerald-500/40 bg-emerald-500/8'
                      : 'border-slate-800 bg-[#131C26] hover:border-slate-700'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleExercise(activeDay.id, exercise.id)}
                    aria-pressed={exercise.completed}
                    className="flex flex-1 items-center gap-3.5 text-right"
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition ${
                        exercise.completed
                          ? 'bg-emerald-500 text-slate-950'
                          : 'border border-slate-600 bg-[#0F1720] text-transparent hover:border-sky-400'
                      }`}
                    >
                      <Check className="h-4 w-4 stroke-[2.75]" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-bold sm:text-base ${
                          exercise.completed
                            ? 'text-emerald-200 line-through decoration-emerald-500/60'
                            : 'text-slate-100'
                        }`}
                      >
                        {exercise.name}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span className="rounded-md bg-slate-800/80 px-2 py-0.5 text-slate-300">
                          العدد: {exercise.setsReps}
                        </span>
                        <span className="rounded-md bg-slate-800/80 px-2 py-0.5 text-slate-300">
                          الوزن: {exercise.weight}
                        </span>
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center justify-end gap-1.5 border-t border-slate-800/70 pt-2.5 sm:border-t-0 sm:pt-0">
                    <button
                      type="button"
                      onClick={() => startEditingExercise(exercise)}
                      aria-label={`تعديل تمرين ${exercise.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700/80 bg-[#0F1720] text-slate-300 transition hover:border-sky-500/50 hover:text-sky-300"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteExercise(activeDay.id, exercise.id)}
                      aria-label={`حذف تمرين ${exercise.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700/80 bg-[#0F1720] text-slate-300 transition hover:border-rose-500/50 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Add Exercise Form */}
        <form
          onSubmit={handleAddSubmit}
          className="mt-4 rounded-xl border border-slate-800 bg-[#131C26] p-3.5"
        >
          <p className="mb-2.5 text-xs font-semibold text-slate-300">
            إضافة تمرين جديد ليوم {activeDay.dayName}
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="اسم التمرين (مثال: بنش برس)"
              aria-label="اسم التمرين الجديد"
              className="rounded-xl border border-slate-700/80 bg-[#0F1720] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none sm:col-span-5"
            />
            <input
              type="text"
              value={newSetsReps}
              onChange={(e) => setNewSetsReps(e.target.value)}
              placeholder="العدد (مثال: 4 × 10)"
              aria-label="المجموعات والتكرارات"
              className="rounded-xl border border-slate-700/80 bg-[#0F1720] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none sm:col-span-3"
            />
            <input
              type="text"
              value={newWeight}
              onChange={(e) => setNewWeight(e.target.value)}
              placeholder="الوزن (مثال: 50 كجم)"
              aria-label="الوزن"
              className="rounded-xl border border-slate-700/80 bg-[#0F1720] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none sm:col-span-2"
            />
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-sky-400 active:scale-[0.98] sm:col-span-2"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>إضافة</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
