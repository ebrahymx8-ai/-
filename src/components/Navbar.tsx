import { Compass, Dumbbell, MoonStar, ShieldCheck } from 'lucide-react';
import { formatArabicDate } from '../utils/date';

interface NavbarProps {
  todayKey: string;
  overallPercent: number;
}

const NAV_ITEMS = [
  { id: 'prayers-section', label: 'الصلوات', icon: MoonStar },
  { id: 'gym-section', label: 'النادي', icon: Dumbbell },
  { id: 'habit-section', label: 'ترك العادة', icon: ShieldCheck },
] as const;

export function Navbar({ todayKey, overallPercent }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0B1117]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-100 sm:text-lg">
                رفيق الالتزام
              </h1>
              <p className="text-xs text-slate-400">{formatArabicDate(todayKey)}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full bg-slate-800/70 px-3 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-slate-700/70 sm:hidden">
            <span>إنجاز اليوم</span>
            <span className="tabular-nums text-emerald-400">{overallPercent}%</span>
          </div>
        </div>

        <nav aria-label="التنقل الرئيسي" className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-800 bg-[#131C26] px-3.5 py-2 text-sm font-medium text-slate-300 transition hover:border-slate-700 hover:bg-[#192533] hover:text-white active:scale-[0.99] sm:flex-initial"
              >
                <Icon className="h-4 w-4 text-slate-400" />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
