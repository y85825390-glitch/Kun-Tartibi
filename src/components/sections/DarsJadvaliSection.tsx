import { useState } from 'react';
import { CalendarDays, GraduationCap, Pencil, RotateCcw, X } from 'lucide-react';
import {
  getDefaultScheduleForGrade,
  getMondayOfWeek,
  GRADE_OPTIONS,
  SCHEDULE_WEEKDAYS,
  type GradeClassId,
  type LessonCell,
  type ScheduleSlot,
  type WeekdayKey,
} from '../../data/defaultSchedule';
import { formatUzbekDate, getTodayDateKey } from '../../utils/trackerLogic';

interface DarsJadvaliSectionProps {
  grade: GradeClassId;
  schedule: ScheduleSlot[];
  selectedDateKey: string;
  onChangeGrade: (nextGrade: GradeClassId) => void;
  onChange: (next: ScheduleSlot[]) => void;
  onReset: () => void;
}

export function DarsJadvaliSection({
  grade,
  schedule,
  selectedDateKey,
  onChangeGrade,
  onChange,
  onReset,
}: DarsJadvaliSectionProps) {
  const [editingCell, setEditingCell] = useState<{
    lessonNumber: number;
    day: WeekdayKey;
    subject: string;
    teacher: string;
  } | null>(null);

  const monday = getMondayOfWeek(selectedDateKey);
  const todayKey = getTodayDateKey();

  const weekDates = SCHEDULE_WEEKDAYS.map((wd, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + idx);
    const key = getTodayDateKey(d);
    const info = formatUzbekDate(key);
    return {
      ...wd,
      dateKey: key,
      dayMonth: info.dayMonth,
      isToday: key === todayKey,
    };
  });

  const handleSaveCell = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCell) return;
    const cleanSubject = editingCell.subject.trim();
    const cleanTeacher = editingCell.teacher.trim();
    const nextCell: LessonCell | null = cleanSubject
      ? { subject: cleanSubject, teacher: cleanTeacher || "O'qituvchi" }
      : null;

    const updated = schedule.map((slot) =>
      slot.lessonNumber === editingCell.lessonNumber
        ? {
            ...slot,
            days: {
              ...slot.days,
              [editingCell.day]: nextCell,
            },
          }
        : slot,
    );
    onChange(updated);
    setEditingCell(null);
  };

  const handleClearCell = () => {
    if (!editingCell) return;
    const updated = schedule.map((slot) =>
      slot.lessonNumber === editingCell.lessonNumber
        ? {
            ...slot,
            days: {
              ...slot.days,
              [editingCell.day]: null,
            },
          }
        : slot,
    );
    onChange(updated);
    setEditingCell(null);
  };

  const activeSlots = schedule.length > 0 ? schedule : getDefaultScheduleForGrade(grade);
  const totalLessonsCount = activeSlots.reduce(
    (acc, slot) =>
      acc + SCHEDULE_WEEKDAYS.filter((wd) => slot.days[wd.key] !== null).length,
    0,
  );

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
            <CalendarDays className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">
              Dars jadvali · {grade}
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              Haftalik {totalLessonsCount} ta dars · Tahrirlash uchun istalgan dars ustiga bosing
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Asl jadvalga qaytarish</span>
        </button>
      </div>

      {/* Grade Class Selector: 5-sinf, 8-sinf, 10-sinf */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
          <GraduationCap className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
          <span>Sinfni tanlang:</span>
        </div>
        <div className="grid grid-cols-3 gap-2 w-full sm:w-auto">
          {GRADE_OPTIONS.map((opt) => {
            const active = grade === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setEditingCell(null);
                  onChangeGrade(opt.id);
                }}
                className={`px-4 py-2.5 rounded-xl border text-left transition-colors ${
                  active
                    ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)] text-[var(--accent-text)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                }`}
              >
                <div className="text-xs font-bold">{opt.label}</div>
                <div className="text-[11px] opacity-80 hidden sm:block">{opt.subtitle}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Edit Modal / Drawer when a cell is clicked */}
      {editingCell && (
        <form
          onSubmit={handleSaveCell}
          className="rounded-2xl border border-[var(--border-highlight)] bg-[var(--bg-highlight)] p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              {editingCell.lessonNumber}-dars ({SCHEDULE_WEEKDAYS.find((w) => w.key === editingCell.day)?.title}) ni tahrirlash
            </h2>
            <button
              type="button"
              onClick={() => setEditingCell(null)}
              aria-label="Yopish"
              className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Fan nomi</span>
              <input
                type="text"
                value={editingCell.subject}
                onChange={(e) => setEditingCell({ ...editingCell, subject: e.target.value })}
                placeholder="Masalan: Matematika"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-[var(--text-secondary)]">O'qituvchi</span>
              <input
                type="text"
                value={editingCell.teacher}
                onChange={(e) => setEditingCell({ ...editingCell, teacher: e.target.value })}
                placeholder="Masalan: O'tkirbek Nasaydinov"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
            >
              Saqlash
            </button>
            <button
              type="button"
              onClick={handleClearCell}
              className="px-4 py-2 rounded-xl text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            >
              Bo'sh qoldirish
            </button>
          </div>
        </form>
      )}

      {/* Weekly Timetable Grid */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--border-subtle)]">
                <th className="py-3.5 px-4 text-xs font-medium text-[var(--text-muted)] w-[130px] align-top">
                  Vaqt
                </th>
                {weekDates.map((wd) => (
                  <th
                    key={wd.key}
                    className={`py-3.5 px-3 align-top ${
                      wd.isToday ? 'bg-[var(--bg-highlight)]' : ''
                    }`}
                  >
                    <div
                      className={`text-sm font-semibold ${
                        wd.isToday ? 'text-[var(--accent-text)]' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {wd.title}
                    </div>
                    <div
                      className={`text-xs font-normal mt-0.5 ${
                        wd.isToday ? 'text-[var(--accent-text)] font-medium' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {wd.dayMonth}
                      {wd.isToday ? ' · bugun' : ''}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {activeSlots.map((slot) => (
                <tr key={slot.lessonNumber}>
                  <td className="py-3 px-4 align-middle">
                    <div className="text-xs text-[var(--text-muted)]">{slot.label}</div>
                    <div className="text-xs font-semibold font-mono tabular-nums text-[var(--text-primary)] mt-0.5">
                      {slot.timeRange}
                    </div>
                  </td>
                  {weekDates.map((wd) => {
                    const cell = slot.days[wd.key];
                    return (
                      <td
                        key={`${slot.lessonNumber}-${wd.key}`}
                        className={`p-2 align-stretch ${
                          wd.isToday ? 'bg-[var(--bg-highlight)]' : ''
                        }`}
                      >
                        {cell ? (
                          <button
                            type="button"
                            onClick={() =>
                              setEditingCell({
                                lessonNumber: slot.lessonNumber,
                                day: wd.key,
                                subject: cell.subject,
                                teacher: cell.teacher,
                              })
                            }
                            className="group w-full text-left rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 hover:border-[var(--accent)] transition-colors min-h-[60px] flex flex-col justify-center relative"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-[var(--text-primary)] truncate">
                                {cell.subject}
                              </span>
                              <Pencil
                                className="w-3 h-3 text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                                aria-hidden="true"
                              />
                            </div>
                            <span className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                              {cell.teacher}
                            </span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            aria-label={`${wd.title} ${slot.label} ga dars qo'shish`}
                            onClick={() =>
                              setEditingCell({
                                lessonNumber: slot.lessonNumber,
                                day: wd.key,
                                subject: '',
                                teacher: '',
                              })
                            }
                            className="w-full min-h-[60px] rounded-xl border border-dashed border-transparent hover:border-[var(--border-subtle)] transition-colors text-xs text-transparent hover:text-[var(--text-muted)]"
                          >
                            + Dars qo'shish
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
