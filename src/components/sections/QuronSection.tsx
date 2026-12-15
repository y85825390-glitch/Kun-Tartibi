import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  Clock,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { QuronLog, SectionStat } from '../../types/tracker';
import {
  buildQuranMemorizationPlan,
  HIFZ_PACE_OPTIONS,
  HIFZ_TIME_OPTIONS,
  QURAN_HIFZ_TIPS,
  type HifzPace,
  type HifzTimeSlot,
} from '../../utils/quranPlan';

interface QuronSectionProps {
  data: QuronLog;
  stat: SectionStat;
  targetMinutes: number;
  onChange: (next: QuronLog) => void;
  onAskAiHifz?: (prompt: string) => void;
}

const POPULAR_SURAHS = ['Fotiha', 'Baqara', 'Kahf', 'Yasin', 'Rahmon', 'Mulk', "Amma juz'"];
const LS_HIFZ_PREFS_KEY = 'mizan_hifz_prefs_v1';

interface HifzPrefs {
  pace: HifzPace;
  slot: HifzTimeSlot;
  completedIds: string[];
}

function loadHifzPrefs(): HifzPrefs {
  try {
    const raw = localStorage.getItem(LS_HIFZ_PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<HifzPrefs>;
      return {
        pace:
          parsed.pace === '3_oyat' ||
          parsed.pace === '5_oyat' ||
          parsed.pace === 'yarim_sahifa' ||
          parsed.pace === '1_sahifa'
            ? parsed.pace
            : '5_oyat',
        slot:
          parsed.slot === 'bomdod' || parsed.slot === 'peshin_asr' || parsed.slot === 'xufton'
            ? parsed.slot
            : 'bomdod',
        completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
      };
    }
  } catch {
    // ignore storage errors
  }
  return { pace: '5_oyat', slot: 'bomdod', completedIds: [] };
}

export function QuronSection({
  data,
  stat,
  targetMinutes,
  onChange,
  onAskAiHifz,
}: QuronSectionProps) {
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [hifzPrefs, setHifzPrefs] = useState<HifzPrefs>(() => loadHifzPrefs());

  useEffect(() => {
    try {
      localStorage.setItem(LS_HIFZ_PREFS_KEY, JSON.stringify(hifzPrefs));
    } catch {
      // ignore quota
    }
  }, [hifzPrefs]);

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

  const plan = useMemo(
    () => buildQuranMemorizationPlan(hifzPrefs.pace, hifzPrefs.slot, data.surah),
    [hifzPrefs.pace, hifzPrefs.slot, data.surah],
  );

  const toggleStep = (stepId: string) => {
    setHifzPrefs((prev) => {
      const exists = prev.completedIds.includes(stepId);
      return {
        ...prev,
        completedIds: exists
          ? prev.completedIds.filter((id) => id !== stepId)
          : [...prev.completedIds, stepId],
      };
    });
  };

  const handleAskAiPlan = () => {
    if (!onAskAiHifz) return;
    const prompt = `Menga "${plan.surahName}" bo'yicha "${plan.paceLabel}" sur'atida kunlik Qur'on yodlash (Sabaq, Sabqi, Manzil) tartibi va yodlashni osonlashtiradigan amaliy maslahatlar tuzib bering.`;
    onAskAiHifz(prompt);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">
              Qur'on vaqti va yodlash tartibi
            </h1>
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

      {/* Daily Qur'on Memorization Planner (Hifz Tartibi) */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                Kunlik Qur'on yodlash tartibi (Hifz rejasi)
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Jami kunlik vaqt: <span className="font-semibold text-[var(--accent)]">{plan.totalDailyMinutes} daqiqa</span> · 30-juz (Amma) taxminan {plan.estimatedDaysForJuzAmma} kunda yodlanadi
              </p>
            </div>
          </div>

          {onAskAiHifz && (
            <button
              type="button"
              onClick={handleAskAiPlan}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0"
            >
              <Bot className="w-4 h-4" aria-hidden="true" />
              <span>AI dan shaxsiy yodlash rejasi so'rash</span>
            </button>
          )}
        </div>

        {/* Pace & Preferred Time Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[var(--text-secondary)]">
              Kunlik yodlash me'yori
            </div>
            <div className="grid grid-cols-2 gap-2">
              {HIFZ_PACE_OPTIONS.map((opt) => {
                const active = hifzPrefs.pace === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setHifzPrefs((prev) => ({ ...prev, pace: opt.id }))}
                    className={`text-left px-3.5 py-2.5 rounded-xl border transition-colors ${
                      active
                        ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)] text-[var(--accent-text)]'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <div className="text-xs font-semibold">{opt.label}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">{opt.detail}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-[var(--text-secondary)]">
              Asosiy yodlash vaqti
            </div>
            <div className="space-y-2">
              {HIFZ_TIME_OPTIONS.map((opt) => {
                const active = hifzPrefs.slot === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setHifzPrefs((prev) => ({ ...prev, slot: opt.id }))}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)] text-[var(--accent-text)] font-semibold'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3-Step Daily Hifz Schedule */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plan.steps.map((step) => {
            const done = hifzPrefs.completedIds.includes(step.id);
            return (
              <button
                key={step.id}
                type="button"
                aria-pressed={done}
                onClick={() => toggleStep(step.id)}
                className={`text-left rounded-xl p-4 border transition-colors flex flex-col justify-between gap-3 ${
                  done
                    ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-[var(--accent)]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--accent-text)]">
                      {step.phase}
                    </span>
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 ${
                        done
                          ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-fg)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                      }`}
                    >
                      {done && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-[var(--text-primary)]">
                    {step.title}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {step.instructions}
                  </p>
                </div>

                <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                  <span>{step.timeWindow}</span>
                  <span className="font-semibold text-[var(--accent)]">
                    {step.durationMinutes} daq
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Hifz Advice Cards */}
        <div className="pt-2 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <Lightbulb className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            <span>Qur'onni tez va mustahkam yodlash bo'yicha maslahatlar</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {QURAN_HIFZ_TIPS.map((tip) => (
              <div
                key={tip.title}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-1.5"
              >
                <div className="text-xs font-semibold text-[var(--text-primary)]">{tip.title}</div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">{tip.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
