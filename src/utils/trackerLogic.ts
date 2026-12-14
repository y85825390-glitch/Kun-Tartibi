import type {
  DailyLog,
  DailySummaryStats,
  SectionStat,
  TrackerSectionKey,
  UserGoals,
  UserProfile,
} from '../types/tracker';

export const DEFAULT_GOALS: UserGoals = {
  namozTarget: 5,
  uyquHoursTarget: 7.5,
  quronMinutesTarget: 20,
  kitobPagesTarget: 20,
  sportMinutesTarget: 30,
};

export function createDefaultProfile(uid = 'local-user', displayName = 'Foydalanuvchi'): UserProfile {
  return {
    uid,
    displayName,
    theme: 'light',
    lockEnabled: false,
    lockHash: '',
    goals: { ...DEFAULT_GOALS },
  };
}

export function validateDisplayName(raw: string): {
  valid: boolean;
  cleaned: string;
  error?: string;
} {
  const cleaned = raw.replace(/\s+/g, ' ').trim().slice(0, 80);
  if (!cleaned) {
    return { valid: false, cleaned: '', error: "Iltimos, davom etish uchun ismingizni kiriting." };
  }
  if (cleaned.length < 2) {
    return {
      valid: false,
      cleaned,
      error: "Ism kamida 2 ta harfdan iborat bo'lishi kerak.",
    };
  }
  return { valid: true, cleaned };
}

export function getTodayDateKey(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getLastNDaysKeys(days: number, anchorDate: Date = new Date()): string[] {
  const keys: string[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(anchorDate);
    d.setDate(anchorDate.getDate() - i);
    keys.push(getTodayDateKey(d));
  }
  return keys;
}

const UZ_WEEKDAYS = [
  'Yakshanba',
  'Dushanba',
  'Seshanba',
  'Chorshanba',
  'Payshanba',
  'Juma',
  'Shanba',
];

const UZ_WEEKDAYS_SHORT = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];

const UZ_MONTHS_SHORT = [
  'yan',
  'fev',
  'mar',
  'apr',
  'may',
  'iyn',
  'iyl',
  'avg',
  'sen',
  'okt',
  'noy',
  'dek',
];

export function formatUzbekDate(dateKey: string): {
  weekday: string;
  shortWeekday: string;
  dayMonth: string;
  isToday: boolean;
} {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dateObj = new Date(y, (m || 1) - 1, d || 1);
  const idx = dateObj.getDay();
  return {
    weekday: UZ_WEEKDAYS[idx] ?? 'Kun',
    shortWeekday: UZ_WEEKDAYS_SHORT[idx] ?? 'Kun',
    dayMonth: `${d}-${UZ_MONTHS_SHORT[(m || 1) - 1] ?? 'oy'}`,
    isToday: dateKey === getTodayDateKey(),
  };
}

export function createEmptyDailyLog(dateKey: string, ownerId = 'local-user'): DailyLog {
  return {
    ownerId,
    dateKey,
    namoz: {
      bomdod: false,
      peshin: false,
      asr: false,
      shom: false,
      xufton: false,
      tahajjud: false,
      vitr: false,
      sunnatCompleted: 0,
    },
    uyqu: {
      bedTime: '22:30',
      wakeTime: '05:30',
      durationMinutes: 0,
      quality: 0,
      napMinutes: 0,
    },
    amallar: {
      zikrCount: 0,
      salovatCount: 0,
      istigforCount: 0,
      sadaqaDone: false,
      parentsCareDone: false,
      customDeeds: [],
    },
    vazifalar: [],
    odamiylik: {
      patience: false,
      kindness: false,
      honesty: false,
      helpOthers: false,
      gratitude: false,
      note: '',
    },
    kitob: {
      bookTitle: '',
      pagesRead: 0,
      minutesRead: 0,
      notes: '',
    },
    tahlil: {
      mood: 0,
      bestDeed: '',
      toImprove: '',
      gratitudeNote: '',
    },
    sportlar: {
      activity: 'Piyoda yurish',
      minutes: 0,
      steps: 0,
      intensity: 'orta',
    },
    quron: {
      surah: '',
      juz: 0,
      pages: 0,
      minutes: 0,
      ayahRange: '',
    },
  };
}

export function calculateSleepMinutes(bedTime: string, wakeTime: string): number {
  const bedMatch = /^(\d{1,2}):(\d{2})$/.exec(bedTime.trim());
  const wakeMatch = /^(\d{1,2}):(\d{2})$/.exec(wakeTime.trim());
  if (!bedMatch || !wakeMatch) return 0;

  const bedH = Number(bedMatch[1]);
  const bedM = Number(bedMatch[2]);
  const wakeH = Number(wakeMatch[1]);
  const wakeM = Number(wakeMatch[2]);

  if (bedH > 23 || bedM > 59 || wakeH > 23 || wakeM > 59) return 0;

  const bedTotal = bedH * 60 + bedM;
  const wakeTotal = wakeH * 60 + wakeM;

  let diff = wakeTotal - bedTotal;
  if (diff <= 0) {
    diff += 24 * 60;
  }
  return clampInt(diff, 0, 1440);
}

export function formatMinutesAsHours(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0) return `${m} daq`;
  if (m === 0) return `${h} soat`;
  return `${h} soat ${m} daq`;
}

function clampInt(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, Math.round(val)));
}

function clampPercent(val: number): number {
  return Math.min(100, Math.max(0, Math.round(val)));
}

export function calculateDailyStats(log: DailyLog, goals: UserGoals = DEFAULT_GOALS): DailySummaryStats {
  // 1. Namoz (5 fard prayers)
  const fardDone = [
    log.namoz.bomdod,
    log.namoz.peshin,
    log.namoz.asr,
    log.namoz.shom,
    log.namoz.xufton,
  ].filter(Boolean).length;
  const namozTarget = Math.max(1, goals.namozTarget || 5);
  const namozPercent = clampPercent((fardDone / namozTarget) * 100);

  // 2. Qur'on vaqti
  const quronTarget = Math.max(5, goals.quronMinutesTarget || 20);
  const quronPercent = clampPercent((log.quron.minutes / quronTarget) * 100);

  // 3. Uyqu
  const sleepTargetMins = Math.max(240, Math.round((goals.uyquHoursTarget || 7.5) * 60));
  const sleepPercent =
    log.uyqu.durationMinutes > 0
      ? clampPercent(Math.min(1, log.uyqu.durationMinutes / sleepTargetMins) * 100)
      : 0;

  // 4. Amallar (zikr/salovat/istigfor + sadaqa + parents)
  const deedChecks =
    (log.amallar.zikrCount >= 33 ? 1 : 0) +
    (log.amallar.salovatCount >= 10 ? 1 : 0) +
    (log.amallar.istigforCount >= 33 ? 1 : 0) +
    (log.amallar.sadaqaDone ? 1 : 0) +
    (log.amallar.parentsCareDone ? 1 : 0);
  const amallarPercent = clampPercent((deedChecks / 5) * 100);

  // 5. Vazifalarim
  const totalTasks = log.vazifalar.length;
  const doneTasks = log.vazifalar.filter((t) => t.done).length;
  const vazifalarPercent = totalTasks > 0 ? clampPercent((doneTasks / totalTasks) * 100) : 0;

  // 6. Odamiylik
  const odamiylikScore = [
    log.odamiylik.patience,
    log.odamiylik.kindness,
    log.odamiylik.honesty,
    log.odamiylik.helpOthers,
    log.odamiylik.gratitude,
  ].filter(Boolean).length;
  const odamiylikPercent = clampPercent((odamiylikScore / 5) * 100);

  // 7. Kitob o'qish
  const kitobTarget = Math.max(1, goals.kitobPagesTarget || 20);
  const kitobPercent = clampPercent((log.kitob.pagesRead / kitobTarget) * 100);

  // 8. O'zini tahlil qilish
  const tahlilParts =
    (log.tahlil.mood > 0 ? 1 : 0) +
    (log.tahlil.bestDeed.trim().length > 0 ? 1 : 0) +
    (log.tahlil.toImprove.trim().length > 0 ? 1 : 0) +
    (log.tahlil.gratitudeNote.trim().length > 0 ? 1 : 0);
  const tahlilPercent = clampPercent((tahlilParts / 4) * 100);

  // 9. Sportlar
  const sportTarget = Math.max(5, goals.sportMinutesTarget || 30);
  const sportPercent = clampPercent((log.sportlar.minutes / sportTarget) * 100);

  const sections: Record<TrackerSectionKey, SectionStat> = {
    namoz: {
      key: 'namoz',
      title: 'Namoz',
      percent: namozPercent,
      summary: `${fardDone}/5 farz`,
      detail: `${log.namoz.sunnatCompleted} rakat sunnat`,
      completed: namozPercent >= 100,
    },
    quron: {
      key: 'quron',
      title: "Qur'on vaqti",
      percent: quronPercent,
      summary: `${log.quron.minutes} daq`,
      detail: `${log.quron.pages} sahifa`,
      completed: quronPercent >= 100,
    },
    uyqu: {
      key: 'uyqu',
      title: 'Uyqu',
      percent: sleepPercent,
      summary: log.uyqu.durationMinutes > 0 ? formatMinutesAsHours(log.uyqu.durationMinutes) : 'Kiritilmagan',
      detail: log.uyqu.quality > 0 ? `Sifat: ${log.uyqu.quality}/5` : 'Sifat belgilanmagan',
      completed: sleepPercent >= 85,
    },
    amallar: {
      key: 'amallar',
      title: 'Amallar',
      percent: amallarPercent,
      summary: `${log.amallar.zikrCount + log.amallar.salovatCount + log.amallar.istigforCount} zikr`,
      detail: `${deedChecks}/5 kunlik amal`,
      completed: amallarPercent >= 80,
    },
    vazifalar: {
      key: 'vazifalar',
      title: 'Vazifalarim',
      percent: vazifalarPercent,
      summary: `${doneTasks}/${totalTasks} bajarildi`,
      detail: totalTasks === 0 ? 'Vazifa qoʻshilmagan' : `${totalTasks - doneTasks} ta qoldi`,
      completed: totalTasks > 0 && doneTasks === totalTasks,
    },
    odamiylik: {
      key: 'odamiylik',
      title: 'Odamiylik',
      percent: odamiylikPercent,
      summary: `${odamiylikScore}/5 fazilat`,
      detail: log.odamiylik.note.trim() ? 'Izoh yozilgan' : 'Kundalik axloq',
      completed: odamiylikPercent >= 80,
    },
    kitob: {
      key: 'kitob',
      title: "Kitob o'qish",
      percent: kitobPercent,
      summary: `${log.kitob.pagesRead} sahifa`,
      detail: log.kitob.bookTitle.trim() || 'Kitob tanlanmagan',
      completed: kitobPercent >= 100,
    },
    tahlil: {
      key: 'tahlil',
      title: "O'zini tahlil qilish",
      percent: tahlilPercent,
      summary: log.tahlil.mood > 0 ? `Kayfiyat: ${log.tahlil.mood}/5` : 'Tahlil kutilmoqda',
      detail: `${tahlilParts}/4 band toʻldirildi`,
      completed: tahlilPercent >= 75,
    },
    sportlar: {
      key: 'sportlar',
      title: 'Sportlar',
      percent: sportPercent,
      summary: `${log.sportlar.minutes} daq`,
      detail: `${log.sportlar.steps.toLocaleString('en-US')} qadam`,
      completed: sportPercent >= 100,
    },
  };

  const allSections = Object.values(sections);
  const totalPercent = allSections.reduce((acc, s) => acc + s.percent, 0);
  const overallPercent = Math.round(totalPercent / allSections.length);
  const completedSections = allSections.filter((s) => s.completed).length;

  return {
    dateKey: log.dateKey,
    overallPercent,
    completedSections,
    sections,
  };
}

export function sanitizeDailyLogForStorage(log: DailyLog, ownerId: string): DailyLog {
  return {
    ownerId: ownerId.slice(0, 128),
    dateKey: /^\d{4}-\d{2}-\d{2}$/.test(log.dateKey) ? log.dateKey : getTodayDateKey(),
    namoz: {
      bomdod: Boolean(log.namoz.bomdod),
      peshin: Boolean(log.namoz.peshin),
      asr: Boolean(log.namoz.asr),
      shom: Boolean(log.namoz.shom),
      xufton: Boolean(log.namoz.xufton),
      tahajjud: Boolean(log.namoz.tahajjud),
      vitr: Boolean(log.namoz.vitr),
      sunnatCompleted: clampInt(log.namoz.sunnatCompleted, 0, 12),
    },
    uyqu: {
      bedTime: String(log.uyqu.bedTime || '22:30').slice(0, 10),
      wakeTime: String(log.uyqu.wakeTime || '05:30').slice(0, 10),
      durationMinutes: clampInt(log.uyqu.durationMinutes, 0, 1440),
      quality: clampInt(log.uyqu.quality, 0, 5),
      napMinutes: clampInt(log.uyqu.napMinutes, 0, 300),
    },
    amallar: {
      zikrCount: clampInt(log.amallar.zikrCount, 0, 100000),
      salovatCount: clampInt(log.amallar.salovatCount, 0, 100000),
      istigforCount: clampInt(log.amallar.istigforCount, 0, 100000),
      sadaqaDone: Boolean(log.amallar.sadaqaDone),
      parentsCareDone: Boolean(log.amallar.parentsCareDone),
      customDeeds: (log.amallar.customDeeds || [])
        .map((d) => String(d).trim().slice(0, 120))
        .filter(Boolean)
        .slice(0, 20),
    },
    vazifalar: (log.vazifalar || [])
      .filter((t) => t && String(t.title || '').trim().length > 0)
      .slice(0, 40)
      .map((t, index) => ({
        id: String(t.id || `task_${index}`).slice(0, 64),
        title: String(t.title).trim().slice(0, 140),
        done: Boolean(t.done),
        priority: t.priority === 'muhim' || t.priority === 'oddiy' ? t.priority : 'orta',
        timeSlot: String(t.timeSlot || '').slice(0, 30),
      })),
    odamiylik: {
      patience: Boolean(log.odamiylik.patience),
      kindness: Boolean(log.odamiylik.kindness),
      honesty: Boolean(log.odamiylik.honesty),
      helpOthers: Boolean(log.odamiylik.helpOthers),
      gratitude: Boolean(log.odamiylik.gratitude),
      note: String(log.odamiylik.note || '').slice(0, 500),
    },
    kitob: {
      bookTitle: String(log.kitob.bookTitle || '').slice(0, 120),
      pagesRead: clampInt(log.kitob.pagesRead, 0, 2000),
      minutesRead: clampInt(log.kitob.minutesRead, 0, 1440),
      notes: String(log.kitob.notes || '').slice(0, 600),
    },
    tahlil: {
      mood: clampInt(log.tahlil.mood, 0, 5),
      bestDeed: String(log.tahlil.bestDeed || '').slice(0, 500),
      toImprove: String(log.tahlil.toImprove || '').slice(0, 500),
      gratitudeNote: String(log.tahlil.gratitudeNote || '').slice(0, 500),
    },
    sportlar: {
      activity: String(log.sportlar.activity || 'Piyoda yurish').slice(0, 80),
      minutes: clampInt(log.sportlar.minutes, 0, 600),
      steps: clampInt(log.sportlar.steps, 0, 100000),
      intensity:
        log.sportlar.intensity === 'yengil' || log.sportlar.intensity === 'yuqori'
          ? log.sportlar.intensity
          : 'orta',
    },
    quron: {
      surah: String(log.quron.surah || '').slice(0, 80),
      juz: clampInt(log.quron.juz, 0, 30),
      pages: clampInt(log.quron.pages, 0, 604),
      minutes: clampInt(log.quron.minutes, 0, 1440),
      ayahRange: String(log.quron.ayahRange || '').slice(0, 40),
    },
  };
}

export function sanitizeProfileForStorage(profile: UserProfile, uid: string): UserProfile {
  const safeName = String(profile.displayName || '').trim().slice(0, 80) || 'Foydalanuvchi';
  return {
    uid: uid.slice(0, 128),
    displayName: safeName,
    theme: profile.theme === 'dark' || profile.theme === 'night' ? profile.theme : 'light',
    lockEnabled: Boolean(profile.lockEnabled && profile.lockHash),
    lockHash: String(profile.lockHash || '').slice(0, 128),
    goals: {
      namozTarget: clampInt(profile.goals?.namozTarget ?? 5, 1, 5),
      uyquHoursTarget: Math.min(12, Math.max(4, Number(profile.goals?.uyquHoursTarget ?? 7.5))),
      quronMinutesTarget: clampInt(profile.goals?.quronMinutesTarget ?? 20, 5, 300),
      kitobPagesTarget: clampInt(profile.goals?.kitobPagesTarget ?? 20, 1, 500),
      sportMinutesTarget: clampInt(profile.goals?.sportMinutesTarget ?? 30, 5, 300),
    },
  };
}

export async function hashPassword(password: string): Promise<string> {
  const normalized = password.trim();
  const data = new TextEncoder().encode(`mizan_lock_v1:${normalized}`);
  const hashBuffer = await globalThis.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function exportToJsonString(profile: UserProfile, logs: Record<string, DailyLog>): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      app: 'Mizan',
      profile: {
        displayName: profile.displayName,
        theme: profile.theme,
        goals: profile.goals,
      },
      dailyLogs: logs,
    },
    null,
    2,
  );
}

export function exportToCsvString(
  logs: Record<string, DailyLog>,
  goals: UserGoals = DEFAULT_GOALS,
): string {
  const header = [
    'Sana',
    'Umumiy (%)',
    'Namoz (farz/5)',
    'Quron (daq)',
    'Quron (sahifa)',
    'Uyqu (daq)',
    'Amallar (zikr)',
    'Vazifalar (bajarilgan/jami)',
    'Odamiylik (/5)',
    'Kitob (sahifa)',
    'Kayfiyat (/5)',
    'Sport (daq)',
    'Qadamlar',
  ].join(',');

  const sortedKeys = Object.keys(logs).sort();
  const rows = sortedKeys.map((key) => {
    const log = logs[key];
    const stats = calculateDailyStats(log, goals);
    const fard = [
      log.namoz.bomdod,
      log.namoz.peshin,
      log.namoz.asr,
      log.namoz.shom,
      log.namoz.xufton,
    ].filter(Boolean).length;
    const totalZikr =
      log.amallar.zikrCount + log.amallar.salovatCount + log.amallar.istigforCount;
    const doneTasks = log.vazifalar.filter((t) => t.done).length;
    const odamiylik = [
      log.odamiylik.patience,
      log.odamiylik.kindness,
      log.odamiylik.honesty,
      log.odamiylik.helpOthers,
      log.odamiylik.gratitude,
    ].filter(Boolean).length;

    return [
      key,
      stats.overallPercent,
      fard,
      log.quron.minutes,
      log.quron.pages,
      log.uyqu.durationMinutes,
      totalZikr,
      `${doneTasks}/${log.vazifalar.length}`,
      odamiylik,
      log.kitob.pagesRead,
      log.tahlil.mood,
      log.sportlar.minutes,
      log.sportlar.steps,
    ].join(',');
  });

  return [header, ...rows].join('\n');
}
