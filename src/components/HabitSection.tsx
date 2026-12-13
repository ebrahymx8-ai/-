import { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Flame,
  History,
  Pencil,
  ShieldCheck,
  Undo2,
} from 'lucide-react';
import type { HabitTrackerState } from '../types/tracker';
import { formatArabicDate } from '../utils/date';

interface HabitSectionProps {
  habit: HabitTrackerState;
  todayKey: string;
  onUpdateTitle: (title: string) => void;
  onConfirmToday: () => void;
  onUndoToday: () => void;
  onRecordRelapse: (note: string) => void;
  onDeleteRelapseLog: (logId: string) => void;
}

export function HabitSection({
  habit,
  todayKey,
  onUpdateTitle,
  onConfirmToday,
  onUndoToday,
  onRecordRelapse,
  onDeleteRelapseLog,
}: HabitSectionProps) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(habit.habitTitle);

  const [relapseModalOpen, setRelapseModalOpen] = useState(false);
  const [relapseNote, setRelapseNote] = useState('');

  const isConfirmedToday = habit.lastConfirmedDate === todayKey;

  function saveTitle(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = titleDraft.trim();
    if (cleaned) {
      onUpdateTitle(cleaned);
    } else {
      setTitleDraft(habit.habitTitle);
    }
    setEditingTitle(false);
  }

  function handleConfirmRelapse(e: React.FormEvent) {
    e.preventDefault();
    onRecordRelapse(relapseNote);
    setRelapseNote('');
    setRelapseModalOpen(false);
  }

  return (
    <section
      id="habit-section"
      aria-labelledby="habit-heading"
      className="scroll-mt-24 rounded-2xl border border-slate-800/90 bg-[#131C26] p-5 shadow-lg shadow-black/15 sm:p-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-slate-800 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/25">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 id="habit-heading" className="text-lg font-bold text-slate-100 sm:text-xl">
              جدول ترك العادة السلبية
            </h2>
            {!editingTitle ? (
              <div className="mt-1 flex items-center gap-2">
                <p className="text-sm text-slate-300">{habit.habitTitle}</p>
                <button
                  type="button"
                  onClick={() => {
                    setTitleDraft(habit.habitTitle);
                    setEditingTitle(true);
                  }}
                  aria-label="تعديل اسم العادة"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <form onSubmit={saveTitle} className="mt-1.5 flex items-center gap-2">
                <input
                  type="text"
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  className="rounded-lg border border-slate-700 bg-[#0F1720] px-3 py-1 text-sm text-slate-100 focus:border-amber-400 focus:outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="rounded-lg bg-amber-500 px-3 py-1 text-xs font-bold text-slate-950 hover:bg-amber-400"
                >
                  حفظ
                </button>
              </form>
            )}
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1.5 text-xs font-semibold sm:self-auto ${
            isConfirmedToday
              ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30'
              : 'bg-amber-500/10 text-amber-300 ring-1 ring-amber-500/25'
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>{isConfirmedToday ? 'تم تسجيل نجاح اليوم' : 'بانتظار تأكيد اليوم'}</span>
        </span>
      </div>

      {/* Streaks Display */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-2xl border border-amber-500/25 bg-gradient-to-br from-amber-500/10 to-[#0F1720] p-5">
          <div>
            <p className="text-sm font-medium text-amber-200/80">العداد الحالي (Current Streak)</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="tabular-nums text-4xl font-bold text-amber-400 sm:text-5xl">
                {habit.currentStreak}
              </span>
              <span className="text-base font-medium text-slate-300">
                {habit.currentStreak === 1 ? 'يوم متواصل' : 'أيام متواصلة'}
              </span>
            </div>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
            <Flame className="h-7 w-7" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-[#0F1720] p-5">
          <div>
            <p className="text-sm font-medium text-slate-400">أطول مدة سابقة (Best Streak)</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="tabular-nums text-4xl font-bold text-slate-100 sm:text-5xl">
                {habit.bestStreak}
              </span>
              <span className="text-base font-medium text-slate-400">
                {habit.bestStreak === 1 ? 'يوم' : 'أيام'}
              </span>
            </div>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-800/80 text-emerald-400">
            <Award className="h-7 w-7" />
          </div>
        </div>
      </div>

      {/* Primary Action Buttons */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 flex-col gap-2">
          <button
            type="button"
            disabled={isConfirmedToday}
            onClick={onConfirmToday}
            className={`flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl px-6 py-3.5 text-base font-bold transition active:scale-[0.99] ${
              isConfirmedToday
                ? 'cursor-default border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                : 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-950/40 hover:bg-emerald-400'
            }`}
          >
            <CheckCircle2 className="h-5 w-5" />
            <span>{isConfirmedToday ? 'تم تأكيد نجاح اليوم بنجاح ✓' : 'تأكيد نجاح اليوم'}</span>
          </button>

          {isConfirmedToday && (
            <button
              type="button"
              onClick={onUndoToday}
              className="inline-flex items-center justify-center gap-1.5 self-start text-xs text-slate-400 transition hover:text-slate-200"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span>تراجع عن تأكيد اليوم</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setRelapseModalOpen((prev) => !prev)}
          className="flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-rose-500/35 bg-rose-500/10 px-5 py-3.5 text-sm font-bold text-rose-300 transition hover:border-rose-400/60 hover:bg-rose-500/15 active:scale-[0.99] sm:w-auto"
        >
          <AlertTriangle className="h-4 w-4" />
          <span>تسجيل انتكاسة / إعادة ضبط</span>
        </button>
      </div>

      {/* Inline Relapse Confirmation & Quick Lesson */}
      {relapseModalOpen && (
        <form
          onSubmit={handleConfirmRelapse}
          className="mt-4 rounded-2xl border border-rose-500/30 bg-[#0F1720] p-4"
        >
          <p className="text-sm font-semibold text-rose-200">
            لا بأس، التعثر جزء من التعلم. سيتم تصفير العداد الحالي والاحتفاظ بأطول مدة ({habit.bestStreak}{' '}
            أيام).
          </p>
          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              value={relapseNote}
              onChange={(e) => setRelapseNote(e.target.value)}
              placeholder="ما السبب أو الدرس المستفاد؟ (اختياري، مثال: السهر أو التوتر)"
              aria-label="ملاحظة التعلم"
              className="flex-1 rounded-xl border border-slate-700 bg-[#131C26] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-rose-400 focus:outline-none"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="min-h-[42px] rounded-xl bg-rose-500 px-4 py-2 text-sm font-bold text-white transition hover:bg-rose-400"
              >
                تأكيد إعادة الضبط
              </button>
              <button
                type="button"
                onClick={() => {
                  setRelapseModalOpen(false);
                  setRelapseNote('');
                }}
                className="min-h-[42px] rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-700"
              >
                إلغاء
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Concise Learning History */}
      <div className="mt-6 border-t border-slate-800/80 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
            <History className="h-4 w-4 text-slate-400" />
            <span>سجل التعلم والمحاولات السابقة</span>
          </div>
          <span className="tabular-nums text-xs text-slate-400">
            {habit.relapseLogs.length} {habit.relapseLogs.length === 1 ? 'سجل' : 'سجلات'}
          </span>
        </div>

        {habit.relapseLogs.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-slate-800 bg-[#0F1720]/70 px-4 py-4 text-center text-xs text-slate-400">
            لا توجد انتكاسات مسجلة حتى الآن — بداية نظيفة وموفقة!
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {habit.relapseLogs.map((entry) => (
              <li
                key={entry.id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-slate-800 bg-[#0F1720] px-4 py-3 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-200">
                      {formatArabicDate(entry.date)}
                    </span>
                    <span className="tabular-nums rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                      المدة قبل التوقف: {entry.streakBeforeReset}{' '}
                      {entry.streakBeforeReset === 1 ? 'يوم' : 'أيام'}
                    </span>
                  </div>
                  {entry.note && (
                    <p className="mt-1 text-xs text-slate-400">الدرس المستفاد: {entry.note}</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteRelapseLog(entry.id)}
                  className="self-end text-xs text-slate-500 transition hover:text-rose-400 sm:self-center"
                >
                  حذف
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
