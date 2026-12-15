export type HifzPace = '3_oyat' | '5_oyat' | 'yarim_sahifa' | '1_sahifa';
export type HifzTimeSlot = 'bomdod' | 'peshin_asr' | 'xufton';

export interface HifzStep {
  id: 'sabaq' | 'sabqi' | 'manzil';
  phase: string;
  timeWindow: string;
  durationMinutes: number;
  title: string;
  instructions: string;
}

export interface QuranMemorizationPlan {
  paceLabel: string;
  surahName: string;
  totalDailyMinutes: number;
  estimatedDaysForJuzAmma: number;
  steps: HifzStep[];
}

export const HIFZ_PACE_OPTIONS: { id: HifzPace; label: string; detail: string }[] = [
  { id: '3_oyat', label: '3 oyat / kun', detail: 'Yengil va barqaror boshlash' },
  { id: '5_oyat', label: '5 oyat / kun', detail: 'Muvozanatli kundalik tartib' },
  { id: 'yarim_sahifa', label: 'Yarim sahifa', detail: "O'rta sur'atdagi hifz" },
  { id: '1_sahifa', label: '1 sahifa / kun', detail: 'Faol yodlash dasturi' },
];

export const HIFZ_TIME_OPTIONS: { id: HifzTimeSlot; label: string }[] = [
  { id: 'bomdod', label: 'Bomdoddan keyin (tavsiya)' },
  { id: 'peshin_asr', label: "Peshin – Asr oralig'i" },
  { id: 'xufton', label: 'Xuftondan keyin' },
];

export const QURAN_HIFZ_TIPS: { title: string; body: string }[] = [
  {
    title: '1. Yagona mus’hafdan foydalaning',
    body: "Ko'z xotirasi sahifadagi joylashuvni eslab qolishi uchun doim bitta bosma yoki elektron mus'hafdan yodlang.",
  },
  {
    title: '2. Tinglab va tajvid bilan boshlang',
    body: "Yangi oyatlarni yodlashdan oldin tajribali qori (masalan, Husariy yoki Mishary) tilovatini 3-5 marta tinglab, talaffuzni tekshiring.",
  },
  {
    title: '3. Zanjir usuli (3 + 3 + birlashtirish)',
    body: "Birinchi oyatni 10 marta o'qing, so'ng yoddan ayting; ikkinchi oyatni ham xuddi shunday yodlang, keyin ikkalasini qo'shib 5 marta takrorlang.",
  },
  {
    title: '4. Namozda takrorlang va duo qiling',
    body: "Kun davomida yodlagan yangi oyatlaringizni sunnat va nafl namozlarda o'qish xotirani eng kuchli mustahkamlaydi.",
  },
];

const PACE_CONFIG: Record<
  HifzPace,
  { label: string; sabaqMin: number; sabqiMin: number; manzilMin: number; juzDays: number; unitText: string }
> = {
  '3_oyat': {
    label: 'Kuniga 3 oyat',
    sabaqMin: 15,
    sabqiMin: 10,
    manzilMin: 10,
    juzDays: 185,
    unitText: '3 ta yangi oyat',
  },
  '5_oyat': {
    label: 'Kuniga 5 oyat',
    sabaqMin: 20,
    sabqiMin: 10,
    manzilMin: 15,
    juzDays: 112,
    unitText: '5 ta yangi oyat',
  },
  yarim_sahifa: {
    label: 'Kuniga yarim sahifa (7–8 satr)',
    sabaqMin: 30,
    sabqiMin: 15,
    manzilMin: 15,
    juzDays: 40,
    unitText: 'yarim sahifa',
  },
  '1_sahifa': {
    label: 'Kuniga 1 toʻliq sahifa (15 satr)',
    sabaqMin: 45,
    sabqiMin: 20,
    manzilMin: 25,
    juzDays: 20,
    unitText: '1 toʻliq sahifa',
  },
};

export function buildQuranMemorizationPlan(
  pace: HifzPace,
  preferredSlot: HifzTimeSlot,
  surahInput: string,
): QuranMemorizationPlan {
  const cfg = PACE_CONFIG[pace];
  const surahName = surahInput.trim() || "Amma juz' (30-juz)";

  const sabaqWindow =
    preferredSlot === 'bomdod'
      ? 'Bomdod namozidan keyin (05:45 – 06:30)'
      : preferredSlot === 'peshin_asr'
        ? "Peshin – Asr oralig'i (14:00 – 15:00)"
        : 'Xufton namozidan keyin (20:30 – 21:30)';

  const sabqiWindow =
    preferredSlot === 'bomdod'
      ? 'Peshin yoki Asrdan keyin'
      : preferredSlot === 'peshin_asr'
        ? 'Shom namozidan keyin'
        : 'Ertalab Bomdoddan keyin';

  const manzilWindow =
    preferredSlot === 'xufton' ? 'Asrdan keyin' : 'Shom va Xufton oraligʻi';

  const steps: HifzStep[] = [
    {
      id: 'sabaq',
      phase: '1-bosqich · Yangi dars (Sabaq)',
      timeWindow: sabaqWindow,
      durationMinutes: cfg.sabaqMin,
      title: `${surahName} bo‘yicha ${cfg.unitText} yodlash`,
      instructions:
        "Matnga qarab 5 marta ravon o'qing, qisqa ma'nosiga qarang va oyatlarni birma-bir zanjir usulida xatolarisiz 10 marta takrorlab yodlang.",
    },
    {
      id: 'sabqi',
      phase: '2-bosqich · Yaqin takror (Sabqi)',
      timeWindow: sabqiWindow,
      durationMinutes: cfg.sabqiMin,
      title: 'Oxirgi 3–5 kunlik yodlangan qismni qaytarish',
      instructions:
        "Yangi dars bilan aralashib ketmasligi uchun kechagi va avvalgi kunlardagi oyatlarni mus'hafga qaramasdan 2 marta tekshirib chiqing.",
    },
    {
      id: 'manzil',
      phase: '3-bosqich · Eski mustahkamlash (Manzil)',
      timeWindow: manzilWindow,
      durationMinutes: cfg.manzilMin,
      title: 'Avval yodlangan suralarni namoz va xotirada takrorlash',
      instructions:
        "Oldin yodlagan suralaringizdan navbatdagi qismini ovoz chiqarib takrorlang va bugungi sunnat namozlarida o'qing.",
    },
  ];

  return {
    paceLabel: cfg.label,
    surahName,
    totalDailyMinutes: cfg.sabaqMin + cfg.sabqiMin + cfg.manzilMin,
    estimatedDaysForJuzAmma: cfg.juzDays,
    steps,
  };
}
