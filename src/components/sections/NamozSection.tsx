import { useState } from 'react';
import { Bell, Check, Clock, MapPin, Minus, Plus, SlidersHorizontal, Sun } from 'lucide-react';
import type { NamozLog, SectionStat } from '../../types/tracker';
import {
  getNextPrayerInfo,
  UZBEK_CITIES,
  type AsrSchool,
  type DailyPrayerTimes,
} from '../../utils/prayerTimes';

interface NamozSectionProps {
  data: NamozLog;
  stat: SectionStat;
  prayerTimes: DailyPrayerTimes;
  cityId: string;
  asrSchool: AsrSchool;
  customOverrides: Partial<DailyPrayerTimes>;
  notificationsEnabled: boolean;
  onEnableNotifications: () => Promise<void>;
  onTestPrayerNotification: () => void;
  onChangeCity: (cityId: string) => void;
  onChangeSchool: (school: AsrSchool) => void;
  onChangeOverrides: (next: Partial<DailyPrayerTimes>) => void;
  onChange: (next: NamozLog) => void;
}

const FARD_PRAYERS: {
  key: 'bomdod' | 'peshin' | 'asr' | 'shom' | 'xufton';
  name: string;
  timeHint: string;
  rakat: string;
}[] = [
  { key: 'bomdod', name: 'Bomdod', timeHint: 'Tonggi namoz', rakat: '2 sunnat · 2 farz' },
  { key: 'peshin', name: 'Peshin', timeHint: 'Tushki namoz', rakat: '4 sunnat · 4 farz · 2 sunnat' },
  { key: 'asr', name: 'Asr', timeHint: 'Asr namozi', rakat: '4 farz' },
  { key: 'shom', name: 'Shom', timeHint: 'Quyosh botgach', rakat: '3 farz · 2 sunnat' },
  { key: 'xufton', name: 'Xufton', timeHint: 'Kechki namoz', rakat: '4 farz · 2 sunnat · 3 vitr' },
];

export function NamozSection({
  data,
  stat,
  prayerTimes,
  cityId,
  asrSchool,
  customOverrides,
  notificationsEnabled,
  onEnableNotifications,
  onTestPrayerNotification,
  onChangeCity,
  onChangeSchool,
  onChangeOverrides,
  onChange,
}: NamozSectionProps) {
  const [showCustomTimes, setShowCustomTimes] = useState(false);

  const toggleField = (
    field: 'bomdod' | 'peshin' | 'asr' | 'shom' | 'xufton' | 'tahajjud' | 'vitr',
  ) => {
    onChange({ ...data, [field]: !data[field] });
  };

  const adjustSunnat = (delta: number) => {
    const next = Math.min(12, Math.max(0, data.sunnatCompleted + delta));
    onChange({ ...data, sunnatCompleted: next });
  };

  const markAllFard = () => {
    onChange({
      ...data,
      bomdod: true,
      peshin: true,
      asr: true,
      shom: true,
      xufton: true,
    });
  };

  const nextPrayer = getNextPrayerInfo(prayerTimes);
  const activeCity = UZBEK_CITIES.find((c) => c.id === cityId) ?? UZBEK_CITIES[0];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
            <Sun className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">1. Namoz kundaligi va vaqtlari</h1>
            <p className="text-sm text-[var(--text-muted)]">
              Kunlik statistika: {stat.summary} · {stat.percent}% bajarildi
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={markAllFard}
          className="px-4 py-2.5 rounded-xl text-sm font-medium bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0"
        >
          Barcha 5 farzni belgilash
        </button>
      </div>

      {/* Prayer Times Control & Countdown Strip */}
      <div className="rounded-2xl border border-[var(--border-highlight)] bg-[var(--bg-highlight)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-[var(--accent-text)] shrink-0" aria-hidden="true" />
            <div>
              <div className="text-xs font-medium text-[var(--text-secondary)]">
                Keyingi namoz · {activeCity.name}
              </div>
              <div className="text-lg font-bold text-[var(--text-primary)]">
                {nextPrayer.label}{' '}
                <span className="font-mono tabular-nums text-[var(--accent-text)]">
                  {nextPrayer.time}
                </span>{' '}
                <span className="text-xs font-normal text-[var(--text-secondary)]">
                  ({nextPrayer.remainingText})
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs">
              <MapPin className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span className="sr-only">Shaharni tanlang</span>
              <select
                aria-label="Shahar"
                value={cityId}
                onChange={(e) => onChangeCity(e.target.value)}
                className="bg-[var(--bg-surface)] text-[var(--text-primary)] font-medium focus:outline-none"
              >
                {UZBEK_CITIES.map((city) => (
                  <option key={city.id} value={city.id} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                    {city.name}
                  </option>
                ))}
              </select>
            </label>

            <div className="inline-flex items-center p-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs">
              <button
                type="button"
                onClick={() => onChangeSchool('hanafi')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                  asrSchool === 'hanafi'
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Hanafiy
              </button>
              <button
                type="button"
                onClick={() => onChangeSchool('shafii')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                  asrSchool === 'shafii'
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Shofi'iy
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowCustomTimes((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Vaqtlarni moslash</span>
            </button>
          </div>
        </div>

        {/* 6 Prayer Times Strip */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {(
            [
              { key: 'bomdod', label: 'Bomdod' },
              { key: 'quyosh', label: 'Quyosh' },
              { key: 'peshin', label: 'Peshin' },
              { key: 'asr', label: 'Asr' },
              { key: 'shom', label: 'Shom' },
              { key: 'xufton', label: 'Xufton' },
            ] as const
          ).map((item) => {
            const isNext = nextPrayer.key === item.key;
            return (
              <div
                key={item.key}
                className={`rounded-xl px-3 py-2.5 border ${
                  isNext
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                }`}
              >
                <div
                  className={`text-[11px] ${
                    isNext ? 'opacity-90' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {item.label}
                </div>
                <div className="text-base font-bold font-mono tabular-nums mt-0.5">
                  {prayerTimes[item.key]}
                </div>
              </div>
            );
          })}
        </div>

        {showCustomTimes && (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                Mahalliy masjid vaqtlariga moslash (ixtiyoriy)
              </span>
              <button
                type="button"
                onClick={() => onChangeOverrides({})}
                className="text-xs text-[var(--accent)] hover:underline"
              >
                Avtomatik hisobga qaytarish
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
              {(
                [
                  { key: 'bomdod', label: 'Bomdod' },
                  { key: 'quyosh', label: 'Quyosh' },
                  { key: 'peshin', label: 'Peshin' },
                  { key: 'asr', label: 'Asr' },
                  { key: 'shom', label: 'Shom' },
                  { key: 'xufton', label: 'Xufton' },
                ] as const
              ).map((item) => (
                <label key={item.key} className="block space-y-1">
                  <span className="text-[11px] text-[var(--text-muted)]">{item.label}</span>
                  <input
                    type="time"
                    value={customOverrides[item.key] || prayerTimes[item.key]}
                    onChange={(e) =>
                      onChangeOverrides({
                        ...customOverrides,
                        [item.key]: e.target.value,
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-mono tabular-nums text-[var(--text-primary)]"
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Automatic Prayer Notification Bar */}
        <div className="pt-3 border-t border-[var(--border-highlight)] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <Bell className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
            <span>
              {notificationsEnabled
                ? "Avtomatik namoz vaqti bildirishnomalari yoqilgan — vaqt kirishi bilan xabar beriladi."
                : "Namoz vaqti kirganda avtomatik bildirishnoma olish uchun ruxsat bering (ilova ichida doim faol)."}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {!notificationsEnabled && (
              <button
                type="button"
                onClick={onEnableNotifications}
                className="px-3 py-1.5 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] font-semibold hover:bg-[var(--accent-hover)] transition-colors"
              >
                Bildirishnomani yoqish
              </button>
            )}
            <button
              type="button"
              onClick={onTestPrayerNotification}
              className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-medium hover:border-[var(--accent)] transition-colors"
            >
              Sinov xabari
            </button>
          </div>
        </div>
      </div>

      {/* 5 Daily Prayers Checkboxes with Exact Times */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">5 vaqt farz namozlari</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {FARD_PRAYERS.map((prayer) => {
            const done = data[prayer.key];
            const timeVal = prayerTimes[prayer.key];
            return (
              <button
                key={prayer.key}
                type="button"
                aria-pressed={done}
                onClick={() => toggleField(prayer.key)}
                className={`rounded-xl p-4 border text-left transition-colors min-h-[124px] flex flex-col justify-between ${
                  done
                    ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-[var(--accent)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-base font-semibold text-[var(--text-primary)]">
                      {prayer.name}
                    </div>
                    <div className="text-sm font-mono font-semibold tabular-nums text-[var(--accent)] mt-0.5">
                      {timeVal}
                    </div>
                  </div>
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center border shrink-0 ${
                      done
                        ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-fg)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                    }`}
                  >
                    {done && <Check className="w-4 h-4" aria-hidden="true" />}
                  </span>
                </div>
                <div className="space-y-0.5 pt-2">
                  <div className="text-xs text-[var(--text-secondary)]">{prayer.timeHint}</div>
                  <div className="text-[11px] font-mono text-[var(--text-muted)]">{prayer.rakat}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Extra Prayers & Sunnat Rakat Counter */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">Qo'shimcha ibodatlar</h2>
          <div className="space-y-3">
            <button
              type="button"
              aria-pressed={data.vitr}
              onClick={() => toggleField('vitr')}
              className={`w-full flex items-center justify-between p-4 rounded-xl border transition-colors ${
                data.vitr
                  ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)]'
                  : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)]'
              }`}
            >
              <div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">Vitr vojib</div>
                <div className="text-xs text-[var(--text-muted)]">Xufton namozidan keyin 3 rakat</div>
              </div>
              <span className="text-xs font-semibold text-[var(--accent-text)]">
                {data.vitr ? "O'qildi" : 'Belgilanmagan'}
              </span>
            </button>

            <button
              type="button"
              aria-pressed={data.tahajjud}
              onClick={() => toggleField('tahajjud')}
              className={`w-full flex items-center justify-between p-4 rounded-xl border transition-colors ${
                data.tahajjud
                  ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)]'
                  : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)]'
              }`}
            >
              <div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">Tahajjud / Nafl</div>
                <div className="text-xs text-[var(--text-muted)]">Tungi yoki Zuho nafl namozi</div>
              </div>
              <span className="text-xs font-semibold text-[var(--accent-text)]">
                {data.tahajjud ? "O'qildi" : 'Belgilanmagan'}
              </span>
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Sunnat rakatlari</h2>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Kun davomidagi 12 rakat sunnati muakkada hisobi
            </p>
          </div>
          <div className="flex items-center justify-between gap-4 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl p-4">
            <button
              type="button"
              onClick={() => adjustSunnat(-2)}
              aria-label="Sunnat rakatni kamaytirish"
              className="w-11 h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center hover:border-[var(--accent)]"
            >
              <Minus className="w-4 h-4" />
            </button>
            <div className="text-center">
              <div className="text-3xl font-bold font-mono tabular-nums text-[var(--text-primary)]">
                {data.sunnatCompleted} / 12
              </div>
              <div className="text-xs text-[var(--text-muted)]">rakat sunnat</div>
            </div>
            <button
              type="button"
              onClick={() => adjustSunnat(2)}
              aria-label="Sunnat rakatni oshirish"
              className="w-11 h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center hover:border-[var(--accent)]"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
