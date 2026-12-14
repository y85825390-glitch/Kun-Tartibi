import { useState } from 'react';
import { Lock } from 'lucide-react';
import { hashPassword } from '../utils/trackerLogic';

interface LockScreenProps {
  displayName: string;
  expectedHash: string;
  onUnlock: () => void;
}

export function LockScreen({ displayName, expectedHash, onUnlock }: LockScreenProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!password.trim()) {
      setError('Iltimos, parolni kiriting.');
      return;
    }
    setChecking(true);
    try {
      const hashed = await hashPassword(password);
      if (hashed === expectedHash) {
        onUnlock();
      } else {
        setError("Parol noto'g'ri. Qaytadan urinib ko'ring.");
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-7 space-y-5"
      >
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">Ilova qulflangan</h1>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              {displayName}, shaxsiy kundaligingizni ochish uchun parolni kiriting
            </p>
          </div>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Parol</span>
          <input
            type="password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Parolingizni kiriting"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
          />
        </label>

        {error && (
          <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={checking}
          className="w-full py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors"
        >
          {checking ? 'Tekshirilmoqda...' : 'Ochish'}
        </button>
      </form>
    </div>
  );
}
