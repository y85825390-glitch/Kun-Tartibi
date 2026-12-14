import { UserCheck } from 'lucide-react';
import type { SectionStat, TahlilLog } from '../../types/tracker';

interface TahlilSectionProps {
  data: TahlilLog;
  stat: SectionStat;
  onChange: (next: TahlilLog) => void;
}

const MOOD_LEVELS = [
  { score: 1, label: 'Charchagan' },
  { score: 2, label: 'Biroz past' },
  { score: 3, label: 'Barqaror' },
  { score: 4, label: 'Tetik' },
  { score: 5, label: 'Ilhomlangan' },
];

export function TahlilSection({ data, stat, onChange }: TahlilSectionProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">
              7. O'zini tahlil qilish (Muhosaba)
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              Kunlik statistika: {stat.summary} · {stat.percent}% to'ldirildi
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5">
        <div className="space-y-2">
          <span className="text-sm font-semibold text-[var(--text-primary)]">
            Bugungi ruhiy va jismoniy holatingiz
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {MOOD_LEVELS.map((m) => {
              const active = data.mood === m.score;
              return (
                <button
                  key={m.score}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...data, mood: m.score })}
                  className={`p-3 rounded-xl border text-center transition-colors ${
                    active
                      ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)] text-[var(--accent-text)] font-semibold'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                  }`}
                >
                  <div className="text-lg font-mono font-bold tabular-nums">{m.score}/5</div>
                  <div className="text-xs mt-0.5">{m.label}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-[var(--text-primary)]">
              Bugungi eng yaxshi ishim
            </span>
            <textarea
              rows={4}
              maxLength={500}
              value={data.bestDeed}
              onChange={(e) => onChange({ ...data, bestDeed: e.target.value })}
              placeholder="Bugun qaysi amalingiz yoki yutug'ingizdan mamnunsiz?"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-[var(--text-primary)]">
              Nimani yaxshilashim kerak?
            </span>
            <textarea
              rows={4}
              maxLength={500}
              value={data.toImprove}
              onChange={(e) => onChange({ ...data, toImprove: e.target.value })}
              placeholder="Qaysi xato yoki vaqt yo'qotishni ertaga tuzatmoqchisiz?"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="text-sm font-semibold text-[var(--text-primary)]">
            Shukronalik daftari
          </span>
          <textarea
            rows={3}
            maxLength={500}
            value={data.gratitudeNote}
            onChange={(e) => onChange({ ...data, gratitudeNote: e.target.value })}
            placeholder="Bugun Allohga qaysi ne'matlar uchun alohida shukr aytasiz?"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
          />
        </label>
      </div>
    </div>
  );
}
