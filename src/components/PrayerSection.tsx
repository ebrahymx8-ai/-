import { CalendarDays, Check, ChevronLeft, ChevronRight, MoonStar, RotateCcw } from 'lucide-react';
import type { PrayerHistoryMap, PrayerKey } from '../types/tracker';
import {
  formatArabicDate,
  formatShortArabicDate,
  getRecentDateKeys,
  getRelativeDateBadge,
  shiftDateKey,
  toLocalDateKey,
} from '../utils/date';
import {
  PRAYERS,
  countCompletedPrayers,
  getDayPrayerStatus,
  getPrayerCompletionPercent,
} from '../utils/storage';

interface PrayerSectionProps {
  selectedDate: string;
  todayKey: string;
  history: PrayerHistoryMap;
  onSelectDate: (dateKey: string) => void;
  onTogglePrayer: (dateKey: string, prayerKey: PrayerKey) => void;
}

export function PrayerSection({
  selectedDate,
  todayKey,
  history,
  onSelectDate,
  onTogglePrayer,
}: PrayerSectionProps) {
  const status = getDayPrayerStatus(history, selectedDate);
  const completedCount = countCompletedPrayers(status);
  const percent = getPrayerCompletionPercent(status);
  const isToday = selectedDate === todayKey;
  const relativeBadge = getRelativeDateBadge(selectedDate, todayKey);
  const recentKeys = getRecentDateKeys(7, todayKey);

  return (
    <section
      id="prayers-section"
      aria-labelledby="prayers-heading"
      className="scroll-mt-24 rounded-2xl border border-slate-800/90 bg-[#131C26] p-5 shadow-lg shadow-black/15 sm:p-6"
    >
      {/* Header & Date Controls */}
      <div className="flex flex-col gap-4 border-b border-slate-800 pb-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/25">
            <MoonStar className="h-5 w-5" />
          </div>
          <div>
            <h2 id="prayers-heading" className="text-lg font-bold text-slate-100 sm:text-xl">
              جدول الصلوات اليومي
            </h2>
            <p className="mt-0.5 text-sm text-slate-400">
              تابع صلواتك الخمس يومياً وراجع التزامك في الأيام السابقة
            </p>
          </div>
        </div>

        {/* Date Navigation Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectDate(shiftDateKey(selectedDate, -1))}
            aria-label="اليوم السابق"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#0F1720] px-3 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800 active:scale-[0.98]"
          >
            <ChevronRight className="h-4 w-4" />
            <span>السابق</span>
          </button>

          <label className="relative inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-slate-700/80 bg-[#0F1720] px-3.5 py-2 text-sm font-semibold text-slate-100 transition hover:border-emerald-500/40">
            <CalendarDays className="h-4 w-4 text-emerald-400" />
            <span>{formatArabicDate(selectedDate)}</span>
            {relativeBadge && (
              <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-300">
                {relativeBadge}
              </span>
            )}
            <input
              type="date"
              max={todayKey}
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) {
                  onSelectDate(e.target.value > todayKey ? todayKey : e.target.value);
                }
              }}
              aria-label="اختر تاريخاً لمراجعة الصلوات"
              className="sr-only"
            />
          </label>

          <button
            type="button"
            disabled={isToday}
            onClick={() => onSelectDate(shiftDateKey(selectedDate, 1))}
            aria-label="اليوم التالي"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#0F1720] px-3 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>التالي</span>
            <ChevronLeft className="h-4 w-4" />
          </button>

          {!isToday && (
            <button
              type="button"
              onClick={() => onSelectDate(toLocalDateKey())}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 py-2 text-sm font-semibold text-emerald-300 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500/25"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>اليوم</span>
            </button>
          )}
        </div>
      </div>

      {/* Instant Progress Bar */}
      <div className="mt-5 rounded-xl border border-slate-800/80 bg-[#0F1720] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-300">
              نسبة إنجاز {relativeBadge ?? formatShortArabicDate(selectedDate)}:
            </span>
            <span className="tabular-nums text-lg font-bold text-emerald-400">{percent}%</span>
          </div>
          <span className="tabular-nums text-sm text-slate-400">
            تم أداء <strong className="text-slate-100">{completedCount}</strong> من{' '}
            <strong className="text-slate-100">{PRAYERS.length}</strong> صلوات
          </span>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-l from-emerald-400 to-emerald-600 transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
        {percent === 100 && (
          <p className="mt-2.5 text-xs font-medium text-emerald-300">
            تقبل الله طاعتك! أتممت الصلوات الخمس لهذا اليوم بالكامل.
          </p>
        )}
      </div>

      {/* 5 Prayers Grid */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {PRAYERS.map((prayer) => {
          const isDone = status[prayer.key];
          return (
            <button
              key={prayer.key}
              type="button"
              aria-pressed={isDone}
              onClick={() => onTogglePrayer(selectedDate, prayer.key)}
              className={`group flex min-h-[112px] flex-col justify-between rounded-2xl border p-4 text-right transition active:scale-[0.98] ${
                isDone
                  ? 'border-emerald-500/60 bg-emerald-500/12 shadow-sm shadow-emerald-950/30'
                  : 'border-slate-800 bg-[#0F1720] hover:border-slate-700 hover:bg-[#16202C]'
              }`}
            >
              <div className="flex w-full items-start justify-between gap-2">
                <div>
                  <h3
                    className={`text-lg font-bold ${
                      isDone ? 'text-emerald-200' : 'text-slate-100'
                    }`}
                  >
                    {prayer.label}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-400">{prayer.timeHint}</p>
                </div>

                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition ${
                    isDone
                      ? 'bg-emerald-500 text-slate-950'
                      : 'border border-slate-700 bg-slate-900 text-slate-500 group-hover:border-slate-600'
                  }`}
                >
                  <Check className="h-4 w-4 stroke-[2.5]" />
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    isDone
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-slate-800/80 text-slate-300 group-hover:bg-slate-800'
                  }`}
                >
                  {isDone ? 'تمت الصلاة ✓' : 'تحديد كمنجزة'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* 7-Day Quick History Strip */}
      <div className="mt-5 border-t border-slate-800/80 pt-4">
        <div className="mb-2.5 flex items-center justify-between text-xs text-slate-400">
          <span>نظرة سريعة على آخر 7 أيام (اضغط على أي يوم للمراجعة)</span>
          <span>5 صلوات / يوم</span>
        </div>
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {recentKeys.map((key) => {
            const dayCount = countCompletedPrayers(getDayPrayerStatus(history, key));
            const isSelected = key === selectedDate;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelectDate(key)}
                className={`flex flex-col items-center rounded-xl border px-1.5 py-2 text-center transition ${
                  isSelected
                    ? 'border-emerald-500/70 bg-emerald-500/10'
                    : 'border-slate-800 bg-[#0F1720] hover:border-slate-700'
                }`}
              >
                <span className="text-[11px] font-medium text-slate-300">
                  {key === todayKey ? 'اليوم' : formatShortArabicDate(key).split('،')[0]}
                </span>
                <span
                  className={`tabular-nums mt-1 text-xs font-bold ${
                    dayCount === 5
                      ? 'text-emerald-400'
                      : dayCount > 0
                        ? 'text-slate-200'
                        : 'text-slate-500'
                  }`}
                >
                  {dayCount}/5
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
