import { Check, HeartHandshake, Sparkles } from 'lucide-react';
import type { OdamiylikLog, SectionStat } from '../../types/tracker';
import { SUNNAT_ETIQUETTE_CATEGORIES } from '../../utils/routinesAndEtiquette';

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
  const completedSunnats = data.sunnatsCompleted ?? [];

  const toggleVirtue = (key: 'patience' | 'kindness' | 'honesty' | 'helpOthers' | 'gratitude') => {
    onChange({ ...data, [key]: !data[key] });
  };

  const toggleSunnat = (id: string) => {
    const exists = completedSunnats.includes(id);
    const nextList = exists
      ? completedSunnats.filter((item) => item !== id)
      : [...completedSunnats, id];
    onChange({ ...data, sunnatsCompleted: nextList });
  };

  const totalSunnatItems = SUNNAT_ETIQUETTE_CATEGORIES.reduce(
    (sum, cat) => sum + cat.items.length,
    0,
  );

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
            <HeartHandshake className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">5. Odamiylik, odoblar va sunnatlar</h1>
            <p className="text-sm text-[var(--text-muted)]">
              Kunlik statistika: {stat.summary} · {stat.percent}% · Sunnatlar: {completedSunnats.length}/{totalSunnatItems}
            </p>
          </div>
        </div>
      </div>

      {/* 5 Core Virtues */}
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

      {/* Daily Sunnatlar & Etiquette Guide */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Kundalik odoblar va Sunnatlar qo'llanmasi
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Ko'chada yurish, o'tirish, suv ichish va hayotiy sunnatlar — amal qilganlaringizni belgilang
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-semibold text-[var(--accent-text)]">
            {completedSunnats.length}/{totalSunnatItems} bajarildi
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {SUNNAT_ETIQUETTE_CATEGORIES.map((category) => (
            <div
              key={category.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-3"
            >
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">{category.title}</h3>
                <p className="text-[11px] text-[var(--text-muted)]">{category.subtitle}</p>
              </div>

              <div className="space-y-2">
                {category.items.map((item) => {
                  const done = completedSunnats.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={done}
                      onClick={() => toggleSunnat(item.id)}
                      className={`w-full rounded-xl border p-3 text-left flex items-start justify-between gap-3 transition-colors ${
                        done
                          ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)]'
                          : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--accent)]'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="text-xs font-semibold text-[var(--text-primary)]">
                          {item.title}
                        </div>
                        <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                          {item.guidance}
                        </p>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 mt-0.5 ${
                          done
                            ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-fg)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                        }`}
                      >
                        {done && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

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
