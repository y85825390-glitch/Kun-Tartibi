import { useState } from 'react';
import { Check, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import type { AmallarLog, SectionStat } from '../../types/tracker';

interface AmallarSectionProps {
  data: AmallarLog;
  stat: SectionStat;
  onChange: (next: AmallarLog) => void;
}

export function AmallarSection({ data, stat, onChange }: AmallarSectionProps) {
  const [deedInput, setDeedInput] = useState('');

  const updateCounter = (field: 'zikrCount' | 'salovatCount' | 'istigforCount', delta: number) => {
    const nextVal = Math.max(0, Math.min(100000, data[field] + delta));
    onChange({ ...data, [field]: nextVal });
  };

  const addCustomDeed = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = deedInput.trim();
    if (!trimmed) return;
    if (data.customDeeds.length >= 20) return;
    onChange({ ...data, customDeeds: [...data.customDeeds, trimmed.slice(0, 120)] });
    setDeedInput('');
  };

  const removeDeed = (idx: number) => {
    onChange({
      ...data,
      customDeeds: data.customDeeds.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">3. Solih amallar va Zikr</h1>
            <p className="text-sm text-[var(--text-muted)]">
              Kunlik statistika: {stat.summary} · {stat.percent}% bajarildi
            </p>
          </div>
        </div>
      </div>

      {/* Zikr Counters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { key: 'zikrCount' as const, label: 'Tasbeh (Subhanalloh / Alhamdulillah / Allohu Akbar)', target: 33 },
          { key: 'salovatCount' as const, label: "Payg'ambarimizga salovat", target: 10 },
          { key: 'istigforCount' as const, label: "Istig'for (Astag'firulloh)", target: 33 },
        ].map((item) => (
          <div
            key={item.key}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">{item.label}</div>
              <div className="text-xs text-[var(--text-muted)] mt-1">
                Kunlik tavsiya: kamida {item.target} marta
              </div>
            </div>

            <div className="text-3xl font-bold font-mono tabular-nums text-[var(--accent)]">
              {data[item.key]}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateCounter(item.key, 1)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors"
              >
                +1
              </button>
              <button
                type="button"
                onClick={() => updateCounter(item.key, 33)}
                className="px-3.5 py-2.5 rounded-xl text-sm font-medium border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent)]"
              >
                +33
              </button>
              <button
                type="button"
                aria-label={`${item.label} sanog'ini nolga tushirish`}
                onClick={() => onChange({ ...data, [item.key]: 0 })}
                className="w-10 h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex items-center justify-center hover:border-[var(--accent)]"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Checklist + Custom Deeds */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-3">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">Asosiy xayrli amallar</h2>
          <button
            type="button"
            aria-pressed={data.sadaqaDone}
            onClick={() => onChange({ ...data, sadaqaDone: !data.sadaqaDone })}
            className={`w-full flex items-center justify-between p-4 rounded-xl border transition-colors ${
              data.sadaqaDone
                ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)]'
                : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)]'
            }`}
          >
            <div className="text-left">
              <div className="text-sm font-semibold text-[var(--text-primary)]">Sadaqa va ehson</div>
              <div className="text-xs text-[var(--text-muted)]">Moddiy yoki ma'naviy yordam</div>
            </div>
            <span className="w-6 h-6 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center">
              {data.sadaqaDone && <Check className="w-4 h-4 text-[var(--accent)]" />}
            </span>
          </button>

          <button
            type="button"
            aria-pressed={data.parentsCareDone}
            onClick={() => onChange({ ...data, parentsCareDone: !data.parentsCareDone })}
            className={`w-full flex items-center justify-between p-4 rounded-xl border transition-colors ${
              data.parentsCareDone
                ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)]'
                : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)]'
            }`}
          >
            <div className="text-left">
              <div className="text-sm font-semibold text-[var(--text-primary)]">
                Ota-ona duosi va xabar olish
              </div>
              <div className="text-xs text-[var(--text-muted)]">Qo'ng'iroq, ziyorat yoki duo</div>
            </div>
            <span className="w-6 h-6 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center">
              {data.parentsCareDone && <Check className="w-4 h-4 text-[var(--accent)]" />}
            </span>
          </button>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">Boshqa yaxshi amallar</h2>
          <form onSubmit={addCustomDeed} className="flex gap-2">
            <input
              type="text"
              value={deedInput}
              maxLength={120}
              onChange={(e) => setDeedInput(e.target.value)}
              placeholder="Masalan: Bemorni ziyorat qildim..."
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              aria-label="Amal qo'shish"
              className="px-4 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium inline-flex items-center gap-1.5 hover:bg-[var(--accent-hover)]"
            >
              <Plus className="w-4 h-4" />
              <span>Qo'shish</span>
            </button>
          </form>

          {data.customDeeds.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] py-3">
              Bugun bajargan qo'shimcha ezgu amallaringizni yozib boring.
            </p>
          ) : (
            <ul className="space-y-2">
              {data.customDeeds.map((deed, idx) => (
                <li
                  key={`${deed}-${idx}`}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-sm"
                >
                  <span className="text-[var(--text-primary)]">{deed}</span>
                  <button
                    type="button"
                    aria-label={`${deed} ni o'chirish`}
                    onClick={() => removeDeed(idx)}
                    className="p-1.5 text-[var(--text-muted)] hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
