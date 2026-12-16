export type ThemeMode = 'light' | 'dark' | 'night';

export type TrackerSectionKey =
  | 'namoz'
  | 'quron'
  | 'uyqu'
  | 'amallar'
  | 'vazifalar'
  | 'odamiylik'
  | 'kitob'
  | 'tahlil'
  | 'sportlar';

export type NavViewId =
  | 'overview'
  | TrackerSectionKey
  | 'jadval'
  | 'english'
  | 'statistika'
  | 'maslahatchi'
  | 'sozlamalar';

export interface UserGoals {
  namozTarget: number;
  uyquHoursTarget: number;
  quronMinutesTarget: number;
  kitobPagesTarget: number;
  sportMinutesTarget: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  theme: ThemeMode;
  lockEnabled: boolean;
  lockHash: string;
  strictPrivacy?: boolean;
  goals: UserGoals;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface NamozLog {
  bomdod: boolean;
  peshin: boolean;
  asr: boolean;
  shom: boolean;
  xufton: boolean;
  tahajjud: boolean;
  vitr: boolean;
  sunnatCompleted: number;
}

export interface UyquLog {
  bedTime: string;
  wakeTime: string;
  durationMinutes: number;
  quality: number; // 0-5
  napMinutes: number;
}

export interface AmallarLog {
  zikrCount: number;
  salovatCount: number;
  istigforCount: number;
  sadaqaDone: boolean;
  parentsCareDone: boolean;
  customDeeds: string[];
}

export type TaskPriority = 'muhim' | 'orta' | 'oddiy';

export interface TaskItem {
  id: string;
  title: string;
  done: boolean;
  priority: TaskPriority;
  timeSlot: string;
}

export interface OdamiylikLog {
  patience: boolean;
  kindness: boolean;
  honesty: boolean;
  helpOthers: boolean;
  gratitude: boolean;
  note: string;
  sunnatsCompleted?: string[];
}

export interface KitobLog {
  bookTitle: string;
  pagesRead: number;
  minutesRead: number;
  notes: string;
}

export interface TahlilLog {
  mood: number; // 0-5
  bestDeed: string;
  toImprove: string;
  gratitudeNote: string;
}

export type SportIntensity = 'yengil' | 'orta' | 'yuqori';

export interface SportlarLog {
  activity: string;
  minutes: number;
  steps: number;
  intensity: SportIntensity;
}

export interface QuronLog {
  surah: string;
  juz: number;
  pages: number;
  minutes: number;
  ayahRange: string;
}

export interface DailyLog {
  ownerId: string;
  dateKey: string;
  namoz: NamozLog;
  uyqu: UyquLog;
  amallar: AmallarLog;
  vazifalar: TaskItem[];
  odamiylik: OdamiylikLog;
  kitob: KitobLog;
  tahlil: TahlilLog;
  sportlar: SportlarLog;
  quron: QuronLog;
  updatedAt?: unknown;
}

export interface SectionStat {
  key: TrackerSectionKey;
  title: string;
  percent: number;
  summary: string;
  detail: string;
  completed: boolean;
}

export interface DailySummaryStats {
  dateKey: string;
  overallPercent: number;
  completedSections: number;
  sections: Record<TrackerSectionKey, SectionStat>;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}
