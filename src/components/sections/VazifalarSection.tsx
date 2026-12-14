import { useState } from 'react';
import { Check, ListTodo, Plus, Trash2 } from 'lucide-react';
import type { SectionStat, TaskItem, TaskPriority } from '../../types/tracker';

interface VazifalarSectionProps {
  tasks: TaskItem[];
  stat: SectionStat;
  onChange: (next: TaskItem[]) => void;
}

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  muhim: 'Muhim',
  orta: "O'rta",
  oddiy: 'Oddiy',
};

export function VazifalarSection({ tasks, stat, onChange }: VazifalarSectionProps) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('muhim');
  const [timeSlot, setTimeSlot] = useState('09:00–10:00');
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) return;
    if (tasks.length >= 40) return;

    const newTask: TaskItem = {
      id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: clean.slice(0, 140),
      done: false,
      priority,
      timeSlot: timeSlot.trim().slice(0, 30) || 'Kun davomida',
    };
    onChange([newTask, ...tasks]);
    setTitle('');
  };

  const toggleTask = (id: string) => {
    onChange(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const deleteTask = (id: string) => {
    onChange(tasks.filter((t) => t.id !== id));
  };

  const visibleTasks = tasks.filter((t) => {
    if (filter === 'active') return !t.done;
    if (filter === 'done') return t.done;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
            <ListTodo className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">4. Vazifalarim</h1>
            <p className="text-sm text-[var(--text-muted)]">
              Kunlik statistika: {stat.summary} · {stat.percent}%
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface-muted)]">
          {(
            [
              { id: 'all', label: 'Barchasi' },
              { id: 'active', label: 'Faol' },
              { id: 'done', label: 'Bajarilgan' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Add Task Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        <label className="md:col-span-5 block space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Vazifa nomi</span>
          <input
            type="text"
            value={title}
            maxLength={140}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Masalan: Matematika mashqlarini yechish"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
          />
        </label>

        <label className="md:col-span-3 block space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Vaqt oralig'i</span>
          <input
            type="text"
            value={timeSlot}
            maxLength={30}
            onChange={(e) => setTimeSlot(e.target.value)}
            placeholder="08:30–09:15"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
          />
        </label>

        <label className="md:col-span-2 block space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Muhimlik</span>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            className="w-full px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
          >
            <option value="muhim">Muhim</option>
            <option value="orta">O'rta</option>
            <option value="oddiy">Oddiy</option>
          </select>
        </label>

        <div className="md:col-span-2">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors min-h-[42px]"
          >
            <Plus className="w-4 h-4" />
            <span>Qo'shish</span>
          </button>
        </div>
      </form>

      {/* Task Schedule List */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
        {visibleTasks.length === 0 ? (
          <div className="p-8 text-center space-y-1">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Hozircha bu ro'yxatda vazifa yo'q
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              Yuqoridagi maydon orqali bugungi muhim rejalaringizni qo'shing.
            </p>
          </div>
        ) : (
          visibleTasks.map((task) => (
            <div
              key={task.id}
              className="p-4 flex items-center justify-between gap-4 hover:bg-[var(--bg-canvas)] transition-colors"
            >
              <button
                type="button"
                onClick={() => toggleTask(task.id)}
                className="flex items-center gap-3.5 text-left flex-1 min-w-0 min-h-[44px]"
              >
                <span
                  className={`w-6 h-6 rounded-lg flex items-center justify-center border shrink-0 ${
                    task.done
                      ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-fg)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                  }`}
                >
                  {task.done && <Check className="w-4 h-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div
                    className={`text-sm font-medium truncate ${
                      task.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {task.title}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mt-0.5">
                    <span className="font-mono tabular-nums">{task.timeSlot}</span>
                    <span aria-hidden="true">·</span>
                    <span>{PRIORITY_LABELS[task.priority]}</span>
                  </div>
                </div>
              </button>

              <button
                type="button"
                aria-label={`"${task.title}" vazifasini o'chirish`}
                onClick={() => deleteTask(task.id)}
                className="w-10 h-10 rounded-xl flex items-center justify-center text-[var(--text-muted)] hover:text-red-500 hover:bg-[var(--bg-surface-muted)] shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
