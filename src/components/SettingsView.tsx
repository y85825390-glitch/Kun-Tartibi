import { useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Cloud,
  Download,
  Lock,
  LogIn,
  LogOut,
  Moon,
  Settings,
  ShieldCheck,
  Sun,
  Sunset,
  Upload,
} from 'lucide-react';
import type { DailyLog, ThemeMode, UserGoals, UserProfile } from '../types/tracker';
import { exportToCsvString, exportToJsonString, hashPassword } from '../utils/trackerLogic';

interface SettingsViewProps {
  profile: UserProfile;
  logs: Record<string, DailyLog>;
  cloudUser: User | null;
  syncMessage: string | null;
  isGuest: boolean;
  onUpdateProfile: (next: UserProfile) => void;
  onImportLogs: (importedProfile: Partial<UserProfile>, importedLogs: Record<string, DailyLog>) => void;
  onLockNow: () => void;
  onReturnToWelcome: () => void;
  onGoogleSignIn: () => Promise<void>;
  onGoogleSignOut: () => Promise<void>;
  onForceCloudSync: () => Promise<void>;
}

export function SettingsView({
  profile,
  logs,
  cloudUser,
  syncMessage,
  isGuest,
  onUpdateProfile,
  onImportLogs,
  onLockNow,
  onReturnToWelcome,
  onGoogleSignIn,
  onGoogleSignOut,
  onForceCloudSync,
}: SettingsViewProps) {
  const [nameInput, setNameInput] = useState(profile.displayName);
  const [nameSaved, setNameSaved] = useState(false);

  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinMsg, setPinMsg] = useState<string | null>(null);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    onUpdateProfile({ ...profile, displayName: trimmed.slice(0, 80) });
    setNameSaved(true);
    window.setTimeout(() => setNameSaved(false), 2000);
  };

  const handleThemeChange = (theme: ThemeMode) => {
    onUpdateProfile({ ...profile, theme });
  };

  const handleGoalChange = (key: keyof UserGoals, val: number) => {
    onUpdateProfile({
      ...profile,
      goals: {
        ...profile.goals,
        [key]: val,
      },
    });
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinMsg(null);
    if (newPin.trim().length < 4) {
      setPinMsg("Parol kamida 4 ta belgidan iborat bo'lishi kerak.");
      return;
    }
    if (newPin !== confirmPin) {
      setPinMsg("Parollar bir-biriga mos kelmadi.");
      return;
    }
    const hashed = await hashPassword(newPin);
    onUpdateProfile({
      ...profile,
      lockEnabled: true,
      lockHash: hashed,
    });
    setNewPin('');
    setConfirmPin('');
    setPinMsg("Parol muvaffaqiyatli o'rnatildi!");
  };

  const handleDisablePassword = () => {
    onUpdateProfile({
      ...profile,
      lockEnabled: false,
      lockHash: '',
    });
    setPinMsg("Parol himoyasi o'chirildi.");
  };

  const triggerDownload = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    const json = exportToJsonString(profile, logs);
    triggerDownload(json, `mizan-zaxira-${new Date().toISOString().slice(0, 10)}.json`, 'application/json');
  };

  const handleExportCsv = () => {
    const csv = exportToCsvString(logs, profile.goals);
    triggerDownload(csv, `mizan-statistika-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8;');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as {
        profile?: Partial<UserProfile>;
        dailyLogs?: Record<string, DailyLog>;
      };
      if (!parsed || typeof parsed !== 'object' || !parsed.dailyLogs) {
        setImportStatus("Fayl formati noto'g'ri.");
        return;
      }
      onImportLogs(parsed.profile || {}, parsed.dailyLogs);
      setImportStatus("Ma'lumotlar muvaffaqiyatli tiklandi.");
    } catch {
      setImportStatus("JSON faylni o'qishda xatolik yuz berdi.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
          <Settings className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">
            Sozlamalar, Himoya va Sinxronizatsiya
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Ismingiz, mavzular, parol himoyasi, eksport va barcha qurilmalararo bulut sinxronizatsiyasi
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 1. Profile Name */}
        <form
          onSubmit={handleSaveName}
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Shaxsiy ism</h2>
            {isGuest && (
              <span className="text-xs font-medium text-[var(--accent-text)]">Mehmon rejimi</span>
            )}
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Ismingiz asosiy sahifada salomlashuv va hisobotlarda ko'rsatiladi
          </p>
          <div className="flex gap-2.5">
            <input
              type="text"
              value={nameInput}
              maxLength={80}
              required
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Ismingizni kiriting"
              aria-label="Foydalanuvchi ismi"
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl text-sm font-medium bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0"
            >
              Saqlash
            </button>
          </div>
          <div className="flex items-center justify-between gap-3 pt-1">
            {nameSaved ? (
              <p className="text-xs font-medium text-[var(--accent)]">Ismingiz saqlandi.</p>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={onReturnToWelcome}
              className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent)] hover:underline"
            >
              Kirish ekraniga qaytish
            </button>
          </div>
        </form>

        {/* 2. Theme Switcher (Light / Dark / Night) */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Ko'rinish rejimi (Yorug' / Qorong'u / Tungi)
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Tungi rejim kechki Qur'on o'qish va tahajjud payti ko'zni asrash uchun iliq ranglarda ishlaydi
          </p>
          <div className="grid grid-cols-3 gap-3">
            {(
              [
                { id: 'light', label: "Yorug'", icon: Sun },
                { id: 'dark', label: "Qorong'u", icon: Moon },
                { id: 'night', label: 'Tungi rejim', icon: Sunset },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = profile.theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleThemeChange(item.id)}
                  className={`p-3.5 rounded-xl border flex flex-col items-center gap-2 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)] text-[var(--accent-text)] font-semibold'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Password Lock */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[var(--accent)]" />
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Parol bilan himoyalash
              </h2>
            </div>
            <span className="text-xs font-medium text-[var(--text-muted)]">
              {profile.lockEnabled ? 'Yoqilgan' : "O'chirilgan"}
            </span>
          </div>

          <form onSubmit={handleSavePassword} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="password"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="Yangi parol (min 4 belgi)"
                aria-label="Yangi parol"
                className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
              <input
                type="password"
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value)}
                placeholder="Parolni tasdiqlang"
                aria-label="Parolni tasdiqlang"
                className="px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
              >
                {profile.lockEnabled ? "Parolni yangilash" : "Parolni yoqish"}
              </button>

              {profile.lockEnabled && (
                <>
                  <button
                    type="button"
                    onClick={onLockNow}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent)]"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Hozir qulflash</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDisablePassword}
                    className="px-4 py-2.5 rounded-xl text-xs font-medium border border-red-300 dark:border-red-900 text-red-600 dark:text-red-400"
                  >
                    Himoyani o'chirish
                  </button>
                </>
              )}
            </div>
          </form>

          {pinMsg && <p className="text-xs text-[var(--accent)] font-medium">{pinMsg}</p>}
        </div>

        {/* 4. Cloud Cross-Device Sync */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Cloud className="w-5 h-5 text-[var(--accent)]" />
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Barcha qurilmalarda sinxronizatsiya
            </h2>
          </div>

          {cloudUser ? (
            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-[var(--bg-highlight)] border border-[var(--border-highlight)] text-xs space-y-1">
                <div className="font-semibold text-[var(--accent-text)]">
                  Bulut sinxronizatsiyasi faol
                </div>
                <div className="text-[var(--text-secondary)]">
                  Hisob: {cloudUser.email || cloudUser.displayName}
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={onForceCloudSync}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
                >
                  Hozir sinxronlash
                </button>
                <button
                  type="button"
                  onClick={onGoogleSignOut}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Hisobdan chiqish</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-[var(--text-muted)]">
                Telefon, planshet va kompyuteringizda ma'lumotlar bir vaqtda saqlanishi uchun Google hisobingiz bilan kiring.
              </p>
              <button
                type="button"
                onClick={onGoogleSignIn}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
              >
                <LogIn className="w-4 h-4" />
                <span>Google orqali sinxronizatsiyani yoqish</span>
              </button>
            </div>
          )}

          {syncMessage && (
            <p className="text-xs text-[var(--text-secondary)]">{syncMessage}</p>
          )}
        </div>

        {/* 5. Export & Import Data */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Ma'lumotlarni eksport va zaxira qilish
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Barcha kunlik yozuvlaringizni JSON zaxira yoki Excel/CSV jadval ko'rinishida yuklab oling
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
            >
              <Download className="w-4 h-4" />
              <span>JSON eksport</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              <Download className="w-4 h-4" />
              <span>CSV (Excel) eksport</span>
            </button>
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>JSON tiklash</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </label>
          </div>
          {importStatus && <p className="text-xs text-[var(--accent)]">{importStatus}</p>}
        </div>

        {/* 6. Daily Targets */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">Kunlik maqsadlar</h2>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs text-[var(--text-muted)]">Qur'on (daqiqa)</span>
              <input
                type="number"
                min={5}
                max={300}
                value={profile.goals.quronMinutesTarget}
                onChange={(e) =>
                  handleGoalChange(
                    'quronMinutesTarget',
                    Math.max(5, Math.min(300, Number(e.target.value) || 20)),
                  )
                }
                className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono tabular-nums"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-[var(--text-muted)]">Kitob (sahifa)</span>
              <input
                type="number"
                min={1}
                max={500}
                value={profile.goals.kitobPagesTarget}
                onChange={(e) =>
                  handleGoalChange(
                    'kitobPagesTarget',
                    Math.max(1, Math.min(500, Number(e.target.value) || 20)),
                  )
                }
                className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono tabular-nums"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-[var(--text-muted)]">Sport (daqiqa)</span>
              <input
                type="number"
                min={5}
                max={300}
                value={profile.goals.sportMinutesTarget}
                onChange={(e) =>
                  handleGoalChange(
                    'sportMinutesTarget',
                    Math.max(5, Math.min(300, Number(e.target.value) || 30)),
                  )
                }
                className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono tabular-nums"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-[var(--text-muted)]">Uyqu (soat)</span>
              <input
                type="number"
                step={0.5}
                min={4}
                max={12}
                value={profile.goals.uyquHoursTarget}
                onChange={(e) =>
                  handleGoalChange(
                    'uyquHoursTarget',
                    Math.max(4, Math.min(12, Number(e.target.value) || 7.5)),
                  )
                }
                className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono tabular-nums"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
