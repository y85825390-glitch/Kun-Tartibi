import { Check, HeartHandshake } from 'lucide-react';
import type { OdamiylikLog, SectionStat } from '../../types/tracker';

interface OdamiylikSectionProps {
  data: OdamiylikLog;
  stat: SectionStat;
  onChange: (next: OdamiylikLog) => void;
}

const VIRTUES: {
  key: 'patience' | 'kindness' | 'honesty' | 'helpOthers' | 'gratitude';
  title: string;
  desc: string;
}[] = [
  {
    key: 'patience',
    title: "Sabr va g'azabni tiyish",
    desc: "Qiyin vaziyatda ham xotirjam va muloyim bo'lish",
  },
  {
    key: 'kindness',
    title: "Shirinso'zlik va mehr",
    desc: "Yaqinlar va atrofdagilar bilan samimiy muomala qilish",
  },
  {
    key: 'honesty',
    title: "Rostgo'ylik va va'daga vafo",
    desc: "Yolg'on, g'iybat va omonatga xiyonatdan saqlanish",
  },
  {
    key: 'helpOthers',
    title: "O'zgalarga yordam qo'lini cho'zish",
    desc: "Kimgadir foyda keltirish yoki ko'nglini ko'tarish",
  },
  {
    key: 'gratitude',
    title: 'Shukr va kechirimlilik',
    desc: "Berilgan ne'matlarga shukr aytish va kechira olish",
  },
];

export function OdamiylikSection({ data, stat, onChange }: OdamiylikSectionProps) {
  const toggleVirtue = (key: 'patience' | 'kindness' | 'honesty' | 'helpOthers' | 'gratitude') => {
    onChange({ ...data, [key]: !data[key] });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
            <HeartHandshake className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">5. Odamiylik va axloq</h1>
            <p className="text-sm text-[var(--text-muted)]">
              Kunlik statistika: {stat.summary} · {stat.percent}%
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {VIRTUES.map((v) => {
          const checked = data[v.key];
          return (
            <button
              key={v.key}
              type="button"
              aria-pressed={checked}
              onClick={() => toggleVirtue(v.key)}
              className={`rounded-2xl border p-5 text-left flex items-center justify-between gap-4 transition-colors ${
                checked
                  ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--accent)]'
              }`}
            >
              <div>
                <div className="text-base font-semibold text-[var(--text-primary)]">{v.title}</div>
                <div className="text-xs text-[var(--text-muted)] mt-1">{v.desc}</div>
              </div>
              <span
                className={`w-7 h-7 rounded-lg flex items-center justify-center border shrink-0 ${
                  checked
                    ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-fg)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                }`}
              >
                {checked && <Check className="w-4 h-4" />}
              </span>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-2">
        <label className="block space-y-2">
          <span className="text-sm font-semibold text-[var(--text-primary)]">
            Bugungi odamiylik xulosasi
          </span>
          <textarea
            rows={3}
            maxLength={500}
            value={data.note}
            onChange={(e) => onChange({ ...data, note: e.target.value })}
            placeholder="Bugun kimga yaxshilik qildingiz yoki qaysi xulqingizdan mamnun bo'ldingiz?"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
          />
        </label>
      </div>
    </div>
  );
}
