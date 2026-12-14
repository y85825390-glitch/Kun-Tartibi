import { Moon } from 'lucide-react';
import type { SectionStat, UyquLog } from '../../types/tracker';
import { calculateSleepMinutes, formatMinutesAsHours } from '../../utils/trackerLogic';

interface UyquSectionProps {
  data: UyquLog;
  stat: SectionStat;
  targetHours: number;
  onChange: (next: UyquLog) => void;
}

const QUALITY_LABELS = ['Juda yomon', 'Past', "O'rtacha", 'Yaxshi', "A'lo"];

export function UyquSection({ data, stat, targetHours, onChange }: UyquSectionProps) {
  const handleTimeChange = (field: 'bedTime' | 'wakeTime', value: string) => {
    const nextBed = field === 'bedTime' ? value : data.bedTime;
    const nextWake = field === 'wakeTime' ? value : data.wakeTime;
    const computed = calculateSleepMinutes(nextBed, nextWake);
    onChange({
      ...data,
      [field]: value,
      durationMinutes: computed,
    });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
            <Moon className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">2. Uyqu tartibi</h1>
            <p className="text-sm text-[var(--text-muted)]">
              Maqsad: {targetHours} soat · Bugungi natija: {stat.summary} ({stat.percent}%)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            onChange({
              ...data,
              durationMinutes: calculateSleepMinutes(data.bedTime, data.wakeTime),
            })
          }
          className="px-4 py-2.5 rounded-xl text-sm font-medium bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0"
        >
          Uyqu vaqtini hisoblash
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">Uxlash va uyg'onish vaqti</h2>
          <div className="grid grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Uxlagan vaqt</span>
              <input
                type="time"
                value={data.bedTime}
                onChange={(e) => handleTimeChange('bedTime', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Uyg'ongan vaqt</span>
              <input
                type="time"
                value={data.wakeTime}
                onChange={(e) => handleTimeChange('wakeTime', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>
          </div>

          <div className="rounded-xl bg-[var(--bg-highlight)] border border-[var(--border-highlight)] p-4 flex items-center justify-between">
            <span className="text-sm font-medium text-[var(--text-secondary)]">Tungi uyqu davomiyligi</span>
            <span className="text-lg font-bold font-mono tabular-nums text-[var(--accent-text)]">
              {data.durationMinutes > 0 ? formatMinutesAsHours(data.durationMinutes) : 'Hisoblanmagan'}
            </span>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Kunduzgi qaylula (daqiqa)
            </span>
            <input
              type="number"
              min={0}
              max={300}
              value={data.napMinutes}
              onChange={(e) =>
                onChange({ ...data, napMinutes: Math.max(0, Math.min(300, Number(e.target.value) || 0)) })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </label>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">Uyqu sifati</h2>
          <p className="text-xs text-[var(--text-muted)]">
            Uyg'onganingizda o'zingizni qanchalik tetik his qildingiz?
          </p>
          <div className="space-y-2.5">
            {QUALITY_LABELS.map((label, idx) => {
              const score = idx + 1;
              const active = data.quality === score;
              return (
                <button
                  key={score}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...data, quality: score })}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm transition-colors ${
                    active
                      ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)] font-semibold text-[var(--accent-text)]'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                  }`}
                >
                  <span>{label}</span>
                  <span className="font-mono tabular-nums">{score}/5</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
