import { CheckCircle2, Dumbbell, Flame, MoonStar, Sparkles } from 'lucide-react';
import type { DailySummaryMetrics } from '../types/tracker';

interface DailySummaryProps {
  summary: DailySummaryMetrics;
}

export function DailySummary({ summary }: DailySummaryProps) {
  return (
    <section
      aria-label="ملخص الإنجاز اليومي"
      className="rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#131C26] via-[#131C26] to-[#101922] p-5 shadow-lg shadow-black/20 sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/20">
            <Sparkles className="h-3.5 w-3.5" />
            <span>ملخص الإنجاز اليومي</span>
          </div>
          <h2 className="mt-2 text-xl font-bold text-slate-100 sm:text-2xl">
            {summary.overallPercent === 100
              ? 'يوم مكتمل ومميز، بارك الله في التزامك!'
              : summary.overallPercent >= 60
                ? 'أداء ممتاز اليوم، واصل الثبات'
                : 'كل خطوة صغيرة اليوم تصنع فرقاً كبيراً'}
          </h2>
        </div>

        <div className="flex items-center gap-4 self-start rounded-2xl border border-slate-800 bg-[#0E151D] px-4 py-3 sm:self-auto">
          <div>
            <p className="text-xs text-slate-400">المؤشر العام لليوم</p>
            <p className="tabular-nums text-2xl font-bold text-emerald-400">
              {summary.overallPercent}%
            </p>
          </div>
          <div className="h-10 w-10">
            <svg viewBox="0 0 36 36" className="h-10 w-10 -rotate-90">
              <circle
                cx="18"
                cy="18"
                r="15.5"
                fill="none"
                stroke="#1E293B"
                strokeWidth="3.2"
              />
              <circle
                cx="18"
                cy="18"
                r="15.5"
                fill="none"
                stroke="#10B981"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeDasharray="97.4"
                strokeDashoffset={97.4 - (97.4 * summary.overallPercent) / 100}
                className="transition-all duration-500"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {/* Prayers Card */}
        <a
          href="#prayers-section"
          className="group rounded-xl border border-slate-800/90 bg-[#0F1720] p-4 transition hover:border-emerald-500/40"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">الصلوات اليوم</span>
            <MoonStar className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="tabular-nums text-xl font-bold text-slate-100">
              {summary.prayersCompleted} / {summary.prayersTotal}
            </span>
            <span className="tabular-nums text-sm font-semibold text-emerald-400">
              {summary.prayerPercent}%
            </span>
          </div>
          <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${summary.prayerPercent}%` }}
            />
          </div>
        </a>

        {/* Today's Gym Card */}
        <a
          href="#gym-section"
          className="group rounded-xl border border-slate-800/90 bg-[#0F1720] p-4 transition hover:border-sky-500/40"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              تمرين اليوم ({summary.todayGymDay.dayName})
            </span>
            <Dumbbell className="h-4 w-4 text-sky-400" />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="truncate text-base font-bold text-slate-100">
              {summary.isGymRestDay
                ? 'يوم راحة واستشفاء'
                : `${summary.gymCompleted} / ${summary.gymTotal} تمارين`}
            </span>
            <span className="tabular-nums shrink-0 text-sm font-semibold text-sky-400">
              {summary.isGymRestDay ? 'راحة' : `${summary.gymPercent}%`}
            </span>
          </div>
          <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-sky-400 transition-all duration-300"
              style={{ width: `${summary.gymPercent}%` }}
            />
          </div>
        </a>

        {/* Habit Recovery Card */}
        <a
          href="#habit-section"
          className="group rounded-xl border border-slate-800/90 bg-[#0F1720] p-4 transition hover:border-amber-500/40"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">ترك العادة السلبية</span>
            <Flame className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="tabular-nums text-xl font-bold text-slate-100">
              {summary.currentStreak} يوم متواصل
            </span>
            {summary.habitConfirmedToday ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                تم تأكيد اليوم
              </span>
            ) : (
              <span className="text-xs font-medium text-amber-300">بانتظار التأكيد</span>
            )}
          </div>
          <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                summary.habitConfirmedToday ? 'bg-emerald-500' : 'bg-amber-500/60'
              }`}
              style={{ width: summary.habitConfirmedToday ? '100%' : '25%' }}
            />
          </div>
        </a>
      </div>
    </section>
  );
}
