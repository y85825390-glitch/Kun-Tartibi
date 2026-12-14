import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  BarChart3,
  BookOpen,
  Bot,
  CalendarDays,
  Clock,
  Dumbbell,
  HeartHandshake,
  LayoutDashboard,
  ListTodo,
  Lock,
  LogOut,
  Moon,
  Settings,
  Sparkles,
  Sun,
  Sunset,
  UserCheck,
} from 'lucide-react';
import { AiAssistantView } from './components/AiAssistantView';
import { LockScreen } from './components/LockScreen';
import { OverviewDashboard } from './components/OverviewDashboard';
import { AmallarSection } from './components/sections/AmallarSection';
import { DarsJadvaliSection } from './components/sections/DarsJadvaliSection';
import { KitobSection } from './components/sections/KitobSection';
import { NamozSection } from './components/sections/NamozSection';
import { OdamiylikSection } from './components/sections/OdamiylikSection';
import { QuronSection } from './components/sections/QuronSection';
import { SportlarSection } from './components/sections/SportlarSection';
import { TahlilSection } from './components/sections/TahlilSection';
import { UyquSection } from './components/sections/UyquSection';
import { VazifalarSection } from './components/sections/VazifalarSection';
import { SettingsView } from './components/SettingsView';
import { StatisticsView } from './components/StatisticsView';
import { WelcomeScreen } from './components/WelcomeScreen';
import { DEFAULT_WEEKLY_SCHEDULE, type ScheduleSlot } from './data/defaultSchedule';
import {
  auth,
  ensureCloudUserProfile,
  saveCloudDailyLog,
  saveCloudUserProfile,
  signInWithGoogle,
  signOutUser,
  subscribeToCloudDailyLogs,
  subscribeToCloudUserProfile,
} from './firebase';
import type { DailyLog, NavViewId, ThemeMode, UserProfile } from './types/tracker';
import {
  calculatePrayerTimes,
  type AsrSchool,
  type DailyPrayerTimes,
} from './utils/prayerTimes';
import {
  calculateDailyStats,
  createDefaultProfile,
  createEmptyDailyLog,
  getTodayDateKey,
  sanitizeDailyLogForStorage,
  sanitizeProfileForStorage,
} from './utils/trackerLogic';

const LS_PROFILE_KEY = 'mizan_profile_v1';
const LS_LOGS_KEY = 'mizan_logs_v1';
const LS_SCHEDULE_KEY = 'mizan_schedule_v1';
const LS_CITY_KEY = 'mizan_prayer_city_v1';
const LS_SCHOOL_KEY = 'mizan_asr_school_v1';
const LS_OVERRIDES_KEY = 'mizan_prayer_overrides_v1';
const LS_ENTRY_MODE_KEY = 'mizan_entry_mode_v1';

type EntryMode = 'named' | 'guest' | null;

const NAV_SECTIONS: { id: NavViewId; label: string; icon: typeof Sun }[] = [
  { id: 'overview', label: "Umumiy ko'rinish", icon: LayoutDashboard },
  { id: 'jadval', label: 'Dars jadvali', icon: CalendarDays },
  { id: 'namoz', label: '1. Namoz', icon: Sun },
  { id: 'uyqu', label: '2. Uyqu', icon: Moon },
  { id: 'amallar', label: '3. Amallar', icon: Sparkles },
  { id: 'vazifalar', label: '4. Vazifalarim', icon: ListTodo },
  { id: 'odamiylik', label: '5. Odamiylik', icon: HeartHandshake },
  { id: 'kitob', label: "6. Kitob o'qish", icon: BookOpen },
  { id: 'tahlil', label: "7. O'zini tahlil", icon: UserCheck },
  { id: 'sportlar', label: '8. Sportlar', icon: Dumbbell },
  { id: 'quron', label: "Qur'on vaqti", icon: Clock },
  { id: 'statistika', label: 'Statistika', icon: BarChart3 },
  { id: 'maslahatchi', label: 'AI Maslahatchi', icon: Bot },
  { id: 'sozlamalar', label: 'Sozlamalar', icon: Settings },
];

function loadInitialProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(LS_PROFILE_KEY);
    if (raw) {
      return sanitizeProfileForStorage(JSON.parse(raw) as UserProfile, 'local-user');
    }
  } catch {
    // ignore storage errors
  }
  return createDefaultProfile('local-user', 'Foydalanuvchi');
}

function loadInitialLogs(): Record<string, DailyLog> {
  try {
    const raw = localStorage.getItem(LS_LOGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, DailyLog>;
      const result: Record<string, DailyLog> = {};
      for (const [k, v] of Object.entries(parsed)) {
        result[k] = sanitizeDailyLogForStorage(v, 'local-user');
      }
      return result;
    }
  } catch {
    // ignore storage errors
  }
  return {};
}

function loadInitialSchedule(): ScheduleSlot[] {
  try {
    const raw = localStorage.getItem(LS_SCHEDULE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ScheduleSlot[];
      if (Array.isArray(parsed) && parsed.length === DEFAULT_WEEKLY_SCHEDULE.length) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_WEEKLY_SCHEDULE;
}

function loadInitialString(key: string, fallback: string): string {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function loadInitialOverrides(): Partial<DailyPrayerTimes> {
  try {
    const raw = localStorage.getItem(LS_OVERRIDES_KEY);
    if (raw) {
      return JSON.parse(raw) as Partial<DailyPrayerTimes>;
    }
  } catch {
    // ignore storage errors
  }
  return {};
}

function loadInitialEntryMode(): EntryMode {
  try {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return 'guest';
      }
    }
    const saved = localStorage.getItem(LS_ENTRY_MODE_KEY);
    if (saved === 'named' || saved === 'guest') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(() => loadInitialProfile());
  const [entryMode, setEntryMode] = useState<EntryMode>(() => loadInitialEntryMode());
  const [logs, setLogs] = useState<Record<string, DailyLog>>(() => loadInitialLogs());
  const [schedule, setSchedule] = useState<ScheduleSlot[]>(() => loadInitialSchedule());
  const [prayerCityId, setPrayerCityId] = useState<string>(() =>
    loadInitialString(LS_CITY_KEY, 'toshkent'),
  );
  const [asrSchool, setAsrSchool] = useState<AsrSchool>(() => {
    const saved = loadInitialString(LS_SCHOOL_KEY, 'hanafi');
    return saved === 'shafii' ? 'shafii' : 'hanafi';
  });
  const [customPrayerTimes, setCustomPrayerTimes] = useState<Partial<DailyPrayerTimes>>(() =>
    loadInitialOverrides(),
  );
  const [selectedDateKey, setSelectedDateKey] = useState<string>(() => getTodayDateKey());
  const [activeView, setActiveView] = useState<NavViewId>('overview');

  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    const initial = loadInitialProfile();
    return !initial.lockEnabled;
  });

  const [cloudUser, setCloudUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const profileSyncTimer = useRef<number | null>(null);
  const logSyncTimers = useRef<Record<string, number>>({});

  // Apply theme class to document.documentElement
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'night');
    if (profile.theme === 'dark') {
      root.classList.add('dark');
    } else if (profile.theme === 'night') {
      root.classList.add('night');
    }
  }, [profile.theme]);

  // Persist profile locally
  useEffect(() => {
    try {
      localStorage.setItem(LS_PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // ignore quota
    }
  }, [profile]);

  // Persist logs locally
  useEffect(() => {
    try {
      localStorage.setItem(LS_LOGS_KEY, JSON.stringify(logs));
    } catch {
      // ignore quota
    }
  }, [logs]);

  // Persist schedule & prayer time settings locally
  useEffect(() => {
    try {
      localStorage.setItem(LS_SCHEDULE_KEY, JSON.stringify(schedule));
    } catch {
      // ignore quota
    }
  }, [schedule]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_CITY_KEY, prayerCityId);
      localStorage.setItem(LS_SCHOOL_KEY, asrSchool);
      localStorage.setItem(LS_OVERRIDES_KEY, JSON.stringify(customPrayerTimes));
    } catch {
      // ignore quota
    }
  }, [prayerCityId, asrSchool, customPrayerTimes]);

  useEffect(() => {
    try {
      if (entryMode) {
        localStorage.setItem(LS_ENTRY_MODE_KEY, entryMode);
      } else {
        localStorage.removeItem(LS_ENTRY_MODE_KEY);
      }
    } catch {
      // ignore quota
    }
  }, [entryMode]);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setCloudUser(user);
      setAuthReady(true);
      if (user) {
        try {
          const fallback = sanitizeProfileForStorage(
            {
              ...profile,
              displayName:
                profile.displayName !== 'Foydalanuvchi'
                  ? profile.displayName
                  : user.displayName || 'Foydalanuvchi',
            },
            user.uid,
          );
          const cloudProfile = await ensureCloudUserProfile(user.uid, fallback);
          setProfile(cloudProfile);
          setSyncMessage('Bulut sinxronizatsiyasi ulandi.');
        } catch (err) {
          setSyncMessage(
            err instanceof Error ? err.message : 'Bulut profilini yuklashda xatolik.',
          );
        }
      }
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Firestore real-time listeners (strictly gated on authReady && cloudUser?.uid)
  const cloudUid = cloudUser?.uid ?? null;
  useEffect(() => {
    if (!authReady || !cloudUid) return;
    const unsubProfile = subscribeToCloudUserProfile(
      cloudUid,
      (remoteProfile) => {
        setProfile(remoteProfile);
      },
      (err) => setSyncMessage(err.message),
    );
    const unsubLogs = subscribeToCloudDailyLogs(
      cloudUid,
      (remoteLogs) => {
        setLogs((prev) => ({ ...prev, ...remoteLogs }));
      },
      (err) => setSyncMessage(err.message),
    );
    return () => {
      unsubProfile();
      unsubLogs();
    };
  }, [authReady, cloudUid]);

  const scheduleCloudProfileSave = useCallback(
    (nextProfile: UserProfile) => {
      if (!cloudUid) return;
      if (profileSyncTimer.current) {
        window.clearTimeout(profileSyncTimer.current);
      }
      profileSyncTimer.current = window.setTimeout(() => {
        saveCloudUserProfile(cloudUid, nextProfile).catch((err) => {
          setSyncMessage(err instanceof Error ? err.message : 'Sinxronizatsiya xatoligi');
        });
      }, 900);
    },
    [cloudUid],
  );

  const scheduleCloudLogSave = useCallback(
    (nextLog: DailyLog) => {
      if (!cloudUid) return;
      const key = nextLog.dateKey;
      if (logSyncTimers.current[key]) {
        window.clearTimeout(logSyncTimers.current[key]);
      }
      logSyncTimers.current[key] = window.setTimeout(() => {
        saveCloudDailyLog(cloudUid, nextLog).catch((err) => {
          setSyncMessage(err instanceof Error ? err.message : 'Kunlik yozuvni sinxronlash xatoligi');
        });
      }, 900);
    },
    [cloudUid],
  );

  const handleUpdateProfile = (next: UserProfile) => {
    const clean = sanitizeProfileForStorage(next, cloudUid || 'local-user');
    setProfile(clean);
    if (clean.displayName !== 'Mehmon' && clean.displayName !== 'Foydalanuvchi') {
      setEntryMode('named');
    }
    if (clean.lockEnabled && !profile.lockEnabled) {
      setIsUnlocked(true);
    }
    scheduleCloudProfileSave(clean);
  };

  const handleEnterWithName = (name: string) => {
    const clean = sanitizeProfileForStorage(
      { ...profile, displayName: name },
      cloudUid || 'local-user',
    );
    setProfile(clean);
    setEntryMode('named');
    scheduleCloudProfileSave(clean);
  };

  const handleEnterAsGuest = () => {
    const clean = sanitizeProfileForStorage(
      { ...profile, displayName: 'Mehmon' },
      cloudUid || 'local-user',
    );
    setProfile(clean);
    setEntryMode('guest');
  };

  const currentLog = useMemo(() => {
    return (
      logs[selectedDateKey] ||
      createEmptyDailyLog(selectedDateKey, cloudUid || 'local-user')
    );
  }, [logs, selectedDateKey, cloudUid]);

  const updateCurrentLog = (updater: (prev: DailyLog) => DailyLog) => {
    setLogs((prev) => {
      const base =
        prev[selectedDateKey] ||
        createEmptyDailyLog(selectedDateKey, cloudUid || 'local-user');
      const next = sanitizeDailyLogForStorage(updater(base), cloudUid || 'local-user');
      scheduleCloudLogSave(next);
      return {
        ...prev,
        [selectedDateKey]: next,
      };
    });
  };

  const currentStats = useMemo(
    () => calculateDailyStats(currentLog, profile.goals),
    [currentLog, profile.goals],
  );

  const prayerTimes = useMemo(
    () => calculatePrayerTimes(selectedDateKey, prayerCityId, asrSchool, customPrayerTimes),
    [selectedDateKey, prayerCityId, asrSchool, customPrayerTimes],
  );

  const cycleTheme = () => {
    const order: ThemeMode[] = ['light', 'dark', 'night'];
    const next = order[(order.indexOf(profile.theme) + 1) % order.length];
    handleUpdateProfile({ ...profile, theme: next });
  };

  const handleGoogleSignIn = async () => {
    setSyncMessage(null);
    try {
      const cred = await signInWithGoogle();
      if (cred.user) {
        const uid = cred.user.uid;
        await ensureCloudUserProfile(uid, sanitizeProfileForStorage(profile, uid));
        const todayLog = logs[selectedDateKey];
        if (todayLog) {
          await saveCloudDailyLog(uid, todayLog);
        }
        setSyncMessage('Google hisobi muvaffaqiyatli ulandi va sinxronlashtirildi.');
      }
    } catch (err) {
      setSyncMessage(err instanceof Error ? err.message : "Kirishda xatolik yuz berdi.");
    }
  };

  const handleGoogleSignOut = async () => {
    await signOutUser();
    setSyncMessage("Bulut hisobidan chiqildi. Ma'lumotlar qurilmada saqlanmoqda.");
  };

  const handleForceCloudSync = async () => {
    if (!cloudUid) return;
    setSyncMessage('Sinxronlanmoqda...');
    try {
      await saveCloudUserProfile(cloudUid, profile);
      const keys = Object.keys(logs).slice(-7);
      for (const k of keys) {
        await saveCloudDailyLog(cloudUid, logs[k]);
      }
      setSyncMessage("Barcha ma'lumotlar bulutga muvaffaqiyatli saqlandi.");
    } catch (err) {
      setSyncMessage(err instanceof Error ? err.message : 'Sinxronizatsiya xatoligi');
    }
  };

  const handleImportLogs = (
    importedProfile: Partial<UserProfile>,
    importedLogs: Record<string, DailyLog>,
  ) => {
    if (importedProfile.displayName || importedProfile.goals || importedProfile.theme) {
      handleUpdateProfile({
        ...profile,
        ...importedProfile,
        goals: { ...profile.goals, ...(importedProfile.goals || {}) },
      });
    }
    const merged: Record<string, DailyLog> = { ...logs };
    for (const [k, v] of Object.entries(importedLogs)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k)) {
        merged[k] = sanitizeDailyLogForStorage(v, cloudUid || 'local-user');
      }
    }
    setLogs(merged);
  };

  if (profile.lockEnabled && !isUnlocked) {
    return (
      <LockScreen
        displayName={profile.displayName}
        expectedHash={profile.lockHash}
        onUnlock={() => setIsUnlocked(true)}
      />
    );
  }

  if (!entryMode) {
    return (
      <WelcomeScreen
        initialName={profile.displayName}
        onEnterWithName={handleEnterWithName}
        onEnterAsGuest={handleEnterAsGuest}
      />
    );
  }

  const ThemeIcon =
    profile.theme === 'dark' ? Moon : profile.theme === 'night' ? Sunset : Sun;
  const themeLabel =
    profile.theme === 'dark'
      ? "Qorong'u"
      : profile.theme === 'night'
        ? 'Tungi'
        : "Yorug'";

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col">
      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md px-4 lg:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Wordmark */}
        <button
          type="button"
          onClick={() => setActiveView('overview')}
          className="text-lg font-display font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 hover:text-[var(--accent)] transition-colors"
        >
          Mizan
        </button>

        {/* Zone 2: Single-line Nav Links */}
        <nav
          aria-label="Asosiy navigatsiya"
          className="hidden md:flex items-center gap-4 lg:gap-6 text-sm font-medium text-[var(--text-secondary)]"
        >
          {(
            [
              { id: 'overview', label: 'Asosiy' },
              { id: 'jadval', label: 'Dars jadvali' },
              { id: 'quron', label: "Qur'on vaqti" },
              { id: 'statistika', label: 'Statistika' },
              { id: 'maslahatchi', label: 'AI Maslahatchi' },
              { id: 'sozlamalar', label: 'Sozlamalar' },
            ] as { id: NavViewId; label: string }[]
          ).map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => setActiveView(link.id)}
              className={`whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
                activeView === link.id
                  ? 'border-[var(--accent)] text-[var(--text-primary)] font-semibold'
                  : 'border-transparent hover:text-[var(--text-primary)]'
              }`}
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={cycleTheme}
            aria-label={`Mavzuni o'zgartirish: hozir ${themeLabel}`}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <ThemeIcon className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            <span>{themeLabel}</span>
          </button>
        </div>
      </header>

      {/* Main Workspace Container */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto flex flex-col lg:flex-row">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:flex-col lg:w-64 xl:w-72 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 justify-between gap-4">
          <div className="space-y-4">
            {/* Date Picker */}
            <div className="space-y-1.5 px-1">
              <label className="block text-xs font-medium text-[var(--text-muted)]">
                Tanlangan kun
                <input
                  type="date"
                  value={selectedDateKey}
                  onChange={(e) => {
                    if (e.target.value) setSelectedDateKey(e.target.value);
                  }}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-mono tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </label>
            </div>

            <nav aria-label="Bo'limlar" className="space-y-1">
              {NAV_SECTIONS.map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id;
                const secStat =
                  item.id in currentStats.sections
                    ? currentStats.sections[item.id as keyof typeof currentStats.sections]
                    : null;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveView(item.id)}
                    className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                      active
                        ? 'bg-[var(--bg-highlight)] text-[var(--accent-text)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {secStat && (
                      <span className="text-xs font-mono tabular-nums text-[var(--text-muted)] shrink-0">
                        {secStat.percent}%
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* User Quick Footer in Sidebar */}
          <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
            <div className="flex items-center justify-between gap-2 px-2">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  {profile.displayName}
                </div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">
                  {cloudUser
                    ? 'Bulut bilan sinxron'
                    : entryMode === 'guest'
                      ? 'Mehmon rejimi'
                      : 'Lokal saqlash'}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {profile.lockEnabled && (
                  <button
                    type="button"
                    onClick={() => setIsUnlocked(false)}
                    aria-label="Ilovani qulflash"
                    className="w-9 h-9 rounded-lg border border-[var(--border-subtle)] flex items-center justify-center hover:border-[var(--accent)]"
                  >
                    <Lock className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setEntryMode(null)}
                  aria-label="Kirish ekraniga qaytish"
                  title="Ismni o'zgartirish yoki chiqish"
                  className="w-9 h-9 rounded-lg border border-[var(--border-subtle)] flex items-center justify-center hover:border-[var(--accent)]"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Mobile Section Scroller */}
        <div className="lg:hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 overflow-x-auto flex items-center gap-1.5">
          {NAV_SECTIONS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 min-h-[40px] transition-colors ${
                  active
                    ? 'bg-[var(--bg-highlight)] text-[var(--accent-text)] font-semibold'
                    : 'text-[var(--text-secondary)] bg-[var(--bg-canvas)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-10 min-w-0">
          {activeView === 'overview' && (
            <OverviewDashboard
              displayName={profile.displayName}
              selectedDateKey={selectedDateKey}
              onSelectDateKey={setSelectedDateKey}
              currentLog={currentLog}
              allLogs={logs}
              goals={profile.goals}
              stats={currentStats}
              prayerTimes={prayerTimes}
              cityId={prayerCityId}
              schedule={schedule}
              onNavigate={setActiveView}
            />
          )}

          {activeView === 'jadval' && (
            <DarsJadvaliSection
              schedule={schedule}
              selectedDateKey={selectedDateKey}
              onChange={setSchedule}
              onReset={() => setSchedule(DEFAULT_WEEKLY_SCHEDULE)}
            />
          )}

          {activeView === 'namoz' && (
            <NamozSection
              data={currentLog.namoz}
              stat={currentStats.sections.namoz}
              prayerTimes={prayerTimes}
              cityId={prayerCityId}
              asrSchool={asrSchool}
              customOverrides={customPrayerTimes}
              onChangeCity={setPrayerCityId}
              onChangeSchool={setAsrSchool}
              onChangeOverrides={setCustomPrayerTimes}
              onChange={(namoz) => updateCurrentLog((prev) => ({ ...prev, namoz }))}
            />
          )}

          {activeView === 'quron' && (
            <QuronSection
              data={currentLog.quron}
              stat={currentStats.sections.quron}
              targetMinutes={profile.goals.quronMinutesTarget}
              onChange={(quron) => updateCurrentLog((prev) => ({ ...prev, quron }))}
            />
          )}

          {activeView === 'uyqu' && (
            <UyquSection
              data={currentLog.uyqu}
              stat={currentStats.sections.uyqu}
              targetHours={profile.goals.uyquHoursTarget}
              onChange={(uyqu) => updateCurrentLog((prev) => ({ ...prev, uyqu }))}
            />
          )}

          {activeView === 'amallar' && (
            <AmallarSection
              data={currentLog.amallar}
              stat={currentStats.sections.amallar}
              onChange={(amallar) => updateCurrentLog((prev) => ({ ...prev, amallar }))}
            />
          )}

          {activeView === 'vazifalar' && (
            <VazifalarSection
              tasks={currentLog.vazifalar}
              stat={currentStats.sections.vazifalar}
              onChange={(vazifalar) => updateCurrentLog((prev) => ({ ...prev, vazifalar }))}
            />
          )}

          {activeView === 'odamiylik' && (
            <OdamiylikSection
              data={currentLog.odamiylik}
              stat={currentStats.sections.odamiylik}
              onChange={(odamiylik) => updateCurrentLog((prev) => ({ ...prev, odamiylik }))}
            />
          )}

          {activeView === 'kitob' && (
            <KitobSection
              data={currentLog.kitob}
              stat={currentStats.sections.kitob}
              targetPages={profile.goals.kitobPagesTarget}
              onChange={(kitob) => updateCurrentLog((prev) => ({ ...prev, kitob }))}
            />
          )}

          {activeView === 'tahlil' && (
            <TahlilSection
              data={currentLog.tahlil}
              stat={currentStats.sections.tahlil}
              onChange={(tahlil) => updateCurrentLog((prev) => ({ ...prev, tahlil }))}
            />
          )}

          {activeView === 'sportlar' && (
            <SportlarSection
              data={currentLog.sportlar}
              stat={currentStats.sections.sportlar}
              targetMinutes={profile.goals.sportMinutesTarget}
              onChange={(sportlar) => updateCurrentLog((prev) => ({ ...prev, sportlar }))}
            />
          )}

          {activeView === 'statistika' && (
            <StatisticsView
              selectedDateKey={selectedDateKey}
              currentStats={currentStats}
              allLogs={logs}
              goals={profile.goals}
              onNavigate={setActiveView}
            />
          )}

          {activeView === 'maslahatchi' && (
            <AiAssistantView displayName={profile.displayName} stats={currentStats} />
          )}

          {activeView === 'sozlamalar' && (
            <SettingsView
              profile={profile}
              logs={logs}
              cloudUser={cloudUser}
              syncMessage={syncMessage}
              isGuest={entryMode === 'guest'}
              onUpdateProfile={handleUpdateProfile}
              onImportLogs={handleImportLogs}
              onLockNow={() => setIsUnlocked(false)}
              onReturnToWelcome={() => setEntryMode(null)}
              onGoogleSignIn={handleGoogleSignIn}
              onGoogleSignOut={handleGoogleSignOut}
              onForceCloudSync={handleForceCloudSync}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar (Compact <= 60px) */}
      <nav
        aria-label="Mobil asosiy menyu"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md grid grid-cols-5 items-center"
      >
        {(
          [
            { id: 'overview', label: 'Asosiy', icon: LayoutDashboard },
            { id: 'namoz', label: 'Namoz', icon: Sun },
            { id: 'quron', label: "Qur'on", icon: Clock },
            { id: 'maslahatchi', label: 'AI', icon: Bot },
            { id: 'sozlamalar', label: 'Sozlama', icon: Settings },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveView(tab.id)}
              className={`flex flex-col items-center justify-center gap-0.5 h-full ${
                active ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text-muted)]'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="text-[10px] leading-none">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
