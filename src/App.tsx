import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  CalendarDays,
  Clock,
  Dumbbell,
  HeartHandshake,
  Languages,
  LayoutDashboard,
  ListTodo,
  Lock,
  LogOut,
  Menu,
  Moon,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Sunset,
  UserCheck,
  X,
} from 'lucide-react';
import { AiAssistantView } from './components/AiAssistantView';
import { AntiScreenshotGuard } from './components/AntiScreenshotGuard';
import { clearLockAttemptState, LockScreen } from './components/LockScreen';
import { OverviewDashboard } from './components/OverviewDashboard';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { AmallarSection } from './components/sections/AmallarSection';
import { DarsJadvaliSection } from './components/sections/DarsJadvaliSection';
import { EnglishVocabularySection } from './components/sections/EnglishVocabularySection';
import { KitobSection } from './components/sections/KitobSection';
import { NamozSection } from './components/sections/NamozSection';
import { OdamiylikSection } from './components/sections/OdamiylikSection';
import { QuronSection } from './components/sections/QuronSection';
import { SportlarSection } from './components/sections/SportlarSection';
import { TahlilSection } from './components/sections/TahlilSection';
import { UyquSection } from './components/sections/UyquSection';
import { VazifalarSection } from './components/sections/VazifalarSection';
import { SettingsView } from './components/SettingsView';
import { SleepModeOverlay } from './components/SleepModeOverlay';
import { StatisticsView } from './components/StatisticsView';
import { WelcomeScreen } from './components/WelcomeScreen';
import {
  getDefaultScheduleForGrade,
  SCHEDULES_BY_GRADE,
  type GradeClassId,
  type ScheduleSlot,
} from './data/defaultSchedule';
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
  getSeasonalSleepSchedule,
  getSeasonInfo,
  isSleepModeWindow,
  SLEEP_TEMP_ACCESS_MS,
} from './utils/sleepMode';
import {
  calculateDailyStats,
  createDefaultProfile,
  createEmptyDailyLog,
  getTodayDateKey,
  isViewAllowedForMode,
  sanitizeDailyLogForStorage,
  sanitizeProfileForStorage,
} from './utils/trackerLogic';

const LS_PROFILE_KEY = 'mizan_profile_v1';
const LS_LOGS_KEY = 'mizan_logs_v1';
const LS_SCHEDULE_KEY = 'mizan_schedule_v1';
const LS_SCHEDULE_GRADE_KEY = 'mizan_schedule_grade_v1';
const LS_SCHEDULES_MAP_KEY = 'mizan_schedules_by_grade_v1';
const LS_CITY_KEY = 'mizan_prayer_city_v1';
const LS_SCHOOL_KEY = 'mizan_asr_school_v1';
const LS_OVERRIDES_KEY = 'mizan_prayer_overrides_v1';
const LS_ENTRY_MODE_KEY = 'mizan_entry_mode_v1';
const LS_SIDEBAR_COLLAPSED_KEY = 'mizan_sidebar_collapsed_v1';
const LS_SLEEP_OVERRIDE_UNTIL_KEY = 'mizan_sleep_override_until_v1';

type EntryMode = 'named' | 'guest' | null;

const NAV_SECTIONS: { id: NavViewId; label: string; shortLabel: string; icon: typeof Sun }[] = [
  { id: 'overview', label: "Umumiy ko'rinish", shortLabel: 'Asosiy', icon: LayoutDashboard },
  { id: 'jadval', label: 'Dars jadvali', shortLabel: 'Jadval', icon: CalendarDays },
  { id: 'english', label: 'English vocabulary', shortLabel: 'English', icon: Languages },
  { id: 'namoz', label: '1. Namoz', shortLabel: 'Namoz', icon: Sun },
  { id: 'uyqu', label: '2. Uyqu', shortLabel: 'Uyqu', icon: Moon },
  { id: 'amallar', label: '3. Amallar', shortLabel: 'Amallar', icon: Sparkles },
  { id: 'vazifalar', label: '4. Vazifalarim', shortLabel: 'Vazifa', icon: ListTodo },
  { id: 'odamiylik', label: '5. Odamiylik', shortLabel: 'Odob', icon: HeartHandshake },
  { id: 'kitob', label: "6. Kitob o'qish", shortLabel: 'Kitob', icon: BookOpen },
  { id: 'tahlil', label: "7. O'zini tahlil", shortLabel: 'Tahlil', icon: UserCheck },
  { id: 'sportlar', label: '8. Sportlar', shortLabel: 'Sport', icon: Dumbbell },
  { id: 'quron', label: "Qur'on vaqti", shortLabel: "Qur'on", icon: Clock },
  { id: 'statistika', label: 'Statistika', shortLabel: 'Stat', icon: BarChart3 },
  { id: 'maslahatchi', label: 'AI Maslahatchi', shortLabel: 'AI', icon: Bot },
  { id: 'sozlamalar', label: 'Sozlamalar', shortLabel: 'Sozlama', icon: Settings },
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

function loadInitialGrade(): GradeClassId {
  try {
    const raw = localStorage.getItem(LS_SCHEDULE_GRADE_KEY);
    if (raw === '5-sinf' || raw === '8-sinf' || raw === '10-sinf') {
      return raw;
    }
  } catch {
    // ignore
  }
  return '8-sinf';
}

function loadInitialSchedulesByGrade(): Record<GradeClassId, ScheduleSlot[]> {
  const base: Record<GradeClassId, ScheduleSlot[]> = {
    '5-sinf': SCHEDULES_BY_GRADE['5-sinf'],
    '8-sinf': SCHEDULES_BY_GRADE['8-sinf'],
    '10-sinf': SCHEDULES_BY_GRADE['10-sinf'],
  };
  try {
    const rawMap = localStorage.getItem(LS_SCHEDULES_MAP_KEY);
    if (rawMap) {
      const parsed = JSON.parse(rawMap) as Partial<Record<GradeClassId, ScheduleSlot[]>>;
      if (Array.isArray(parsed['5-sinf']) && parsed['5-sinf'].length === 8) {
        base['5-sinf'] = parsed['5-sinf'];
      }
      if (Array.isArray(parsed['8-sinf']) && parsed['8-sinf'].length === 8) {
        base['8-sinf'] = parsed['8-sinf'];
      }
      if (Array.isArray(parsed['10-sinf']) && parsed['10-sinf'].length === 7) {
        base['10-sinf'] = parsed['10-sinf'];
      }
      return base;
    }
    const legacyRaw = localStorage.getItem(LS_SCHEDULE_KEY);
    if (legacyRaw) {
      const parsedLegacy = JSON.parse(legacyRaw) as ScheduleSlot[];
      if (Array.isArray(parsedLegacy) && parsedLegacy.length === 8) {
        base['8-sinf'] = parsedLegacy;
      }
    }
  } catch {
    // ignore storage errors
  }
  return base;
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
        return 'named';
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

function loadInitialSidebarCollapsed(): boolean {
  try {
    return localStorage.getItem(LS_SIDEBAR_COLLAPSED_KEY) === '1';
  } catch {
    return false;
  }
}

function loadInitialSleepOverrideUntil(): number {
  try {
    const raw = Number(localStorage.getItem(LS_SLEEP_OVERRIDE_UNTIL_KEY) || 0);
    return Number.isFinite(raw) ? raw : 0;
  } catch {
    return 0;
  }
}

interface AlertBanner {
  id: string;
  type: 'prayer' | 'sleep';
  title: string;
  body: string;
  prayerKey?: 'bomdod' | 'peshin' | 'asr' | 'shom' | 'xufton';
}

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(() => loadInitialProfile());
  const [entryMode, setEntryMode] = useState<EntryMode>(() => loadInitialEntryMode());
  const [logs, setLogs] = useState<Record<string, DailyLog>>(() => loadInitialLogs());
  const [scheduleGrade, setScheduleGrade] = useState<GradeClassId>(() => loadInitialGrade());
  const [schedulesByGrade, setSchedulesByGrade] = useState<Record<GradeClassId, ScheduleSlot[]>>(() =>
    loadInitialSchedulesByGrade(),
  );
  const schedule = schedulesByGrade[scheduleGrade] ?? getDefaultScheduleForGrade(scheduleGrade);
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
  const [draftAiPrompt, setDraftAiPrompt] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() =>
    loadInitialSidebarCollapsed(),
  );

  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    const initial = loadInitialProfile();
    return !initial.lockEnabled;
  });

  // Sleep Mode & Notifications
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [sleepOverrideUntil, setSleepOverrideUntil] = useState<number>(() =>
    loadInitialSleepOverrideUntil(),
  );
  const [previewSleepMode, setPreviewSleepMode] = useState(false);
  const [alertBanner, setAlertBanner] = useState<AlertBanner | null>(null);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'default',
  );

  const [cloudUser, setCloudUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const profileSyncTimer = useRef<number | null>(null);
  const logSyncTimers = useRef<Record<string, number>>({});

  const isGuest = entryMode === 'guest';
  const strictPrivacy = profile.strictPrivacy !== false;

  // Enforce guest view restrictions immediately if activeView is disallowed
  useEffect(() => {
    if (isGuest && !isViewAllowedForMode(activeView, true)) {
      setActiveView('overview');
    }
  }, [isGuest, activeView]);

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

  // Persist sidebar & sleep override state locally
  useEffect(() => {
    try {
      localStorage.setItem(LS_SIDEBAR_COLLAPSED_KEY, sidebarCollapsed ? '1' : '0');
    } catch {
      // ignore
    }
  }, [sidebarCollapsed]);

  useEffect(() => {
    try {
      if (sleepOverrideUntil > 0) {
        localStorage.setItem(LS_SLEEP_OVERRIDE_UNTIL_KEY, String(sleepOverrideUntil));
      } else {
        localStorage.removeItem(LS_SLEEP_OVERRIDE_UNTIL_KEY);
      }
    } catch {
      // ignore
    }
  }, [sleepOverrideUntil]);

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

  // Persist schedule grade & per-grade schedules locally
  useEffect(() => {
    try {
      localStorage.setItem(LS_SCHEDULE_GRADE_KEY, scheduleGrade);
      localStorage.setItem(LS_SCHEDULES_MAP_KEY, JSON.stringify(schedulesByGrade));
    } catch {
      // ignore quota
    }
  }, [scheduleGrade, schedulesByGrade]);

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

  // Prayer times for selected date & today's live notifications
  const prayerTimes = useMemo(
    () => calculatePrayerTimes(selectedDateKey, prayerCityId, asrSchool, customPrayerTimes),
    [selectedDateKey, prayerCityId, asrSchool, customPrayerTimes],
  );

  const todayDateKey = getTodayDateKey(new Date(nowTick));
  const todayPrayerTimes = useMemo(
    () => calculatePrayerTimes(todayDateKey, prayerCityId, asrSchool, customPrayerTimes),
    [todayDateKey, prayerCityId, asrSchool, customPrayerTimes],
  );

  const todaySleepWindow = useMemo(
    () => isSleepModeWindow(new Date(nowTick), todayPrayerTimes),
    [nowTick, todayPrayerTimes],
  );

  const todaySeasonInfo = useMemo(() => getSeasonInfo(todayDateKey), [todayDateKey]);

  const sendDesktopNotification = useCallback((title: string, body: string) => {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body,
          icon: '/pwa-192x192.png',
        });
      } catch {
        // ignore Web Notification errors in restricted frames
      }
    }
  }, []);

  // Clock ticker (1s when temporary sleep override countdown is running, otherwise 15s)
  const hasActiveSleepOverride = sleepOverrideUntil > nowTick;
  useEffect(() => {
    const intervalMs = hasActiveSleepOverride ? 1000 : 15000;
    const id = window.setInterval(() => {
      setNowTick(Date.now());
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [hasActiveSleepOverride]);

  // Automatic Prayer Time Notification & Bedtime Notification checks
  useEffect(() => {
    if (!entryMode || !isUnlocked) return;
    const now = new Date(nowTick);
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const prayers: {
      key: 'bomdod' | 'peshin' | 'asr' | 'shom' | 'xufton';
      label: string;
      time: string;
    }[] = [
      { key: 'bomdod', label: 'Bomdod', time: todayPrayerTimes.bomdod },
      { key: 'peshin', label: 'Peshin', time: todayPrayerTimes.peshin },
      { key: 'asr', label: 'Asr', time: todayPrayerTimes.asr },
      { key: 'shom', label: 'Shom', time: todayPrayerTimes.shom },
      { key: 'xufton', label: 'Xufton', time: todayPrayerTimes.xufton },
    ];

    for (const p of prayers) {
      if (p.time === hhmm) {
        const markKey = `mizan_notified_${todayDateKey}_${p.key}`;
        try {
          if (!localStorage.getItem(markKey)) {
            localStorage.setItem(markKey, '1');
            const title = `Namoz vaqti kirdi: ${p.label} (${p.time})`;
            const body = "Ishlaringizni bir oz chetga surib, namozingizni o'z vaqtida ado eting.";
            setAlertBanner({ id: markKey, type: 'prayer', title, body, prayerKey: p.key });
            sendDesktopNotification(title, body);
          }
        } catch {
          // ignore
        }
      }
    }

    if (todaySleepWindow.inSleepWindow) {
      const sleepMarkKey = `mizan_sleep_notified_${todayDateKey}`;
      try {
        if (!localStorage.getItem(sleepMarkKey)) {
          localStorage.setItem(sleepMarkKey, '1');
          const title = `Uxlash vaqti bo'ldi (${todaySleepWindow.bedTriggerTime})`;
          const body = `${todaySeasonInfo.label}: Xuftondan (${todayPrayerTimes.xufton}) 2 soat o'tdi. Ilova uyqu rejimiga o'tmoqda.`;
          setAlertBanner({ id: sleepMarkKey, type: 'sleep', title, body });
          sendDesktopNotification(title, body);
        }
      } catch {
        // ignore
      }
    }
  }, [
    entryMode,
    isUnlocked,
    nowTick,
    todayDateKey,
    todayPrayerTimes,
    todaySleepWindow,
    todaySeasonInfo,
    sendDesktopNotification,
  ]);

  // Auth listener (only syncs when strictPrivacy is explicitly disabled)
  useEffect(() => {
    if (strictPrivacy) return;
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
  }, [strictPrivacy]);

  // Firestore real-time listeners (strictly gated on !strictPrivacy && authReady && cloudUser?.uid)
  const cloudUid = !strictPrivacy ? (cloudUser?.uid ?? null) : null;
  useEffect(() => {
    if (strictPrivacy || !authReady || !cloudUid) return;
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
  }, [strictPrivacy, authReady, cloudUid]);

  const scheduleCloudProfileSave = useCallback(
    (nextProfile: UserProfile) => {
      if (strictPrivacy || !cloudUid) return;
      if (profileSyncTimer.current) {
        window.clearTimeout(profileSyncTimer.current);
      }
      profileSyncTimer.current = window.setTimeout(() => {
        saveCloudUserProfile(cloudUid, nextProfile).catch((err) => {
          setSyncMessage(err instanceof Error ? err.message : 'Sinxronizatsiya xatoligi');
        });
      }, 900);
    },
    [strictPrivacy, cloudUid],
  );

  const scheduleCloudLogSave = useCallback(
    (nextLog: DailyLog) => {
      if (strictPrivacy || !cloudUid) return;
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
    [strictPrivacy, cloudUid],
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

  const handleEnterWithName = (name: string, passwordHash?: string) => {
    const clean = sanitizeProfileForStorage(
      {
        ...profile,
        displayName: name,
        ...(passwordHash ? { lockEnabled: true, lockHash: passwordHash } : {}),
      },
      cloudUid || 'local-user',
    );
    setProfile(clean);
    setEntryMode('named');
    setIsUnlocked(true);
    scheduleCloudProfileSave(clean);
  };

  const handleEnterAsGuest = () => {
    const clean = sanitizeProfileForStorage(
      { ...profile, displayName: 'Mehmon' },
      'local-user',
    );
    setProfile(clean);
    setEntryMode('guest');
    setActiveView('overview');
  };

  const handleClearAllLocalData = () => {
    clearLockAttemptState();
    try {
      localStorage.removeItem(LS_PROFILE_KEY);
      localStorage.removeItem(LS_LOGS_KEY);
      localStorage.removeItem(LS_SCHEDULE_KEY);
      localStorage.removeItem(LS_SCHEDULE_GRADE_KEY);
      localStorage.removeItem(LS_SCHEDULES_MAP_KEY);
      localStorage.removeItem(LS_CITY_KEY);
      localStorage.removeItem(LS_SCHOOL_KEY);
      localStorage.removeItem(LS_OVERRIDES_KEY);
      localStorage.removeItem(LS_ENTRY_MODE_KEY);
      localStorage.removeItem(LS_SLEEP_OVERRIDE_UNTIL_KEY);
      localStorage.removeItem('mizan_hifz_prefs_v1');
      localStorage.removeItem('mizan_weekend_plans_v1');
      localStorage.removeItem('mizan_home_guest_plans_v1');
      localStorage.removeItem('mizan_book_reader_progress_v1');
      localStorage.removeItem('mizan_english_vocab_state_v1');
    } catch {
      // ignore storage errors
    }
    setProfile(createDefaultProfile('local-user', 'Foydalanuvchi'));
    setLogs({});
    setScheduleGrade('8-sinf');
    setSchedulesByGrade({
      '5-sinf': SCHEDULES_BY_GRADE['5-sinf'],
      '8-sinf': SCHEDULES_BY_GRADE['8-sinf'],
      '10-sinf': SCHEDULES_BY_GRADE['10-sinf'],
    });
    setPrayerCityId('toshkent');
    setAsrSchool('hanafi');
    setCustomPrayerTimes({});
    setSleepOverrideUntil(0);
    setPreviewSleepMode(false);
    setIsUnlocked(true);
    setEntryMode(null);
    setActiveView('overview');
  };

  const createSeasonalEmptyLog = useCallback(
    (dateKey: string): DailyLog => {
      const base = createEmptyDailyLog(dateKey, cloudUid || 'local-user');
      const seasonal = getSeasonalSleepSchedule(dateKey, prayerTimes);
      return {
        ...base,
        uyqu: {
          ...base.uyqu,
          bedTime: seasonal.bedTime,
          wakeTime: seasonal.wakeTime,
          durationMinutes: seasonal.durationMinutes,
        },
      };
    },
    [cloudUid, prayerTimes],
  );

  const currentLog = useMemo(() => {
    return logs[selectedDateKey] ?? createSeasonalEmptyLog(selectedDateKey);
  }, [logs, selectedDateKey, createSeasonalEmptyLog]);

  const updateCurrentLog = (updater: (prev: DailyLog) => DailyLog) => {
    const existing = logs[selectedDateKey] ?? createSeasonalEmptyLog(selectedDateKey);
    const updated = sanitizeDailyLogForStorage(updater(existing), cloudUid || 'local-user');
    setLogs((prev) => ({
      ...prev,
      [selectedDateKey]: updated,
    }));
    scheduleCloudLogSave(updated);
  };

  const handleImportLogs = (
    importedProfile: Partial<UserProfile>,
    importedLogs: Record<string, DailyLog>,
  ) => {
    const uid = cloudUid || 'local-user';
    const nextLogs: Record<string, DailyLog> = { ...logs };
    for (const [k, v] of Object.entries(importedLogs)) {
      const clean = sanitizeDailyLogForStorage(v, uid);
      nextLogs[k] = clean;
      scheduleCloudLogSave(clean);
    }
    setLogs(nextLogs);

    if (importedProfile.displayName || importedProfile.goals || importedProfile.theme) {
      const nextProf = sanitizeProfileForStorage(
        {
          ...profile,
          ...importedProfile,
          lockEnabled: profile.lockEnabled,
          lockHash: profile.lockHash,
        },
        uid,
      );
      handleUpdateProfile(nextProf);
    }
  };

  const handleEnableNotifications = async () => {
    if (typeof Notification === 'undefined') {
      setAlertBanner({
        id: `n_${Date.now()}`,
        type: 'prayer',
        title: "Ilova ichidagi bildirishnomalar faol",
        body: "Namoz vaqtlari kirganda yuqori panelda avtomatik eslatma ko'rsatiladi.",
      });
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setNotifPermission(perm);
      if (perm === 'granted') {
        sendDesktopNotification(
          'Mizan bildirishnomalari yoqildi',
          'Endi har bir namoz vaqti va uxlash soati avtomatik eslatiladi.',
        );
      }
    } catch {
      // ignore
    }
  };

  const handleTestPrayerNotification = () => {
    const title = `Namoz vaqti eslatmasi · ${todayPrayerTimes.asr} (Asr)`;
    const body = "Namoz vaqti kirganda sizga xuddi shunday avtomatik bildirishnoma yuboriladi.";
    setAlertBanner({
      id: `test_${Date.now()}`,
      type: 'prayer',
      title,
      body,
      prayerKey: 'asr',
    });
    sendDesktopNotification(title, body);
  };

  const handleGoogleSignIn = async () => {
    if (strictPrivacy) {
      setSyncMessage("Bulut sinxronizatsiyasi uchun avval O'ta maxfiy rejimni o'chiring.");
      return;
    }
    try {
      setSyncMessage(null);
      await signInWithGoogle();
    } catch (err) {
      setSyncMessage(err instanceof Error ? err.message : 'Google bilan kirishda xatolik');
    }
  };

  const handleGoogleSignOut = async () => {
    try {
      await signOutUser();
      setSyncMessage('Bulut hisobidan chiqildi. Lokal saqlash faol.');
    } catch (err) {
      setSyncMessage(err instanceof Error ? err.message : 'Chiqishda xatolik');
    }
  };

  const handleForceCloudSync = async () => {
    if (strictPrivacy || !cloudUid) return;
    try {
      await saveCloudUserProfile(cloudUid, profile);
      const entries = Object.values(logs);
      for (const item of entries) {
        await saveCloudDailyLog(cloudUid, item);
      }
      setSyncMessage(`${entries.length} ta kunlik yozuv bulutga sinxronlandi.`);
    } catch (err) {
      setSyncMessage(err instanceof Error ? err.message : 'Sinxronizatsiyada xatolik');
    }
  };

  const currentStats = useMemo(
    () => calculateDailyStats(currentLog, profile.goals),
    [currentLog, profile.goals],
  );

  const cycleTheme = () => {
    const order: ThemeMode[] = ['light', 'dark', 'night'];
    const idx = order.indexOf(profile.theme);
    const next = order[(idx + 1) % order.length];
    handleUpdateProfile({ ...profile, theme: next });
  };

  const visibleNavSections = useMemo(
    () => NAV_SECTIONS.filter((item) => isViewAllowedForMode(item.id, isGuest)),
    [isGuest],
  );

  const visibleTopLinks: { id: NavViewId; label: string }[] = useMemo(
    () =>
      isGuest
        ? [
            { id: 'overview', label: 'Asosiy' },
            { id: 'statistika', label: 'Statistika' },
            { id: 'maslahatchi', label: 'AI Maslahatchi' },
            { id: 'sozlamalar', label: 'Sozlamalar' },
          ]
        : [
            { id: 'overview', label: 'Asosiy' },
            { id: 'jadval', label: 'Dars jadvali' },
            { id: 'english', label: 'English' },
            { id: 'quron', label: "Qur'on vaqti" },
            { id: 'statistika', label: 'Statistika' },
            { id: 'maslahatchi', label: 'AI Maslahatchi' },
            { id: 'sozlamalar', label: 'Sozlamalar' },
          ],
    [isGuest],
  );

  const visibleMobileTabs: { id: NavViewId; label: string; icon: typeof Sun }[] = useMemo(
    () =>
      isGuest
        ? [
            { id: 'overview', label: 'Asosiy', icon: LayoutDashboard },
            { id: 'namoz', label: 'Namoz', icon: Sun },
            { id: 'maslahatchi', label: 'AI', icon: Bot },
            { id: 'sozlamalar', label: 'Sozlama', icon: Settings },
          ]
        : [
            { id: 'overview', label: 'Asosiy', icon: LayoutDashboard },
            { id: 'namoz', label: 'Namoz', icon: Sun },
            { id: 'quron', label: "Qur'on", icon: Clock },
            { id: 'maslahatchi', label: 'AI', icon: Bot },
            { id: 'sozlamalar', label: 'Sozlama', icon: Settings },
          ],
    [isGuest],
  );

  if (profile.lockEnabled && !isUnlocked) {
    return (
      <LockScreen
        displayName={profile.displayName}
        expectedHash={profile.lockHash}
        onUnlock={() => setIsUnlocked(true)}
        onResetAllAndPassword={handleClearAllLocalData}
      />
    );
  }

  if (!entryMode) {
    return (
      <WelcomeScreen
        initialName={profile.displayName}
        hasExistingLock={profile.lockEnabled}
        onEnterWithName={handleEnterWithName}
        onEnterAsGuest={handleEnterAsGuest}
      />
    );
  }

  const sleepOverrideRemainingMs = Math.max(0, sleepOverrideUntil - nowTick);
  const sleepLocked =
    (previewSleepMode || todaySleepWindow.inSleepWindow) && sleepOverrideRemainingMs <= 0;

  if (sleepLocked) {
    return (
      <SleepModeOverlay
        displayName={profile.displayName}
        seasonInfo={todaySeasonInfo}
        xuftonTime={todayPrayerTimes.xufton}
        bedTriggerTime={todaySleepWindow.bedTriggerTime}
        onGrantTemporaryAccess={(reasonCategory) => {
          setPreviewSleepMode(false);
          const until = Date.now() + SLEEP_TEMP_ACCESS_MS;
          setNowTick(Date.now());
          setSleepOverrideUntil(until);
          if (reasonCategory === 'ai') setActiveView('maslahatchi');
          else if (reasonCategory === 'password') setActiveView('sozlamalar');
          else if (reasonCategory === 'deed') setActiveView('namoz');
        }}
      />
    );
  }

  const sleepOverrideRemainingSec = Math.ceil(sleepOverrideRemainingMs / 1000);
  const sleepOverrideBadge =
    sleepOverrideRemainingMs > 0
      ? `${String(Math.floor(sleepOverrideRemainingSec / 60)).padStart(2, '0')}:${String(
          sleepOverrideRemainingSec % 60,
        ).padStart(2, '0')}`
      : null;

  const ThemeIcon =
    profile.theme === 'dark' ? Moon : profile.theme === 'night' ? Sunset : Sun;
  const themeLabel =
    profile.theme === 'dark'
      ? "Qorong'u"
      : profile.theme === 'night'
        ? 'Tungi'
        : "Yorug'";

  return (
    <div className="protect-no-select min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col">
      <AntiScreenshotGuard active={Boolean(entryMode) && isUnlocked && !sleepLocked} />

      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md px-4 lg:px-6 flex items-center justify-between gap-4">
        {/* Zone 1: YouTube-style Sidebar Toggle + Wordmark */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setSidebarCollapsed((v) => !v)}
            aria-label={sidebarCollapsed ? 'Yon menyuni kengaytirish' : 'Yon menyuni qisqartirish'}
            aria-expanded={!sidebarCollapsed}
            title={sidebarCollapsed ? 'Menyuni kengaytirish' : 'Menyuni qisqartirish'}
            className="hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors"
          >
            <Menu className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setActiveView('overview')}
            className="text-lg font-display font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 hover:text-[var(--accent)] transition-colors"
          >
            Mizan
          </button>
        </div>

        {/* Zone 2: Single-line Nav Links */}
        <nav
          aria-label="Asosiy navigatsiya"
          className="hidden md:flex items-center gap-4 lg:gap-6 text-sm font-medium text-[var(--text-secondary)]"
        >
          {visibleTopLinks.map((link) => (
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

        {/* Zone 3: Sleep Timer, Install & Theme Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {sleepOverrideBadge && (
            <span
              title="Uyqu rejimigacha qolgan vaqt"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-mono font-semibold bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300 dark:border-amber-800"
            >
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{sleepOverrideBadge}</span>
            </span>
          )}
          <PWAInstallButton variant="header" />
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

      {/* Live Prayer / Sleep Notification Banner */}
      {alertBanner && (
        <div
          role="status"
          className="border-b border-[var(--border-highlight)] bg-[var(--bg-highlight)] px-4 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <Bell className="w-4 h-4 text-[var(--accent-text)] shrink-0" aria-hidden="true" />
            <div className="text-xs">
              <span className="font-bold text-[var(--accent-text)]">{alertBanner.title}</span>
              <span className="text-[var(--text-secondary)] ml-2">{alertBanner.body}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {alertBanner.prayerKey && (
              <button
                type="button"
                onClick={() => {
                  const pKey = alertBanner.prayerKey!;
                  updateCurrentLog((prev) => ({
                    ...prev,
                    namoz: { ...prev.namoz, [pKey]: true },
                  }));
                  setAlertBanner(null);
                  setActiveView('namoz');
                }}
                className="px-3 py-1 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] text-xs font-semibold hover:bg-[var(--accent-hover)]"
              >
                O'qildi deb belgilash
              </button>
            )}
            <button
              type="button"
              onClick={() => setAlertBanner(null)}
              aria-label="Bildirishnomani yopish"
              className="w-7 h-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-secondary)]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Workspace Container */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto flex flex-col lg:flex-row">
        {/* YouTube-style Expandable / Collapsible Desktop Sidebar */}
        <aside
          className={`hidden lg:flex lg:flex-col shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] justify-between gap-4 transition-all duration-200 ${
            sidebarCollapsed ? 'lg:w-[88px] p-2.5' : 'lg:w-64 xl:w-72 p-4'
          }`}
        >
          <div className="space-y-4">
            {/* Date Picker (Hidden when collapsed into mini rail) */}
            {!sidebarCollapsed && (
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
            )}

            <nav aria-label="Bo'limlar" className="space-y-1">
              {visibleNavSections.map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id;
                const secStat =
                  item.id in currentStats.sections
                    ? currentStats.sections[item.id as keyof typeof currentStats.sections]
                    : null;

                if (sidebarCollapsed) {
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={item.label}
                      aria-label={item.label}
                      onClick={() => setActiveView(item.id)}
                      className={`w-full flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl transition-colors ${
                        active
                          ? 'bg-[var(--bg-highlight)] text-[var(--accent-text)] font-semibold'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span className="text-[10px] leading-tight truncate max-w-full">
                        {item.shortLabel}
                      </span>
                    </button>
                  );
                }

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
            <div
              className={`flex items-center ${
                sidebarCollapsed ? 'flex-col gap-2' : 'justify-between gap-2 px-2'
              }`}
            >
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    {profile.displayName}
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-[var(--text-muted)] truncate">
                    <ShieldCheck className="w-3 h-3 text-[var(--accent)] shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {strictPrivacy
                        ? isGuest
                          ? 'Mehmon · Maxfiy lokal'
                          : 'Oʻta maxfiy lokal'
                        : cloudUser
                          ? 'Bulut bilan sinxron'
                          : 'Lokal saqlash'}
                    </span>
                  </div>
                </div>
              )}
              <div className={`flex items-center gap-1.5 shrink-0 ${sidebarCollapsed ? 'flex-col' : ''}`}>
                <button
                  type="button"
                  onClick={() => {
                    if (profile.lockEnabled) {
                      setIsUnlocked(false);
                    } else {
                      setActiveView('sozlamalar');
                    }
                  }}
                  aria-label={profile.lockEnabled ? 'Ilovani qulflash' : "Parol qo'yish"}
                  title={profile.lockEnabled ? 'Ilovani qulflash' : "Parol qo'yish"}
                  className="w-9 h-9 rounded-lg border border-[var(--border-subtle)] flex items-center justify-center hover:border-[var(--accent)]"
                >
                  <Lock className="w-4 h-4" />
                </button>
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
          {visibleNavSections.map((item) => {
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
              isGuest={isGuest}
              selectedDateKey={selectedDateKey}
              onSelectDateKey={setSelectedDateKey}
              currentLog={currentLog}
              allLogs={logs}
              goals={profile.goals}
              stats={currentStats}
              prayerTimes={prayerTimes}
              cityId={prayerCityId}
              scheduleGrade={scheduleGrade}
              schedule={schedule}
              onNavigate={setActiveView}
              onRequestNamedEntry={() => setEntryMode(null)}
            />
          )}

          {activeView === 'jadval' && !isGuest && (
            <DarsJadvaliSection
              grade={scheduleGrade}
              schedule={schedule}
              selectedDateKey={selectedDateKey}
              onChangeGrade={setScheduleGrade}
              onChange={(nextSlots) =>
                setSchedulesByGrade((prev) => ({
                  ...prev,
                  [scheduleGrade]: nextSlots,
                }))
              }
              onReset={() =>
                setSchedulesByGrade((prev) => ({
                  ...prev,
                  [scheduleGrade]: getDefaultScheduleForGrade(scheduleGrade),
                }))
              }
            />
          )}

          {activeView === 'english' && !isGuest && <EnglishVocabularySection />}

          {activeView === 'namoz' && (
            <NamozSection
              data={currentLog.namoz}
              stat={currentStats.sections.namoz}
              prayerTimes={prayerTimes}
              cityId={prayerCityId}
              asrSchool={asrSchool}
              customOverrides={customPrayerTimes}
              notificationsEnabled={notifPermission === 'granted'}
              onEnableNotifications={handleEnableNotifications}
              onTestPrayerNotification={handleTestPrayerNotification}
              onChangeCity={setPrayerCityId}
              onChangeSchool={setAsrSchool}
              onChangeOverrides={setCustomPrayerTimes}
              onChange={(namoz) => updateCurrentLog((prev) => ({ ...prev, namoz }))}
            />
          )}

          {activeView === 'quron' && !isGuest && (
            <QuronSection
              data={currentLog.quron}
              stat={currentStats.sections.quron}
              targetMinutes={profile.goals.quronMinutesTarget}
              onChange={(quron) => updateCurrentLog((prev) => ({ ...prev, quron }))}
              onAskAiHifz={(prompt) => {
                setDraftAiPrompt(prompt);
                setActiveView('maslahatchi');
              }}
            />
          )}

          {activeView === 'uyqu' && (
            <UyquSection
              data={currentLog.uyqu}
              stat={currentStats.sections.uyqu}
              targetHours={profile.goals.uyquHoursTarget}
              selectedDateKey={selectedDateKey}
              prayerTimes={prayerTimes}
              onChange={(uyqu) => updateCurrentLog((prev) => ({ ...prev, uyqu }))}
              onPreviewSleepMode={() => {
                setSleepOverrideUntil(0);
                setPreviewSleepMode(true);
              }}
            />
          )}

          {activeView === 'amallar' && (
            <AmallarSection
              data={currentLog.amallar}
              stat={currentStats.sections.amallar}
              onChange={(amallar) => updateCurrentLog((prev) => ({ ...prev, amallar }))}
            />
          )}

          {activeView === 'vazifalar' && !isGuest && (
            <VazifalarSection
              tasks={currentLog.vazifalar}
              stat={currentStats.sections.vazifalar}
              onChange={(vazifalar) => updateCurrentLog((prev) => ({ ...prev, vazifalar }))}
            />
          )}

          {activeView === 'odamiylik' && !isGuest && (
            <OdamiylikSection
              data={currentLog.odamiylik}
              stat={currentStats.sections.odamiylik}
              onChange={(odamiylik) => updateCurrentLog((prev) => ({ ...prev, odamiylik }))}
            />
          )}

          {activeView === 'kitob' && !isGuest && (
            <KitobSection
              data={currentLog.kitob}
              stat={currentStats.sections.kitob}
              targetPages={profile.goals.kitobPagesTarget}
              onChange={(kitob) => updateCurrentLog((prev) => ({ ...prev, kitob }))}
            />
          )}

          {activeView === 'tahlil' && !isGuest && (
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
              isGuest={isGuest}
              currentStats={currentStats}
              allLogs={logs}
              goals={profile.goals}
              onNavigate={setActiveView}
            />
          )}

          {activeView === 'maslahatchi' && (
            <AiAssistantView
              displayName={profile.displayName}
              stats={currentStats}
              allLogs={logs}
              goals={profile.goals}
              selectedDateKey={selectedDateKey}
              prayerTimes={todayPrayerTimes}
              seasonInfo={todaySeasonInfo}
              isGuest={isGuest}
              draftPrompt={draftAiPrompt}
              onConsumeDraftPrompt={() => setDraftAiPrompt(null)}
            />
          )}

          {activeView === 'sozlamalar' && (
            <SettingsView
              profile={profile}
              logs={logs}
              cloudUser={cloudUser}
              syncMessage={syncMessage}
              isGuest={isGuest}
              onUpdateProfile={handleUpdateProfile}
              onImportLogs={handleImportLogs}
              onLockNow={() => setIsUnlocked(false)}
              onReturnToWelcome={() => setEntryMode(null)}
              onClearAllLocalData={handleClearAllLocalData}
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
        className={`md:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md grid ${
          visibleMobileTabs.length === 4 ? 'grid-cols-4' : 'grid-cols-5'
        } items-center`}
      >
        {visibleMobileTabs.map((tab) => {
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

      <OfflineIndicator />
    </div>
  );
}
