import type { DailyPrayerTimes } from './prayerTimes';
import { addMinutesToHHMM } from './sleepMode';

export interface RoutineStepItem {
  id: string;
  time: string;
  title: string;
  detail: string;
  done: boolean;
}

export interface WeekendDayPlan {
  dateKey: string;
  selectedFocusIds: string[];
  customIntent: string;
  steps: RoutineStepItem[];
}

export interface HomeGuestPlan {
  dateKey: string;
  hasGuestToday: boolean;
  guestType: string;
  arrivalTime: string;
  customNote: string;
  steps: RoutineStepItem[];
}

export const WEEKEND_FOCUS_OPTIONS = [
  { id: 'oila', label: 'Oila va ota-ona ziyorati', hint: 'Yaqinlarga vaqt ajratish, xabar olish' },
  { id: 'quron_ilm', label: "Qur'on takrori va kitob", hint: 'Manzil takrori va foydali mutolaa' },
  { id: 'sport_havo', label: 'Sport va toza havoda sayr', hint: 'Jismoniy tetiklik va piyoda yurish' },
  { id: 'uy_tartib', label: 'Uy va xonani tartiblash', hint: 'Tozalik, kiyimlar va hafta tayyorgarligi' },
  { id: 'dars_reja', label: 'Darslarni takrorlash va reja', hint: 'Kelgusi haftaga vazifalarni tayyorlash' },
];

export const GUEST_TYPE_OPTIONS = [
  { id: 'qarindosh', label: 'Qarindoshlar / Oila' },
  { id: 'dost', label: "Do'stlar / Hamkasblar" },
  { id: 'ustoz', label: 'Ustoz / Katta yoshli mehmon' },
  { id: 'kechki', label: 'Kechki dasturxon' },
];

export function isWeekendDateKey(dateKey: string): boolean {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y || 2026, (m || 12) - 1, d || 14);
  const day = dt.getDay();
  return day === 0 || day === 6;
}

export function generateWeekendRoutine(
  dateKey: string,
  selectedFocusIds: string[],
  customIntent: string,
  prayerTimes: DailyPrayerTimes,
): WeekendDayPlan {
  const steps: RoutineStepItem[] = [
    {
      id: 'wk_bomdod',
      time: prayerTimes.bomdod,
      title: "Bomdod va tonggi zikrlar",
      detail: "Barvaqt uyg'onib, kunni ibodat va baraka bilan boshlash",
      done: false,
    },
    {
      id: 'wk_nonushta',
      time: addMinutesToHHMM(prayerTimes.quyosh, 45),
      title: 'Oilaviy nonushta va osoyishta tong',
      detail: 'Shoshilmasdan nonushta qilish va kun niyatini yangilash',
      done: false,
    },
  ];

  if (selectedFocusIds.includes('sport_havo')) {
    steps.push({
      id: 'wk_sport',
      time: '09:30',
      title: 'Sport mashgʻuloti yoki toza havoda sayr',
      detail: 'Kamida 30–45 daqiqa faol harakat va nafas mashqlari',
      done: false,
    });
  }

  if (selectedFocusIds.includes('uy_tartib')) {
    steps.push({
      id: 'wk_uy',
      time: '10:45',
      title: 'Xona va ish joyini tartibga keltirish',
      detail: 'Tozalik, kiyimlarni tayyorlash va ortiqcha narsalarni saranjomlash',
      done: false,
    });
  }

  if (selectedFocusIds.includes('quron_ilm')) {
    steps.push({
      id: 'wk_ilm',
      time: addMinutesToHHMM(prayerTimes.peshin, 35),
      title: "Qur'on takrori va kitob mutolaasi",
      detail: 'Haftalik Manzil takrori hamda foydali kitobdan 20+ sahifa',
      done: false,
    });
  }

  if (selectedFocusIds.includes('oila')) {
    steps.push({
      id: 'wk_oila',
      time: addMinutesToHHMM(prayerTimes.asr, 25),
      title: 'Ota-ona, qarindoshlar ziyorati va hol soʻrash',
      detail: 'Silai rahm, iliq suhbat va uydagi ishlarga koʻmaklashish',
      done: false,
    });
  }

  if (selectedFocusIds.includes('dars_reja')) {
    steps.push({
      id: 'wk_reja',
      time: addMinutesToHHMM(prayerTimes.shom, 30),
      title: 'Darslarni mustahkamlash va kelgusi hafta rejasi',
      detail: 'Yangi hafta uchun asosiy maqsad va darsliklarni tayyorlash',
      done: false,
    });
  }

  if (customIntent.trim()) {
    steps.push({
      id: 'wk_custom',
      time: '17:30',
      title: `Shaxsiy reja: ${customIntent.trim().slice(0, 70)}`,
      detail: "Dam olish kuningiz uchun o'zingiz tanlagan maxsus mashg'ulot",
      done: false,
    });
  }

  steps.push({
    id: 'wk_tahlil',
    time: addMinutesToHHMM(prayerTimes.xufton, 30),
    title: "Xufton, shukronalik va barvaqt dam olish",
    detail: "Kun yakuni muhosabasi va yangi haftaga tetik kirish uchun uyqu",
    done: false,
  });

  return {
    dateKey,
    selectedFocusIds,
    customIntent,
    steps,
  };
}

export function generateGuestHospitalityPlan(
  dateKey: string,
  guestType: string,
  arrivalTime: string,
  customNote: string,
): HomeGuestPlan {
  const guestLabel =
    GUEST_TYPE_OPTIONS.find((g) => g.id === guestType)?.label ?? 'Aziz mehmonlar';

  const steps: RoutineStepItem[] = [
    {
      id: 'hg_clean',
      time: 'Tayyorgarlik',
      title: 'Mehmonxona va uyning ozodaligini tekshirish',
      detail: 'Kirish yoʻlagi, mehmonxona va tahorat/qoʻl yuvish joyini pokiza saqlash',
      done: false,
    },
    {
      id: 'hg_table',
      time: 'Dasturxon',
      title: `${guestLabel} uchun dasturxon va choy hozirlash`,
      detail: 'Isrof qilmasdan pokiza noz-neʼmatlar, iliq choy va suv tayyorlash',
      done: false,
    },
    {
      id: 'hg_welcome',
      time: arrivalTime || 'Kutib olish',
      title: 'Ochiq chehra va iliq salom bilan kutib olish',
      detail: 'Sunnatga muvofiq tabassum, hurmat koʻrsatish va qulay joyga taklif qilish',
      done: false,
    },
    {
      id: 'hg_talk',
      time: 'Suhbat',
      title: 'Samimiy suhbat va telefonga chalgʻimaslik',
      detail: "Mehmonning so'zini boʻlmasdan tinglash, gʻiybat va behuda tortishuvdan saqlanish",
      done: false,
    },
    {
      id: 'hg_prayer',
      time: 'Namoz vaqti',
      title: 'Mehmon kelgan kunda ham namoz vaqtini oʻtkazib yubormaslik',
      detail: 'Namoz vaqti kirganda muloyimlik bilan tahoratga yoʻl koʻrsatish va jamoat boʻlish',
      done: false,
    },
    {
      id: 'hg_farewell',
      time: 'Kuzatish',
      title: 'Eshikgacha chiqib duo va ehtirom bilan kuzatib qoʻyish',
      detail: 'Mehmonni darvoza/eshikgacha kuzatish — Paygʻambarimiz (s.a.v.) sunnatlaridan',
      done: false,
    },
  ];

  if (customNote.trim()) {
    steps.splice(2, 0, {
      id: 'hg_custom',
      time: 'Maxsus',
      title: customNote.trim().slice(0, 80),
      detail: "Bugungi mehmon tashrifi uchun qo'shimcha shaxsiy vazifa",
      done: false,
    });
  }

  return {
    dateKey,
    hasGuestToday: true,
    guestType,
    arrivalTime,
    customNote,
    steps,
  };
}

export interface SunnatEtiquetteItem {
  id: string;
  category: string;
  title: string;
  guidance: string;
}

export const SUNNAT_ETIQUETTE_CATEGORIES: {
  id: string;
  title: string;
  subtitle: string;
  items: SunnatEtiquetteItem[];
}[] = [
  {
    id: 'walking',
    title: "Ko'chada yurish odobi",
    subtitle: 'Kamtarlik, xavfsizlik va musulmon koʻrki',
    items: [
      {
        id: 'walk_humble',
        category: "Ko'chada yurish",
        title: 'Kibrlanmasdan, sokin va viqor bilan yurish',
        guidance:
          "Qur'on va sunnatga ko'ra yer yuzida kibrsiz, shoshmasdan, maqsadli va odob bilan yuriladi.",
      },
      {
        id: 'walk_gaze',
        category: "Ko'chada yurish",
        title: "Ko'zni nomahram va keraksiz narsalardan tiyish",
        guidance:
          "Atrofdagilarning shaxsiy hayotiga qaramaslik, yo'ldan ozor beruvchi tosh/chiqindini olib tashlash.",
      },
      {
        id: 'walk_salam',
        category: "Ko'chada yurish",
        title: 'Tanigan va tanimaganlarga salom berish, yoshi ulugʻlarga yoʻl berish',
        guidance:
          "Assalomu alaykum deyish odamiylikni mustahkamlaydi; keksalarga va ayollarga yo'l bo'shatiladi.",
      },
    ],
  },
  {
    id: 'sitting',
    title: "O'tirish va majlis odobi",
    subtitle: 'Jamoatda oʻzini tutish sunnatlari',
    items: [
      {
        id: 'sit_place',
        category: "O'tirish odobi",
        title: 'Birovni turgʻizib oʻrniga oʻtirmaslik, boʻsh joyga oʻtirish',
        guidance:
          "Majlisga kirganda salom berib, bo'sh joyga odob bilan o'tirish va yangi kelganlarga joy ochish.",
      },
      {
        id: 'sit_posture',
        category: "O'tirish odobi",
        title: 'Oyoqni uzatmaslik va suhbatdoshga hurmat bilan quloq tutish',
        guidance:
          "Kattalar oldida tizzani yig'ib o'tirish, gapirganda ovozni ko'tarmaslik va g'iybat qilmaslik.",
      },
    ],
  },
  {
    id: 'drinking',
    title: 'Suv ichish sunnatlari',
    subtitle: 'Paygʻambarimiz (s.a.v.) tavsiya qilgan 5 qoida',
    items: [
      {
        id: 'drink_sit',
        category: 'Suv ichish',
        title: "Bismillah aytib, o'ng qo'l bilan va o'tirib ichish",
        guidance:
          "Suvni iloji boricha o'tirgan holda, o'ng qo'lda ushlab ichish sunnat va sog'liq uchun foydalidir.",
      },
      {
        id: 'drink_three',
        category: 'Suv ichish',
        title: "3 nafasda bo'lib ichish va idish ichiga puflamaslik",
        guidance:
          "Bir nafasda yutib yubormasdan, idishdan uzoqlashtirib 3 marta bo'lib ichiladi; oxirida Alhamdulillah deyiladi.",
      },
    ],
  },
  {
    id: 'daily_sunnats',
    title: 'Kundalik muhim sunnatlar',
    subtitle: 'Uy, taom va muomala odoblari',
    items: [
      {
        id: 'sun_home',
        category: 'Uy odobi',
        title: "Uyga o'ng oyoq bilan kirib salom berish, chiqishda duo o'qish",
        guidance:
          "Uyda hech kim bo'lmasa ham «Assalomu alayna va ala ibadillahis-solihin» deb kirish baraka keltiradi.",
      },
      {
        id: 'sun_eat',
        category: 'Ovqatlanish',
        title: "O'z oldidan, o'ng qo'l bilan yeyish va isrof qilmaslik",
        guidance:
          "Qo'lni yuvish, «Bismillah» bilan boshlash, taomni ayblamaslik va oxirida shukr aytish.",
      },
      {
        id: 'sun_sleep',
        category: 'Uxlash sunnati',
        title: "Tahorat bilan, o'ng yonboshga yotib zikr aytib uxlash",
        guidance:
          "Oyatul Kursiy, Ixlos, Falaq, Nos suralarini o'qib, 33 marta Subhanalloh, Alhamdulillah, 34 marta Allohu Akbar aytish.",
      },
    ],
  },
];
