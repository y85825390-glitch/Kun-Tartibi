import { BarChart3 } from 'lucide-react';
import type { DailyLog, DailySummaryStats, NavViewId, UserGoals } from '../types/tracker';
import {
  calculateDailyStats,
  calculateVisibleOverallPercent,
  formatUzbekDate,
  getLastNDaysKeys,
  GUEST_ALLOWED_SECTIONS,
} from '../utils/trackerLogic';

interface StatisticsViewProps {
  selectedDateKey: string;
  isGuest?: boolean;
  currentStats: DailySummaryStats;
  allLogs: Record<string, DailyLog>;
  goals: UserGoals;
  onNavigate: (view: NavViewId) => void;
}

export function StatisticsView({
  selectedDateKey,
  isGuest = false,
  currentStats,
  allLogs,
  goals,
  onNavigate,
}: StatisticsViewProps) {
  const last7Keys = getLastNDaysKeys(7);
  const weeklyData = last7Keys.map((key) => {
    const info = formatUzbekDate(key);
    const log = allLogs[key];
    const st = log ? calculateDailyStats(log, goals) : null;
    return {
      key,
      label: info.shortWeekday,
      dayMonth: info.dayMonth,
      isToday: info.isToday,
      percent: st ? calculateVisibleOverallPercent(st, isGuest).overallPercent : 0,
      namozCount: log
        ? [
            log.namoz.bomdod,
            log.namoz.peshin,
            log.namoz.asr,
            log.namoz.shom,
            log.namoz.xufton,
          ].filter(Boolean).length
        : 0,
      quron: log?.quron.minutes ?? 0,
      kitob: log?.kitob.pagesRead ?? 0,
      sport: log?.sportlar.minutes ?? 0,
    };
  });

  const visibleSummary = calculateVisibleOverallPercent(currentStats, isGuest);
  const avgWeeklyPercent = Math.round(
    weeklyData.reduce((acc, d) => acc + d.percent, 0) / weeklyData.length,
  );
  const totalNamozFards = weeklyData.reduce((acc, d) => acc + d.namozCount, 0);
  const totalQuronMins = weeklyData.reduce((acc, d) => acc + d.quron, 0);
  const totalKitobPages = weeklyData.reduce((acc, d) => acc + d.kitob, 0);
  const totalSportMins = weeklyData.reduce((acc, d) => acc + d.sport, 0);

  const tableSections = isGuest
    ? GUEST_ALLOWED_SECTIONS.map((k) => currentStats.sections[k])
    : Object.values(currentStats.sections);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
            <BarChart3 className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">
              Kunlik va haftalik statistika
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              Tanlangan sana: {selectedDateKey} · Umumiy intizom: {visibleSummary.overallPercent}%
            </p>
          </div>
        </div>
      </div>

      {/* Weekly KPI Cards */}
      <div className={`grid grid-cols-2 ${isGuest ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} gap-4`}>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="text-xs text-[var(--text-muted)]">7 kunlik o'rtacha</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--accent)] mt-1">
            {avgWeeklyPercent}%
          </div>
        </div>
        {isGuest ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="text-xs text-[var(--text-muted)]">Haftalik farz namozlari</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text-primary)] mt-1">
              {totalNamozFards} / 35
            </div>
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="text-xs text-[var(--text-muted)]">Haftalik Qur'on</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text-primary)] mt-1">
                {totalQuronMins} daq
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="text-xs text-[var(--text-muted)]">Haftalik kitob</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text-primary)] mt-1">
                {totalKitobPages} sahifa
              </div>
            </div>
          </>
        )}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="text-xs text-[var(--text-muted)]">Haftalik sport</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[var(--text-primary)] mt-1">
            {totalSportMins} daq
          </div>
        </div>
      </div>

      {/* 7-Day Bar Chart */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">
          Oxirgi 7 kunlik umumiy natija
        </h2>
        <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-44 pt-4">
          {weeklyData.map((d) => (
            <div key={d.key} className="flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
                {d.percent}%
              </span>
              <div className="w-full max-w-[44px] flex-1 bg-[var(--bg-surface-muted)] rounded-xl flex items-end overflow-hidden">
                <div
                  className={`w-full rounded-xl transition-all duration-300 ${
                    d.isToday ? 'bg-[var(--accent)]' : 'bg-[var(--accent)] opacity-75'
                  }`}
                  style={{ height: `${Math.max(4, d.percent)}%` }}
                />
              </div>
              <div className="text-center">
                <div className="text-xs font-medium text-[var(--text-primary)]">{d.label}</div>
                <div className="text-[11px] text-[var(--text-muted)]">{d.dayMonth}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Table */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="p-5 border-b border-[var(--border-subtle)]">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            {isGuest
              ? "Asosiy bo'limlar bo'yicha bugungi hisobot"
              : "Barcha 9 bo'lim bo'yicha bugungi hisobot"}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-muted)] bg-[var(--bg-canvas)]">
                <th className="py-3 px-5 font-medium">Bo'lim</th>
                <th className="py-3 px-5 font-medium">Asosiy ko'rsatkich</th>
                <th className="py-3 px-5 font-medium">Tafsilot</th>
                <th className="py-3 px-5 font-medium text-right">Bajarilish</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
              {tableSections.map((sec) => (
                <tr key={sec.key} className="hover:bg-[var(--bg-canvas)] transition-colors">
                  <td className="py-3.5 px-5 font-medium text-[var(--text-primary)]">
                    <button
                      type="button"
                      onClick={() => onNavigate(sec.key)}
                      className="hover:text-[var(--accent)] hover:underline text-left"
                    >
                      {sec.title}
                    </button>
                  </td>
                  <td className="py-3.5 px-5 font-mono tabular-nums text-[var(--text-secondary)]">
                    {sec.summary}
                  </td>
                  <td className="py-3.5 px-5 text-[var(--text-muted)]">{sec.detail}</td>
                  <td className="py-3.5 px-5 text-right font-mono font-semibold tabular-nums text-[var(--accent)]">
                    {sec.percent}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
