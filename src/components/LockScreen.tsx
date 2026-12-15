import { useEffect, useState } from 'react';
import { Lock, RotateCcw, ShieldAlert, Timer } from 'lucide-react';
import {
  hashPassword,
  LOCK_COOLDOWN_MS,
  LOCK_MAX_ATTEMPTS,
  LOCK_RESET_CYCLE_THRESHOLD,
  shouldShowPasswordReset,
} from '../utils/trackerLogic';

const LS_LOCK_STATE_KEY = 'mizan_lock_state_v1';

interface LockAttemptState {
  failedAttempts: number;
  lockoutUntil: number;
  lockoutCycles: number;
}

function loadLockState(): LockAttemptState {
  try {
    const raw = localStorage.getItem(LS_LOCK_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LockAttemptState>;
      return {
        failedAttempts: Math.max(0, Number(parsed.failedAttempts) || 0),
        lockoutUntil: Math.max(0, Number(parsed.lockoutUntil) || 0),
        lockoutCycles: Math.max(0, Number(parsed.lockoutCycles) || 0),
      };
    }
  } catch {
    // ignore storage errors
  }
  return { failedAttempts: 0, lockoutUntil: 0, lockoutCycles: 0 };
}

export function clearLockAttemptState() {
  try {
    localStorage.removeItem(LS_LOCK_STATE_KEY);
  } catch {
    // ignore
  }
}

interface LockScreenProps {
  displayName: string;
  expectedHash: string;
  onUnlock: () => void;
  onResetAllAndPassword: () => void;
}

export function LockScreen({
  displayName,
  expectedHash,
  onUnlock,
  onResetAllAndPassword,
}: LockScreenProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [attemptState, setAttemptState] = useState<LockAttemptState>(() => loadLockState());
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    try {
      localStorage.setItem(LS_LOCK_STATE_KEY, JSON.stringify(attemptState));
    } catch {
      // ignore storage errors
    }
  }, [attemptState]);

  const remainingMs = Math.max(0, attemptState.lockoutUntil - nowMs);
  const isCoolingDown = remainingMs > 0;
  const remainingSec = Math.ceil(remainingMs / 1000);
  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;
  const countdownText = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const showResetButton = shouldShowPasswordReset(attemptState.lockoutCycles);

  useEffect(() => {
    if (!isCoolingDown) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 250);
    return () => window.clearInterval(id);
  }, [isCoolingDown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isCoolingDown) return;

    setError(null);
    if (!password.trim()) {
      setError('Iltimos, parolni kiriting.');
      return;
    }

    setChecking(true);
    try {
      const hashed = await hashPassword(password);
      if (hashed === expectedHash) {
        const resetState: LockAttemptState = {
          failedAttempts: 0,
          lockoutUntil: 0,
          lockoutCycles: 0,
        };
        setAttemptState(resetState);
        clearLockAttemptState();
        onUnlock();
        return;
      }

      const nextFailed = attemptState.failedAttempts + 1;
      setPassword('');
      if (nextFailed >= LOCK_MAX_ATTEMPTS) {
        const nextCycles = attemptState.lockoutCycles + 1;
        const until = Date.now() + LOCK_COOLDOWN_MS;
        setNowMs(Date.now());
        setAttemptState({
          failedAttempts: 0,
          lockoutUntil: until,
          lockoutCycles: nextCycles,
        });
        setError("5 marta noto'g'ri parol kiritildi. Ilova 1:00 daqiqaga bloklandi.");
      } else {
        setAttemptState({
          ...attemptState,
          failedAttempts: nextFailed,
        });
        setError(
          `Parol noto'g'ri (${nextFailed}/${LOCK_MAX_ATTEMPTS} urinish). Qaytadan urinib ko'ring.`,
        );
      }
    } finally {
      setChecking(false);
    }
  };

  const handleResetAll = () => {
    clearLockAttemptState();
    onResetAllAndPassword();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <div className="w-full max-w-sm rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-7 space-y-5">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex flex-col items-center text-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center">
              {isCoolingDown ? (
                <Timer className="w-6 h-6 text-red-500" aria-hidden="true" />
              ) : (
                <Lock className="w-6 h-6" aria-hidden="true" />
              )}
            </div>
            <div>
              <h1 className="text-xl font-bold text-[var(--text-primary)]">
                {isCoolingDown ? 'Vaqtincha bloklandi' : 'Ilova qulflangan'}
              </h1>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {isCoolingDown
                  ? `5 marta noto'g'ri parol kiritilgani uchun kutish vaqti: ${countdownText}`
                  : `${displayName}, shaxsiy kundaligingizni ochish uchun parolni kiriting`}
              </p>
            </div>
          </div>

          {isCoolingDown && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3.5 text-center space-y-1"
            >
              <div className="text-2xl font-mono font-bold tabular-nums text-red-600 dark:text-red-400">
                {countdownText}
              </div>
              <div className="text-[11px] text-red-700 dark:text-red-300">
                Bloklanishlar soni: {attemptState.lockoutCycles}
                {attemptState.lockoutCycles === LOCK_RESET_CYCLE_THRESHOLD
                  ? ' · Yana 1 marta bloklansangiz parolni yangilash tugmasi chiqadi'
                  : ''}
              </div>
            </div>
          )}

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Parol</span>
            <input
              type="password"
              autoFocus
              disabled={isCoolingDown}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isCoolingDown ? `Kutish: ${countdownText}` : 'Parolingizni kiriting'}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] disabled:opacity-50 focus:outline-none focus:border-[var(--accent)]"
            />
          </label>

          {error && (
            <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={checking || isCoolingDown}
            className="w-full py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] disabled:opacity-50 transition-colors"
          >
            {isCoolingDown ? `Bloklangan (${countdownText})` : checking ? 'Tekshirilmoqda...' : 'Ochish'}
          </button>
        </form>

        {showResetButton && (
          <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
            <div className="flex items-start gap-2 text-[11px] text-red-600 dark:text-red-400">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Bloklanish 3 martadan oshib ketdi. Parolni yangilash bosilsa, ilovadagi barcha amallar va eski parol o'chib ketadi hamda yangidan kiriladi.
              </span>
            </div>
            <button
              type="button"
              onClick={handleResetAll}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold bg-red-600 text-white hover:bg-red-700 transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Parolni yangilash</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
