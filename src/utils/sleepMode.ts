import type { DailyPrayerTimes } from './prayerTimes';
import { calculateSleepMinutes } from './trackerLogic';

export type SeasonKey = 'qish' | 'bahor' | 'yoz' | 'kuz';

export interface SeasonInfo {
  key: SeasonKey;
  label: string;
  sleepHint: string;
}

export interface SeasonalSleepSchedule {
  season: SeasonInfo;
  bedTime: string;
  wakeTime: string;
  durationMinutes: number;
  xuftonTime: string;
}

export const SLEEP_TEMP_ACCESS_MINUTES = 30;
export const SLEEP_TEMP_ACCESS_MS = SLEEP_TEMP_ACCESS_MINUTES * 60 * 1000;

export function parseHHMMToMinutes(hhmm: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return 0;
  const h = Math.min(23, Math.max(0, Number(match[1])));
  const m = Math.min(59, Math.max(0, Number(match[2])));
  return h * 60 + m;
}

export function minutesToHHMM(totalMinutes: number): string {
  const norm = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(norm / 60);
  const m = norm % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function addMinutesToHHMM(hhmm: string, deltaMinutes: number): string {
  return minutesToHHMM(parseHHMMToMinutes(hhmm) + deltaMinutes);
}

export function getSeasonInfo(dateKey: string): SeasonInfo {
  const parts = dateKey.split('-').map(Number);
  const month = parts[1] || 12;

  if (month === 12 || month === 1 || month === 2) {
    return {
      key: 'qish',
      label: 'Qish fasli',
      sleepHint:
        "Qishda kun qisqa, Xufton erta kiradi. Xuftondan 2 soat o'tgach uxlash tanaga orom va Bomdodga tetik uyg'onish beradi.",
    };
  }
  if (month >= 3 && month <= 5) {
    return {
      key: 'bahor',
      label: 'Bahor fasli',
      sleepHint:
        "Bahorda kun uzaya boshlaydi. Xuftondan 2 soat o'tib uxlash va saharlab uyg'onish tartibini saqlang.",
    };
  }
  if (month >= 6 && month <= 8) {
    return {
      key: 'yoz',
      label: 'Yoz fasli',
      sleepHint:
        "Yozda Xufton kech, Bomdod esa juda erta kiradi. Tungi uyquni Xuftondan 2 soat o'tib boshlab, kunduzi 20-30 daqiqa qaylula qiling.",
    };
  }
  return {
    key: 'kuz',
    label: 'Kuz fasli',
    sleepHint:
      "Kuzda tunlar uzayadi. Xuftondan 2 soat keyin barvaqt yotish immunitet va diqqatni mustahkamlaydi.",
  };
}

export function getSeasonalSleepSchedule(
  dateKey: string,
  prayerTimes: DailyPrayerTimes,
): SeasonalSleepSchedule {
  const season = getSeasonInfo(dateKey);
  const bedTime = addMinutesToHHMM(prayerTimes.xufton, 120);

  // Target waking 15 minutes before Bomdod, but keep a realistic minimum of 6h night sleep
  // during peak summer when Bomdod is ~03:20.
  const bomdodMins = parseHHMMToMinutes(prayerTimes.bomdod);
  const bedMins = parseHHMMToMinutes(bedTime);
  let wakeMins = bomdodMins - 15;
  if (wakeMins < 0) wakeMins += 1440;

  let diff = wakeMins - bedMins;
  if (diff <= 0) diff += 1440;

  // If winter/autumn night sleep exceeds 9.5 hours, waking ~05:45 (still before 06:18 Bomdod) is crisp & energetic.
  if (season.key === 'qish' && diff > 570) {
    wakeMins = Math.max(bedMins + 480, bomdodMins - 30) % 1440;
  }

  const wakeTime = minutesToHHMM(wakeMins);
  const durationMinutes = calculateSleepMinutes(bedTime, wakeTime);

  return {
    season,
    bedTime,
    wakeTime,
    durationMinutes,
    xuftonTime: prayerTimes.xufton,
  };
}

export function isSleepModeWindow(
  now: Date,
  prayerTimes: DailyPrayerTimes,
): {
  inSleepWindow: boolean;
  bedTriggerTime: string;
  bomdodTime: string;
} {
  const bedTriggerTime = addMinutesToHHMM(prayerTimes.xufton, 120);
  const triggerMins = parseHHMMToMinutes(bedTriggerTime);
  const bomdodMins = parseHHMMToMinutes(prayerTimes.bomdod);
  const nowMins = now.getHours() * 60 + now.getMinutes();

  // Window runs from Xufton + 2 hours across midnight until Bomdod
  const inSleepWindow =
    triggerMins > bomdodMins
      ? nowMins >= triggerMins || nowMins < bomdodMins
      : nowMins >= triggerMins && nowMins < bomdodMins;

  return {
    inSleepWindow,
    bedTriggerTime,
    bomdodTime: prayerTimes.bomdod,
  };
}

export interface SleepOverrideReasonResult {
  allowed: boolean;
  matchedCategory?: 'ai' | 'urgent' | 'password' | 'deed';
  feedback: string;
}

export const SLEEP_ALLOWED_REASONS_EXAMPLES = [
  {
    id: 'ai' as const,
    text: "Men AI dan foydali narsa so'ramoqchiman",
  },
  {
    id: 'urgent' as const,
    text: "O'ta darajada zaril ishim chiqib qoldi",
  },
  {
    id: 'password' as const,
    text: 'Ilovani parolini yangilamoqchiman',
  },
  {
    id: 'deed' as const,
    text: 'Bir amalni belgilamabman, shuning uchun',
  },
];

export function evaluateSleepOverrideReason(rawInput: string): SleepOverrideReasonResult {
  const normalized = rawInput
    .toLowerCase()
    .replace(/['ʻ’`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

  if (normalized.length < 4) {
    return {
      allowed: false,
      feedback: "Iltimos, nega kirmoqchi ekaningizni aniqroq yozing.",
    };
  }

  // 1. AI assistant query
  if (
    /\b(ai|sun'iy|suniy|maslahatchi|maslahat|yordamchi)\b/.test(normalized) ||
    /(foydali narsa|savol).*(sora|so'ra|yoz)/.test(normalized)
  ) {
    return {
      allowed: true,
      matchedCategory: 'ai',
      feedback:
        "AI maslahatchidan foydali savol so'rash uchun 30 daqiqalik kirish ochildi. Yarim soatdan so'ng ilova yana uyqu rejimiga qaytadi.",
    };
  }

  // 2. Urgent task / emergency
  if (
    /(zaril|zarur|shoshilinch|muhim|oshig'ich|favqulodda)/.test(normalized) ||
    /(ishim chiq|ish chiq|kerak bo'lib|kerak bolib)/.test(normalized)
  ) {
    return {
      allowed: true,
      matchedCategory: 'urgent',
      feedback:
        "Muhim va zarur ishingiz uchun 30 daqiqaga ruxsat berildi. Yarim soatdan keyin ilova avtomatik qulflanadi.",
    };
  }

  // 3. Password update
  if (/(parol|pin|kod|qulf)/.test(normalized) && /(yangila|ozgart|o'zgart|tikla|qo'y|qoy|och)/.test(normalized)) {
    return {
      allowed: true,
      matchedCategory: 'password',
      feedback:
        "Parolni yangilash uchun 30 daqiqalik kirish berildi. Ishingiz bitgach ilova uyqu rejimiga o'tadi.",
    };
  }
  if (/\bparol\b/.test(normalized)) {
    return {
      allowed: true,
      matchedCategory: 'password',
      feedback:
        "Parol sozlamasi uchun 30 daqiqalik kirish ochildi. Yarim soatdan keyin ilova bloklanadi.",
    };
  }

  // 4. Missed marking a deed / prayer / task
  if (
    /(amal|namoz|qur'on|quron|zikr|vazifa|kitob|sport|uyqu)/.test(normalized) &&
    /(belgila|qolib|qoldi|unut|yoz|kirit|tugall)/.test(normalized)
  ) {
    return {
      allowed: true,
      matchedCategory: 'deed',
      feedback:
        "Qolib ketgan amalni belgilash uchun 30 daqiqa ruxsat berildi. Yarim soatdan keyin uyqu rejimi qayta yoqiladi.",
    };
  }
  if (/belgilamabman|belgilashim|belgilab qo/.test(normalized)) {
    return {
      allowed: true,
      matchedCategory: 'deed',
      feedback:
        "Amalni belgilash uchun 30 daqiqa ruxsat berildi. Yarim soatdan keyin ilova bloklanadi.",
    };
  }

  return {
    allowed: false,
    feedback:
      "Bu sabab uyqu tartibini buzish uchun yetarli emas. Faqat zarur ish, AI dan foydali savol, parolni yangilash yoki qolib ketgan amalni belgilash uchungina kirish mumkin.",
  };
}
