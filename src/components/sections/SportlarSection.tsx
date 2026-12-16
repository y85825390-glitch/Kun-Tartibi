import { useMemo, useState } from 'react';
import { Dumbbell, PlayCircle } from 'lucide-react';
import {
  matchWorkoutForActivity,
  SPORT_ROUTINE_CATEGORIES,
  SPORT_WORKOUTS,
  type SportRoutineCategory,
  type SportWorkoutRoutine,
} from '../../data/sportWorkouts';
import type { SectionStat, SportIntensity, SportlarLog } from '../../types/tracker';
import { SportVideoPlayer } from '../SportVideoPlayer';

interface SportlarSectionProps {
  data: SportlarLog;
  stat: SectionStat;
  targetMinutes: number;
  onChange: (next: SportlarLog) => void;
}

const ACTIVITIES = [
  'Piyoda yurish',
  'Yugurish / Kardio',
  'Turnik va mashqlar',
  'Otjimaniya va kuch',
  'Qorin (Press) mashqlari',
  'Oyoq (Squat) mashqlari',
  'Yoga / Choʻzilish',
  'Umurtqa gimnastikasi',
  'Suzish',
  'Velosiped',
  'Futbol',
];

export function SportlarSection({ data, stat, targetMinutes, onChange }: SportlarSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<SportRoutineCategory>('barchasi');
  const [activeWorkout, setActiveWorkout] = useState<SportWorkoutRoutine | null>(() =>
    matchWorkoutForActivity(data.activity),
  );

  const visibleWorkouts = useMemo(
    () =>
      selectedCategory === 'barchasi'
        ? SPORT_WORKOUTS
        : SPORT_WORKOUTS.filter((w) => w.category === selectedCategory),
    [selectedCategory],
  );

  const handleSelectActivity = (act: string) => {
    onChange({ ...data, activity: act });
    setActiveWorkout(matchWorkoutForActivity(act));
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
            <Dumbbell className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">8. Sportlar va jismoniy faollik</h1>
            <p className="text-sm text-[var(--text-muted)]">
              Kunlik maqsad: {targetMinutes} daq · Bugun: {stat.summary} ({stat.percent}%)
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {[15, 30, 45].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onChange({ ...data, minutes: Math.min(600, data.minutes + m) })}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-highlight)] border border-[var(--border-highlight)] text-[var(--accent-text)] hover:opacity-90"
            >
              +{m} daq
            </button>
          ))}
        </div>
      </div>

      {/* Diverse Guided Exercise Video Courses (Turnik + Otjimaniya + Qorin + Oyoq + Kardio + Umurtqa + Ertalabki) */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Ko'p tarmoqli mashqlar video qo'llanmalari ({SPORT_WORKOUTS.length} xil majmua)
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Turnik, otjimaniya, qorin pressi, oyoq, kardio, umurtqa yoki ertalabki cho'zilishdan birini tanlang — animatsiya qadam-baqadam ko'rsatadi
            </p>
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          {SPORT_ROUTINE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                  active
                    ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)] text-[var(--accent-text)] font-semibold'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {visibleWorkouts.map((workout) => {
            const isSelected = activeWorkout?.id === workout.id;
            return (
              <button
                key={workout.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  setActiveWorkout(workout);
                  onChange({
                    ...data,
                    activity: workout.title,
                  });
                }}
                className={`text-left rounded-2xl border p-4 transition-colors flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-[var(--accent)]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[var(--accent-text)] font-semibold">
                    <span>{workout.difficulty} · {workout.steps.length} mashq</span>
                    <span>{workout.totalDurationLabel}</span>
                  </div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">{workout.title}</h3>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {workout.subtitle}
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                  <PlayCircle className="w-4 h-4" />
                  <span>{isSelected ? 'Video ochiq' : "Videoni ko'rish"}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {activeWorkout && (
        <SportVideoPlayer
          routine={activeWorkout}
          onCompleteWorkout={(mins, title) =>
            onChange({
              ...data,
              activity: title,
              minutes: Math.min(600, data.minutes + mins),
            })
          }
        />
      )}

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5">
        <div className="space-y-2">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Sport turini tanlang</span>
          <div className="flex flex-wrap gap-2">
            {ACTIVITIES.map((act) => (
              <button
                key={act}
                type="button"
                onClick={() => handleSelectActivity(act)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors ${
                  data.activity === act
                    ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)] text-[var(--accent-text)] font-semibold'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                }`}
              >
                {act}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Mashq turi</span>
            <input
              type="text"
              maxLength={80}
              value={data.activity}
              onChange={(e) => onChange({ ...data, activity: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Mashq davomiyligi (daqiqa)
            </span>
            <input
              type="number"
              min={0}
              max={600}
              value={data.minutes}
              onChange={(e) =>
                onChange({
                  ...data,
                  minutes: Math.max(0, Math.min(600, Number(e.target.value) || 0)),
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Qadamlar soni</span>
            <input
              type="number"
              min={0}
              max={100000}
              value={data.steps}
              onChange={(e) =>
                onChange({
                  ...data,
                  steps: Math.max(0, Math.min(100000, Number(e.target.value) || 0)),
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </label>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Yuklama darajasi</span>
          <div className="grid grid-cols-3 gap-3 max-w-md">
            {(
              [
                { id: 'yengil', label: 'Yengil' },
                { id: 'orta', label: "O'rta" },
                { id: 'yuqori', label: 'Yuqori' },
              ] as { id: SportIntensity; label: string }[]
            ).map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                aria-pressed={data.intensity === lvl.id}
                onClick={() => onChange({ ...data, intensity: lvl.id })}
                className={`py-2.5 rounded-xl border text-xs font-medium transition-colors ${
                  data.intensity === lvl.id
                    ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)] text-[var(--accent-text)] font-semibold'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {lvl.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
