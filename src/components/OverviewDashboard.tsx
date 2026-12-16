import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  Dumbbell,
  HeartHandshake,
  Languages,
  ListTodo,
  Lock,
  Moon,
  Quote,
  RefreshCw,
  Sparkles,
  Sun,
  UserCheck,
} from 'lucide-react';
import {
  SCHEDULE_WEEKDAYS,
  type GradeClassId,
  type ScheduleSlot,
  type WeekdayKey,
} from '../data/defaultSchedule';
import { WISDOM_QUOTES } from '../data/wisdomQuotes';
import type {
  DailyLog,
  DailySummaryStats,
  NavViewId,
  TrackerSectionKey,
  UserGoals,
} from '../types/tracker';
import {
  getNextPrayerInfo,
  UZBEK_CITIES,
  type DailyPrayerTimes,
} from '../utils/prayerTimes';
import {
  calculateDailyStats,
  calculateVisibleOverallPercent,
  formatUzbekDate,
  getLastNDaysKeys,
  GUEST_ALLOWED_SECTIONS,
} from '../utils/trackerLogic';
import { RoutinesPlannerPanel } from './RoutinesPlannerPanel';

interface OverviewDashboardProps {
  displayName: string;
  isGuest: boolean;
  selectedDateKey: string;
  onSelectDateKey: (dateKey: string) => void;
  currentLog: DailyLog;
  allLogs: Record<string, DailyLog>;
  goals: UserGoals;
  stats: DailySummaryStats;
  prayerTimes: DailyPrayerTimes;
  cityId: string;
  scheduleGrade?: GradeClassId;
  schedule: ScheduleSlot[];
  onNavigate: (view: NavViewId) => void;
  onRequestNamedEntry: () => void;
}

const SECTION_META: {
  key: TrackerSectionKey;
  label: string;
  icon: typeof Sun;
}[] = [
  { key: 'namoz', label: 'Namoz', icon: Sun },
  { key: 'quron', label: "Qur'on vaqti", icon: Clock },
  { key: 'uyqu', label: 'Uyqu', icon: Moon },
  { key: 'amallar', label: 'Amallar', icon: Sparkles },
  { key: 'vazifalar', label: 'Vazifalarim', icon: ListTodo },
  { key: 'odamiylik', label: 'Odamiylik', icon: HeartHandshake },
  { key: 'kitob', label: "Kitob o'qish", icon: BookOpen },
  { key: 'tahlil', label: "O'zini tahlil qilish", icon: UserCheck },
  { key: 'sportlar', label: 'Sportlar', icon: Dumbbell },
];

export function OverviewDashboard({
  displayName,
  isGuest,
  selectedDateKey,
  onSelectDateKey,
  allLogs,
  goals,
  stats,
  prayerTimes,
  cityId,
  scheduleGrade = '8-sinf',
  schedule,
  onNavigate,
  onRequestNamedEntry,
}: OverviewDashboardProps) {
  const [quoteIdx, setQuoteIdx] = useState(() => {
    const dayOfYear = Math.floor(Date.now() / 86400000);
    return dayOfYear % WISDOM_QUOTES.length;
  });

  const activeQuote = WISDOM_QUOTES[quoteIdx];
  const dateInfo = formatUzbekDate(selectedDateKey);
  const weekKeys = getLastNDaysKeys(5);
  const nextPrayer = getNextPrayerInfo(prayerTimes);
  const activeCity = UZBEK_CITIES.find((c) => c.id === cityId) ?? UZBEK_CITIES[0];

  const visibleSummary = calculateVisibleOverallPercent(stats, isGuest);
  const visibleSections = isGuest
    ? SECTION_META.filter((m) => GUEST_ALLOWED_SECTIONS.includes(m.key))
    : SECTION_META;

  const [sy, sm, sd] = selectedDateKey.split('-').map(Number);
  const selDateObj = new Date(sy || 2026, (sm || 12) - 1, sd || 14);
  const dayNum = selDateObj.getDay();
  const weekdayMatch = SCHEDULE_WEEKDAYS.find((w) => w.dayIndex === dayNum);
  const activeWeekdayKey: WeekdayKey = weekdayMatch?.key ?? 'dushanba';
  const todaysLessons = schedule
    .map((slot) => ({
      lessonNumber: slot.lessonNumber,
      label: slot.label,
      timeRange: slot.timeRange,
      cell: slot.days[activeWeekdayKey],
    }))
    .filter((item) => item.cell !== null);

  const handleNextQuote = () => {
    setQuoteIdx((prev) => (prev + 1) % WISDOM_QUOTES.length);
  };

  return (
    <div className="space-y-6">
      {/* Top Hero Greeting & Wisdom Quote */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <span>{dateInfo.weekday}</span>
              <span aria-hidden="true">·</span>
              <span>{dateInfo.dayMonth}</span>
              {dateInfo.isToday && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[var(--accent-text)]">bugun</span>
                </>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] text-balance">
              Assalomu alaykum, {displayName}
            </h1>
            <p className="text-sm text-[var(--text-secondary)] max-w-xl">
              {isGuest
                ? "Mehmon rejimida asosiy bo'limlar (Namoz, Uyqu, Amallar, Sportlar va AI) faol."
                : "Bugungi ibodat, dars jadvali, ilm, odamiylik va shaxsiy intizomingiz bir joyda jamlangan."}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[var(--border-subtle)]">
            <div>
              <div className="text-xs text-[var(--text-muted)]">Kunlik natija</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)] mt-0.5">
                {visibleSummary.overallPercent}%
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">Bajarilgan boʻlim</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text-primary)] mt-0.5">
                {visibleSummary.completedSections}/{visibleSummary.totalSections}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">
                {isGuest ? 'Uyqu holati' : "Qur'on vaqti"}
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text-primary)] mt-0.5">
                {isGuest ? stats.sections.uyqu.summary : stats.sections.quron.summary}
              </div>
            </div>
          </div>
        </div>

        {/* Wisdom & Motivation Card */}
        <div className="lg:col-span-5 rounded-2xl border border-[var(--border-highlight)] bg-[var(--bg-highlight)] p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent-text)]">
                <Quote className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Kunlik hikmat · {activeQuote.topic}</span>
              </div>
              <button
                type="button"
                onClick={handleNextQuote}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--accent)] transition-colors whitespace-nowrap shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Keyingi hikmat</span>
              </button>
            </div>
            <blockquote className="text-base sm:text-lg font-medium leading-relaxed text-[var(--text-primary)]">
              “{activeQuote.text}”
            </blockquote>
          </div>

          <div className="flex items-center justify-between gap-4 pt-3 border-t border-[var(--border-highlight)]">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              — {activeQuote.author}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('maslahatchi')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-text)] hover:underline whitespace-nowrap shrink-0"
            >
              <span>AI Maslahatchi</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {isGuest && (
        <section className="rounded-2xl border border-[var(--border-highlight)] bg-[var(--bg-highlight)] p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--bg-surface)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Mehmon rejimida cheklangan ko'rinish
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Dars jadvali, Vazifalarim, Odamiylik, Kitob o'qish, O'zini tahlil qilish va Qur'on vaqti bo'limlari faqat ismingiz bilan kirganda ochiladi.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRequestNamedEntry}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Ism bilan kirish</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* Prayer Times Strip */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Bugungi namoz vaqtlari · {activeCity.name}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Keyingi namoz: <span className="font-semibold text-[var(--accent-text)]">{nextPrayer.label} ({nextPrayer.time})</span> · {nextPrayer.remainingText}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('namoz')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap shrink-0"
          >
            <span>Namoz bo'limi</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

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
                className={`rounded-xl px-3.5 py-2.5 border ${
                  isNext
                    ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)]'
                }`}
              >
                <div className="text-xs text-[var(--text-muted)]">{item.label}</div>
                <div
                  className={`text-base font-bold font-mono tabular-nums mt-0.5 ${
                    isNext ? 'text-[var(--accent-text)]' : 'text-[var(--text-primary)]'
                  }`}
                >
                  {prayerTimes[item.key]}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Today's Class Schedule Quick Preview (Named Mode Only) */}
      {!isGuest && (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CalendarDays className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
              <div>
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Bugungi dars jadvali ({scheduleGrade} · {weekdayMatch?.title ?? 'Dushanba'})
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {todaysLessons.length} ta dars rejalashtirilgan
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('english')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-text)] bg-[var(--bg-highlight)] border border-[var(--border-highlight)] px-3 py-1.5 rounded-xl hover:opacity-90 whitespace-nowrap shrink-0"
              >
                <Languages className="w-3.5 h-3.5" aria-hidden="true" />
                <span>English vocabulary</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('jadval')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap shrink-0"
              >
                <span>To'liq haftalik jadval</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {todaysLessons.map((item) => (
              <button
                key={item.lessonNumber}
                type="button"
                onClick={() => onNavigate('jadval')}
                className="text-left rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 hover:border-[var(--accent)] transition-colors"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)] font-mono tabular-nums">
                  <span>{item.label}</span>
                  <span>{item.timeRange}</span>
                </div>
                <div className="text-sm font-semibold text-[var(--text-primary)] truncate mt-1">
                  {item.cell?.subject}
                </div>
                <div className="text-xs text-[var(--text-muted)] truncate">
                  {item.cell?.teacher}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {!isGuest && (
        <RoutinesPlannerPanel
          selectedDateKey={selectedDateKey}
          prayerTimes={prayerTimes}
        />
      )}

      {/* 5-Day Clean Schedule Strip */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Haftalik kunlar ko'rinishi
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Istalgan kunni tanlab, o'sha kungi ma'lumotlarni ko'rishingiz yoki tahrirlashingiz mumkin
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('statistika')}
            className="text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap shrink-0"
          >
            Batafsil statistika
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {weekKeys.map((dateKey) => {
            const info = formatUzbekDate(dateKey);
            const dayLog = allLogs[dateKey];
            const dayStats = dayLog ? calculateDailyStats(dayLog, goals) : null;
            const isSelected = dateKey === selectedDateKey;
            const pct = dayStats ? calculateVisibleOverallPercent(dayStats, isGuest).overallPercent : 0;

            return (
              <button
                key={dateKey}
                type="button"
                onClick={() => onSelectDateKey(dateKey)}
                className={`text-left rounded-xl p-3.5 border transition-colors min-h-[88px] flex flex-col justify-between ${
                  info.isToday || isSelected
                    ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-[var(--accent)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div
                      className={`text-sm font-semibold ${
                        info.isToday ? 'text-[var(--accent-text)]' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {info.weekday}
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {info.dayMonth}
                      {info.isToday ? ' · bugun' : ''}
                    </div>
                  </div>
                  <span className="text-xs font-mono font-semibold tabular-nums text-[var(--accent)]">
                    {pct}%
                  </span>
                </div>

                <div className="mt-3 space-y-1.5">
                  <div className="h-1.5 w-full rounded-full bg-[var(--border-subtle)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--accent)] transition-all duration-200"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] font-mono tabular-nums truncate">
                    {dayStats
                      ? isGuest
                        ? `${dayStats.sections.namoz.summary} · ${dayStats.sections.sportlar.summary}`
                        : `${dayStats.sections.namoz.summary} · ${dayStats.sections.quron.summary}`
                      : "Ma'lumot yo'q"}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Sections Daily Stats Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            Bo'limlar bo'yicha kunlik statistika
          </h2>
          <span className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
            {selectedDateKey}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleSections.map((item) => {
            const Icon = item.icon;
            const sec = stats.sections[item.key];

            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                className="group text-left rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 hover:border-[var(--accent)] transition-colors flex flex-col justify-between gap-4 min-h-[144px]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-[var(--text-primary)] truncate">
                        {sec.title}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)] truncate">
                        {sec.summary} · {sec.detail}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {sec.completed && (
                      <CheckCircle2
                        className="w-4 h-4 text-[var(--accent)]"
                        aria-label="Bajarildi"
                      />
                    )}
                    <span className="text-sm font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                      {sec.percent}%
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="h-2 w-full rounded-full bg-[var(--bg-surface-muted)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--accent)] transition-all duration-200"
                      style={{ width: `${sec.percent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>Bo'limni ochish</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
