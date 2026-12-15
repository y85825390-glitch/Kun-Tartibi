import { useState } from 'react';
import { ArrowRight, Lock, ShieldCheck, Sparkles, User, UserCheck } from 'lucide-react';
import { hashPassword, validateDisplayName } from '../utils/trackerLogic';

interface WelcomeScreenProps {
  initialName?: string;
  hasExistingLock?: boolean;
  onEnterWithName: (name: string, passwordHash?: string) => void;
  onEnterAsGuest: () => void;
}

export function WelcomeScreen({
  initialName = '',
  hasExistingLock = false,
  onEnterWithName,
  onEnterAsGuest,
}: WelcomeScreenProps) {
  const [name, setName] = useState(
    initialName && initialName !== 'Foydalanuvchi' && initialName !== 'Mehmon' ? initialName : '',
  );
  const [enablePassword, setEnablePassword] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateDisplayName(name);
    if (!check.valid) {
      setError(check.error || 'Iltimos, ismingizni kiriting.');
      return;
    }

    if (enablePassword) {
      if (password.trim().length < 4) {
        setError("Parol kamida 4 ta belgidan iborat bo'lishi kerak.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Parollar bir-biriga mos kelmadi.");
        return;
      }
      const hashed = await hashPassword(password);
      setError(null);
      onEnterWithName(check.cleaned, hashed);
      return;
    }

    setError(null);
    onEnterWithName(check.cleaned);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-7 sm:p-8 space-y-6">
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center">
            <Sparkles className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Mizan kundaligiga xush kelibsiz
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              To'liq kundalikni ochish uchun ismingizni kiriting yoki mehmon sifatida kiring
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              Ismingiz <span className="text-red-500" aria-hidden="true">*</span>
            </span>
            <div className="relative">
              <User
                className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                autoFocus
                required
                maxLength={80}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Ismingizni kiriting (masalan: Abdulloh)"
                aria-label="Ismingiz"
                aria-invalid={Boolean(error)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          </label>

          {!hasExistingLock && (
            <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
              <label className="flex items-center gap-2.5 text-xs font-medium text-[var(--text-secondary)] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={enablePassword}
                  onChange={(e) => {
                    setEnablePassword(e.target.checked);
                    if (error) setError(null);
                  }}
                  className="w-4 h-4 accent-[var(--accent)]"
                />
                <Lock className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>Ilovaga parol qo'yish (ixtiyoriy)</span>
              </label>

              {enablePassword && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Parol (min 4 belgi)"
                    aria-label="Kirish paroli"
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                  />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Parolni tasdiqlang"
                    aria-label="Kirish parolini tasdiqlang"
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              )}
            </div>
          )}

          {error && (
            <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors"
          >
            <span>Kundalikka kirish</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>

        <div className="relative flex items-center gap-3">
          <div className="flex-1 h-px bg-[var(--border-subtle)]" />
          <span className="text-xs text-[var(--text-muted)]">yoki</span>
          <div className="flex-1 h-px bg-[var(--border-subtle)]" />
        </div>

        <div className="space-y-2 text-center">
          <button
            type="button"
            onClick={onEnterAsGuest}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors"
          >
            <UserCheck className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            <span>Mehmon bo'lib kirish</span>
          </button>
          <p className="text-[11px] text-[var(--text-muted)]">
            Mehmon rejimida faqat asosiy bo'limlar (Namoz, Uyqu, Amallar, Sportlar va AI) ochiladi.
          </p>
        </div>

        <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-center gap-2 text-[11px] text-[var(--text-muted)]">
          <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" aria-hidden="true" />
          <span>O'ta maxfiy: ma'lumotlaringiz faqat shu qurilmada saqlanadi.</span>
        </div>
      </div>
    </div>
  );
}
