import { useEffect, useState } from 'react';
import { CalendarHeart, Check, Coffee, Plus, RefreshCw, Users } from 'lucide-react';
import type { DailyPrayerTimes } from '../utils/prayerTimes';
import {
  generateGuestHospitalityPlan,
  generateWeekendRoutine,
  GUEST_TYPE_OPTIONS,
  isWeekendDateKey,
  WEEKEND_FOCUS_OPTIONS,
  type HomeGuestPlan,
  type WeekendDayPlan,
} from '../utils/routinesAndEtiquette';

const LS_WEEKEND_PLANS_KEY = 'mizan_weekend_plans_v1';
const LS_HOME_GUEST_PLANS_KEY = 'mizan_home_guest_plans_v1';

function loadMap<T>(key: string): Record<string, T> {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as Record<string, T>;
  } catch {
    // ignore storage errors
  }
  return {};
}

interface RoutinesPlannerPanelProps {
  selectedDateKey: string;
  prayerTimes: DailyPrayerTimes;
}

export function RoutinesPlannerPanel({
  selectedDateKey,
  prayerTimes,
}: RoutinesPlannerPanelProps) {
  const isWeekend = isWeekendDateKey(selectedDateKey);

  const [weekendPlans, setWeekendPlans] = useState<Record<string, WeekendDayPlan>>(() =>
    loadMap<WeekendDayPlan>(LS_WEEKEND_PLANS_KEY),
  );
  const [guestPlans, setGuestPlans] = useState<Record<string, HomeGuestPlan>>(() =>
    loadMap<HomeGuestPlan>(LS_HOME_GUEST_PLANS_KEY),
  );

  // Weekend builder state
  const existingWeekend = weekendPlans[selectedDateKey];
  const [focusIds, setFocusIds] = useState<string[]>(
    () => existingWeekend?.selectedFocusIds ?? ['oila', 'quron_ilm'],
  );
  const [weekendIntent, setWeekendIntent] = useState(
    () => existingWeekend?.customIntent ?? '',
  );
  const [showWeekendBuilder, setShowWeekendBuilder] = useState(false);

  // Home guest builder state
  const existingGuest = guestPlans[selectedDateKey];
  const [guestType, setGuestType] = useState(() => existingGuest?.guestType ?? 'qarindosh');
  const [arrivalTime, setArrivalTime] = useState(() => existingGuest?.arrivalTime ?? '14:00');
  const [guestNote, setGuestNote] = useState(() => existingGuest?.customNote ?? '');
  const [showGuestForm, setShowGuestForm] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(LS_WEEKEND_PLANS_KEY, JSON.stringify(weekendPlans));
    } catch {
      // ignore
    }
  }, [weekendPlans]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_HOME_GUEST_PLANS_KEY, JSON.stringify(guestPlans));
    } catch {
      // ignore
    }
  }, [guestPlans]);

  // Sync builder inputs when selectedDateKey switches
  useEffect(() => {
    const wk = weekendPlans[selectedDateKey];
    setFocusIds(wk?.selectedFocusIds ?? ['oila', 'quron_ilm']);
    setWeekendIntent(wk?.customIntent ?? '');
    const gp = guestPlans[selectedDateKey];
    setGuestType(gp?.guestType ?? 'qarindosh');
    setArrivalTime(gp?.arrivalTime ?? '14:00');
    setGuestNote(gp?.customNote ?? '');
  }, [selectedDateKey, weekendPlans, guestPlans]);

  const toggleFocus = (id: string) => {
    setFocusIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleBuildWeekendPlan = (e: React.FormEvent) => {
    e.preventDefault();
    const safeFocus = focusIds.length > 0 ? focusIds : ['oila', 'quron_ilm'];
    const plan = generateWeekendRoutine(selectedDateKey, safeFocus, weekendIntent, prayerTimes);
    setWeekendPlans((prev) => ({ ...prev, [selectedDateKey]: plan }));
    setShowWeekendBuilder(false);
  };

  const toggleWeekendStep = (stepId: string) => {
    const current = weekendPlans[selectedDateKey];
    if (!current) return;
    setWeekendPlans((prev) => ({
      ...prev,
      [selectedDateKey]: {
        ...current,
        steps: current.steps.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s)),
      },
    }));
  };

  const handleBuildGuestPlan = (e: React.FormEvent) => {
    e.preventDefault();
    const plan = generateGuestHospitalityPlan(selectedDateKey, guestType, arrivalTime, guestNote);
    setGuestPlans((prev) => ({ ...prev, [selectedDateKey]: plan }));
    setShowGuestForm(false);
  };

  const toggleGuestStep = (stepId: string) => {
    const current = guestPlans[selectedDateKey];
    if (!current) return;
    setGuestPlans((prev) => ({
      ...prev,
      [selectedDateKey]: {
        ...current,
        steps: current.steps.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s)),
      },
    }));
  };

  const handleClearGuestPlan = () => {
    setGuestPlans((prev) => {
      const next = { ...prev };
      delete next[selectedDateKey];
      return next;
    });
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* 1. Dam olish kuni tartibi */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
              <CalendarHeart className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Dam olish kuni tartibi
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {isWeekend
                  ? 'Bugun dam olish kuni — nimalar qilmoqchi ekaningizni belgilang'
                  : 'Shanba va Yakshanba kunlari uchun maxsus tartib tuzish'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowWeekendBuilder((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--bg-highlight)] text-[var(--accent-text)] border border-[var(--border-highlight)] hover:border-[var(--accent)] whitespace-nowrap shrink-0"
          >
            {existingWeekend ? <RefreshCw className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{existingWeekend ? "Tartibni o'zgartirish" : 'Reja tuzish'}</span>
          </button>
        </div>

        {(showWeekendBuilder || (isWeekend && !existingWeekend)) && (
          <form onSubmit={handleBuildWeekendPlan} className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="text-xs font-semibold text-[var(--text-primary)]">
              Dam olish kunida nimalar qilmoqchisiz?
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {WEEKEND_FOCUS_OPTIONS.map((opt) => {
                const selected = focusIds.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleFocus(opt.id)}
                    className={`p-2.5 rounded-xl border text-left text-xs transition-colors ${
                      selected
                        ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)] text-[var(--accent-text)] font-semibold'
                        : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <div>{opt.label}</div>
                    <div className="text-[11px] font-normal text-[var(--text-muted)] mt-0.5">
                      {opt.hint}
                    </div>
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              maxLength={80}
              value={weekendIntent}
              onChange={(e) => setWeekendIntent(e.target.value)}
              placeholder="Yana nima qilmoqchisiz? (masalan: bog'ga chiqish, qo'shimcha dars)"
              aria-label="Dam olish kuni shaxsiy niyati"
              className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />

            <button
              type="submit"
              className="w-full py-2 rounded-xl text-xs font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors"
            >
              Alohida kunlik tartib yaratish
            </button>
          </form>
        )}

        {existingWeekend ? (
          <div className="space-y-2">
            {existingWeekend.steps.map((step) => (
              <button
                key={step.id}
                type="button"
                aria-pressed={step.done}
                onClick={() => toggleWeekendStep(step.id)}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-left transition-colors ${
                  step.done
                    ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-[var(--accent)]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono font-semibold text-[var(--accent)]">
                      {step.time}
                    </span>
                    <span className={`text-xs font-semibold ${step.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
                      {step.title}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                    {step.detail}
                  </div>
                </div>
                <span
                  className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 ${
                    step.done
                      ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-fg)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                  }`}
                >
                  {step.done && <Check className="w-3.5 h-3.5" />}
                </span>
              </button>
            ))}
          </div>
        ) : (
          !isWeekend && !showWeekendBuilder && (
            <p className="text-xs text-[var(--text-muted)] rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-3.5">
              Bugun ish/oʻqish kuni. Dam olish kunlari kelganda ilova avtomatik soʻraydi yoki «Reja tuzish» tugmasi orqali oldindan tartib tuzishingiz mumkin.
            </p>
          )
        )}
      </div>

      {/* 2. Uyga mehmon kelsa */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
              <Coffee className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Uyga mehmon kelsa
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Mehmon kelgan kungi tayyorgarlik va sunnat odoblari tartibi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {existingGuest && (
              <button
                type="button"
                onClick={handleClearGuestPlan}
                className="px-2.5 py-1.5 rounded-xl text-[11px] font-medium border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-red-400"
              >
                Bekor
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowGuestForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0"
            >
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{existingGuest ? 'Tahrirlash' : 'Bugun mehmon keladi'}</span>
            </button>
          </div>
        </div>

        {showGuestForm && (
          <form onSubmit={handleBuildGuestPlan} className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="grid grid-cols-2 gap-2.5">
              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-[var(--text-muted)]">Kim keladi?</span>
                <select
                  value={guestType}
                  onChange={(e) => setGuestType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
                >
                  {GUEST_TYPE_OPTIONS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-[var(--text-muted)]">Kelish vaqti</span>
                <input
                  type="time"
                  value={arrivalTime}
                  onChange={(e) => setArrivalTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-mono text-[var(--text-primary)]"
                />
              </label>
            </div>

            <input
              type="text"
              maxLength={80}
              value={guestNote}
              onChange={(e) => setGuestNote(e.target.value)}
              placeholder="Qo'shimcha vazifa (masalan: osh tayyorlash, sovg'a olish)"
              aria-label="Mehmon uchun qo'shimcha vazifa"
              className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />

            <button
              type="submit"
              className="w-full py-2 rounded-xl text-xs font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors"
            >
              Mehmon kutish tartibini tuzish
            </button>
          </form>
        )}

        {existingGuest ? (
          <div className="space-y-2">
            {existingGuest.steps.map((step) => (
              <button
                key={step.id}
                type="button"
                aria-pressed={step.done}
                onClick={() => toggleGuestStep(step.id)}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-left transition-colors ${
                  step.done
                    ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-[var(--accent)]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono font-semibold text-[var(--accent)]">
                      {step.time}
                    </span>
                    <span className={`text-xs font-semibold ${step.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}`}>
                      {step.title}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                    {step.detail}
                  </div>
                </div>
                <span
                  className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 ${
                    step.done
                      ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-fg)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                  }`}
                >
                  {step.done && <Check className="w-3.5 h-3.5" />}
                </span>
              </button>
            ))}
          </div>
        ) : (
          !showGuestForm && (
            <p className="text-xs text-[var(--text-muted)] rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-3.5">
              Uyingizga mehmon keladigan kunda «Bugun mehmon keladi» tugmasini bosing — tayyorgarlikdan tortib kuzatib qoʻyishgacha boʻlgan tartib tuziladi.
            </p>
          )
        )}
      </div>
    </section>
  );
}
