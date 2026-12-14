import { BookOpen } from 'lucide-react';
import type { KitobLog, SectionStat } from '../../types/tracker';

interface KitobSectionProps {
  data: KitobLog;
  stat: SectionStat;
  targetPages: number;
  onChange: (next: KitobLog) => void;
}

export function KitobSection({ data, stat, targetPages, onChange }: KitobSectionProps) {
  const addPages = (delta: number) => {
    onChange({
      ...data,
      pagesRead: Math.max(0, Math.min(2000, data.pagesRead + delta)),
    });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">6. Kitob o'qish</h1>
            <p className="text-sm text-[var(--text-muted)]">
              Kunlik maqsad: {targetPages} sahifa · Bugun: {stat.summary} ({stat.percent}%)
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {[5, 10, 20].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => addPages(num)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-highlight)] border border-[var(--border-highlight)] text-[var(--accent-text)] hover:opacity-90"
            >
              +{num} sahifa
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="md:col-span-1 block space-y-1.5">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Kitob nomi</span>
            <input
              type="text"
              value={data.bookTitle}
              maxLength={120}
              onChange={(e) => onChange({ ...data, bookTitle: e.target.value })}
              placeholder="Masalan: Saodat asri qissalari"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              O'qilgan sahifalar
            </span>
            <input
              type="number"
              min={0}
              max={2000}
              value={data.pagesRead}
              onChange={(e) =>
                onChange({
                  ...data,
                  pagesRead: Math.max(0, Math.min(2000, Number(e.target.value) || 0)),
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Sarflangan vaqt (daqiqa)
            </span>
            <input
              type="number"
              min={0}
              max={1440}
              value={data.minutesRead}
              onChange={(e) =>
                onChange({
                  ...data,
                  minutesRead: Math.max(0, Math.min(1440, Number(e.target.value) || 0)),
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            Kitobdan olingan asosiy foydalar va iqtiboslar
          </span>
          <textarea
            rows={4}
            maxLength={600}
            value={data.notes}
            onChange={(e) => onChange({ ...data, notes: e.target.value })}
            placeholder="Bugun o'qigan sahifalaringizdan sizga eng kuchli ta'sir qilgan fikrni yozib qo'ying..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
          />
        </label>
      </div>
    </div>
  );
}
