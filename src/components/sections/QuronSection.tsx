import { useEffect, useState } from 'react';
import { Clock, Pause, Play, RotateCcw, CheckCircle2 } from 'lucide-react';
import type { QuronLog, SectionStat } from '../../types/tracker';

interface QuronSectionProps {
  data: QuronLog;
  stat: SectionStat;
  targetMinutes: number;
  onChange: (next: QuronLog) => void;
}

const POPULAR_SURAHS = ['Fotiha', 'Baqara', 'Kahf', 'Yasin', 'Rahmon', 'Mulk', "Amma juz'"];

export function QuronSection({ data, stat, targetMinutes, onChange }: QuronSectionProps) {
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSecondsElapsed((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning]);

  const minsDisplay = String(Math.floor(secondsElapsed / 60)).padStart(2, '0');
  const secsDisplay = String(secondsElapsed % 60).padStart(2, '0');

  const logTimerToMinutes = () => {
    const addedMins = Math.max(1, Math.round(secondsElapsed / 60));
    onChange({
      ...data,
      minutes: Math.min(1440, data.minutes + addedMins),
    });
    setIsRunning(false);
    setSecondsElapsed(0);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">Qur'on vaqti</h1>
            <p className="text-sm text-[var(--text-muted)]">
              Kunlik maqsad: {targetMinutes} daq · Bugun: {stat.summary} ({stat.percent}%)
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-[var(--text-muted)]">Tilovat holati</div>
          <div className="text-lg font-bold font-mono tabular-nums text-[var(--accent)]">
            {data.minutes} / {targetMinutes} daq
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Built-in Qur'on Focus Timer */}
        <div className="lg:col-span-5 rounded-2xl border border-[var(--border-highlight)] bg-[var(--bg-highlight)] p-6 flex flex-col justify-between gap-5">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Alohida Qur'on taymeri
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Tinch muhitda tilovat yoki yodlash uchun vaqtni ishga tushiring
            </p>
          </div>

          <div className="py-6 text-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
            <div className="text-5xl font-bold font-mono tabular-nums tracking-tight text-[var(--text-primary)]">
              {minsDisplay}:{secsDisplay}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-2">
              {isRunning ? 'Tilovat davom etmoqda' : 'Taymer tayyor'}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors min-h-[44px]"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isRunning ? "To'xtatish" : 'Boshlash'}</span>
            </button>
            <button
              type="button"
              disabled={secondsElapsed === 0}
              onClick={logTimerToMinutes}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)] disabled:opacity-40 min-h-[44px]"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Saqlash</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setSecondsElapsed(0);
              }}
              aria-label="Taymerni nolga qaytarish"
              className="w-11 h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center hover:border-[var(--accent)]"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Manual & Surah Details */}
        <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Bugungi tilovat tafsilotlari
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Sura nomi</span>
              <input
                type="text"
                value={data.surah}
                maxLength={80}
                onChange={(e) => onChange({ ...data, surah: e.target.value })}
                placeholder="Masalan: Yasin surasi"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Oyatlar oralig'i</span>
              <input
                type="text"
                value={data.ayahRange}
                maxLength={40}
                onChange={(e) => onChange({ ...data, ayahRange: e.target.value })}
                placeholder="Masalan: 1–30"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Ajratilgan vaqt (daqiqa)
              </span>
              <input
                type="number"
                min={0}
                max={1440}
                value={data.minutes}
                onChange={(e) =>
                  onChange({ ...data, minutes: Math.max(0, Math.min(1440, Number(e.target.value) || 0)) })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--text-secondary)]">O'qilgan sahifalar</span>
              <input
                type="number"
                min={0}
                max={604}
                value={data.pages}
                onChange={(e) =>
                  onChange({ ...data, pages: Math.max(0, Math.min(604, Number(e.target.value) || 0)) })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Juz (0–30)</span>
              <input
                type="number"
                min={0}
                max={30}
                value={data.juz}
                onChange={(e) =>
                  onChange({ ...data, juz: Math.max(0, Math.min(30, Number(e.target.value) || 0)) })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>
          </div>

          <div className="space-y-2 pt-2">
            <div className="text-xs font-medium text-[var(--text-muted)]">Tez tanlash:</div>
            <div className="flex flex-wrap gap-2">
              {POPULAR_SURAHS.map((surah) => (
                <button
                  key={surah}
                  type="button"
                  onClick={() => onChange({ ...data, surah })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    data.surah === surah
                      ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)] text-[var(--accent-text)]'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                  }`}
                >
                  {surah}
                </button>
              ))}
              <button
                type="button"
                onClick={() => onChange({ ...data, minutes: data.minutes + 15 })}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--accent)] text-[var(--accent-fg)]"
              >
                +15 daqiqa qo'shish
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
