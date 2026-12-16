export type PoseShapeId =
  | 'hang'
  | 'pullup'
  | 'leg_raise'
  | 'pushup'
  | 'diamond_pushup'
  | 'squat'
  | 'wall_sit'
  | 'plank'
  | 'lunge'
  | 'bow_stretch'
  | 'cat_cow'
  | 'side_reach'
  | 'breath_sit'
  | 'jumping_jack'
  | 'crunch'
  | 'superman_back'
  | 'high_knee'
  | 'calf_raise'
  | 'neck_shoulder';

export type SportRoutineCategory =
  | 'barchasi'
  | 'kuch'
  | 'ertalabki'
  | 'qorin_bel'
  | 'oyoq_kardio'
  | 'qomat';

export const SPORT_ROUTINE_CATEGORIES: { id: SportRoutineCategory; label: string }[] = [
  { id: 'barchasi', label: 'Barcha mashqlar' },
  { id: 'kuch', label: 'Turnik va Kuch' },
  { id: 'ertalabki', label: "Ertalabki cho'zilish" },
  { id: 'qorin_bel', label: 'Qorin va Bel' },
  { id: 'oyoq_kardio', label: 'Oyoq va Kardio' },
  { id: 'qomat', label: 'Umurtqa va Qomat' },
];

export interface ExerciseStep {
  id: string;
  name: string;
  targetMuscles: string;
  instruction: string;
  durationSec: number;
  repsLabel: string;
  pose: PoseShapeId;
}

export interface SportWorkoutRoutine {
  id: string;
  category: Exclude<SportRoutineCategory, 'barchasi'>;
  title: string;
  subtitle: string;
  totalDurationLabel: string;
  totalMinutesRounded: number;
  difficulty: string;
  steps: ExerciseStep[];
}

export const SPORT_WORKOUTS: SportWorkoutRoutine[] = [
  {
    id: 'turnik',
    category: 'kuch',
    title: 'Turnik mashqlari (Kuch va qomat)',
    subtitle: "Orqa, qo'l, yelka va qorin mushaklarini bosqichma-bosqich chiniqtirish",
    totalDurationLabel: '03:35',
    totalMinutesRounded: 5,
    difficulty: "O'rta",
    steps: [
      {
        id: 't1',
        name: "Turnikda osilib cho'zilish",
        targetMuscles: 'Umurtqa, bilak va yelka',
        instruction: "Qo'llarni yelka kengligida qo'yib, tanani bo'sh qo'ygan holda tekis osilib turing va chuqur nafas oling.",
        durationSec: 30,
        repsLabel: '30 soniya',
        pose: 'hang',
      },
      {
        id: 't2',
        name: 'Keng tutib tortilish',
        targetMuscles: 'Keng orqa mushaklari va biceps',
        instruction: "Ko'krakni turnikka yaqinlashtirib sekin ko'tariling, nafas chiqaring va nazorat bilan pastga tushing.",
        durationSec: 40,
        repsLabel: '6–10 marta',
        pose: 'pullup',
      },
      {
        id: 't3',
        name: "Turnikda oyoq ko'tarish",
        targetMuscles: 'Qorin pressi va bel',
        instruction: "Osilib turgan holda tizzalarni ko'krak tomon ko'taring va 1 soniya ushlab turing.",
        durationSec: 35,
        repsLabel: '8–12 marta',
        pose: 'leg_raise',
      },
      {
        id: 't4',
        name: 'Tor tutib tortilish',
        targetMuscles: "Qo'l (biceps) va yelka",
        instruction: "Kaftlarni o'zingizga qaratib ushlang, tirsaklarni tanaga yaqin tutib iyagingizni turnikdan oshiring.",
        durationSec: 40,
        repsLabel: '6–10 marta',
        pose: 'pullup',
      },
      {
        id: 't5',
        name: 'Otjimaniya (Yakuniy to‘plam)',
        targetMuscles: "Ko'krak va triceps",
        instruction: "Tana bir chiziqda tekis tursin, ko'krakni yerga yaqinlashtirib kuch bilan itariling.",
        durationSec: 40,
        repsLabel: '12–15 marta',
        pose: 'pushup',
      },
      {
        id: 't6',
        name: 'Yelka va belni bo‘shashtirish',
        targetMuscles: 'Tiklanish',
        instruction: "Tinch o'tirib chuqur nafas oling va qo'l mushaklarini bo'sh qo'ying.",
        durationSec: 30,
        repsLabel: '30 soniya',
        pose: 'breath_sit',
      },
    ],
  },
  {
    id: 'ertalabki',
    category: 'ertalabki',
    title: "Ertalabki cho'zilish va badantarbiya",
    subtitle: "8 bosqichli to'liq tana uyg'otish va bo'g'imlarni yumshatish majmuasi",
    totalDurationLabel: '07:48',
    totalMinutesRounded: 8,
    difficulty: 'Yengil',
    steps: [
      {
        id: 'e1',
        name: "Tinch o'tirib chuqur nafas",
        targetMuscles: "O'pka va diqqat",
        instruction: "Orqani tik tutib o'tiring, 4 soniya burundan nafas oling va 4 soniyada sekin chiqaring.",
        durationSec: 50,
        repsLabel: '50 soniya',
        pose: 'breath_sit',
      },
      {
        id: 'e2',
        name: "Yoy cho'zilish (Back Bow)",
        targetMuscles: "Bel va ko'krak qafasi",
        instruction: "Qorinda yotib oyoq to'piqlaridan ushlang va sekin yuqoriga ko'tariling, bo'yinni zo'riqtirmang.",
        durationSec: 55,
        repsLabel: '55 soniya',
        pose: 'bow_stretch',
      },
      {
        id: 'e3',
        name: 'Umurtqani yumshatish (Cat-Cow)',
        targetMuscles: 'Umurtqa va bel',
        instruction: "To'rt oyoqlab turib orqani avval yuqoriga buking, so'ngra sekin pastga eging.",
        durationSec: 60,
        repsLabel: '10 takror',
        pose: 'cat_cow',
      },
      {
        id: 'e4',
        name: "Yon tomonlarga cho'zilish",
        targetMuscles: 'Qovurg‘a va yelka',
        instruction: "O'tirgan holda bir qo'lni yuqoriga ko'tarib qarama-qarshi tomonga ohista egiling.",
        durationSec: 60,
        repsLabel: 'Har tomonga 30s',
        pose: 'side_reach',
      },
      {
        id: 'e5',
        name: 'Hujum holatida cho‘zilish (Lunge)',
        targetMuscles: 'Son va tos bo‘g‘imi',
        instruction: "Bir oyoqni oldinga qo'yib, qo'llarni osmonga cho'zing va muvozanatni saqlang.",
        durationSec: 60,
        repsLabel: 'Har oyoqqa 30s',
        pose: 'lunge',
      },
      {
        id: 'e6',
        name: 'Chuqur o‘tirish (Mobility Squat)',
        targetMuscles: 'Tizza va to‘piq bo‘g‘imi',
        instruction: "Oyoqlarni yelka kengligida ochib chuqur o'tiring, kaftlarni ko'krak oldida tuting.",
        durationSec: 60,
        repsLabel: '60 soniya',
        pose: 'squat',
      },
      {
        id: 'e7',
        name: 'Plank barqarorligi',
        targetMuscles: 'Butun tana markazi',
        instruction: "Tirsak yoki kaftlarda tayanib, tanani boshdan tovongacha tekis saqlang.",
        durationSec: 60,
        repsLabel: '60 soniya',
        pose: 'plank',
      },
      {
        id: 'e8',
        name: 'Yengil sakrash va yakuniy nafas',
        targetMuscles: 'Qon aylanishi',
        instruction: "Oyoq-qo'llarni uyg'un ochib sakrang, so'ngra tinch nafas bilan yakunlang.",
        durationSec: 63,
        repsLabel: '63 soniya',
        pose: 'jumping_jack',
      },
    ],
  },
  {
    id: 'otjimaniya',
    category: 'kuch',
    title: "Otjimaniya va ko'krak-qo'l kuchi",
    subtitle: "Jihozsiz qo'l, yelka va ko'krak mushaklarini mustahkamlash kompleksi",
    totalDurationLabel: '04:00',
    totalMinutesRounded: 5,
    difficulty: 'Yuqori',
    steps: [
      {
        id: 'o1',
        name: 'Yelka va qo‘llarni qizdirish',
        targetMuscles: "Yelka bo'g'imi",
        instruction: "Qo'llarni oldinga va orqaga aylantirib bo'g'imlarni tayyorlang.",
        durationSec: 30,
        repsLabel: '30 soniya',
        pose: 'neck_shoulder',
      },
      {
        id: 'o2',
        name: 'Klassik otjimaniya',
        targetMuscles: "Ko'krak va yelka",
        instruction: "Kaftlarni yelka kengligida qo'yib, tanani tekis tutgan holda tushing va ko'tariling.",
        durationSec: 50,
        repsLabel: '12–20 marta',
        pose: 'pushup',
      },
      {
        id: 'o3',
        name: 'Olmos usulida tor otjimaniya',
        targetMuscles: 'Triceps va ichki ko‘krak',
        instruction: "Kaftlarni ko'krak ostida bir-biriga yaqin tutib sekin tushing va kuch bilan itariling.",
        durationSec: 45,
        repsLabel: '8–12 marta',
        pose: 'diamond_pushup',
      },
      {
        id: 'o4',
        name: 'Statik Plank ushlash',
        targetMuscles: 'Yelka va qorin barqarorligi',
        instruction: "Bilak va oyoq uchlarida tekis turing, belni pastga tashlamang.",
        durationSec: 45,
        repsLabel: '45 soniya',
        pose: 'plank',
      },
      {
        id: 'o5',
        name: 'Yakuniy klassik otjimaniya',
        targetMuscles: 'Chidamlilik',
        instruction: "Nafasni nazorat qilib oxirgi kuch bilan toza takrorlarni bajaring.",
        durationSec: 45,
        repsLabel: '10–15 marta',
        pose: 'pushup',
      },
      {
        id: 'o6',
        name: "Ko'krak va qo'l cho'zilishi",
        targetMuscles: 'Tiklanish',
        instruction: "Tinch o'tirib chuqur nafas oling va yelkalarni bo'sh qo'ying.",
        durationSec: 25,
        repsLabel: '25 soniya',
        pose: 'breath_sit',
      },
    ],
  },
  {
    id: 'qorin-press',
    category: 'qorin_bel',
    title: 'Qorin (Press) va bel mustahkamlash',
    subtitle: "Umurtqaga zarar yetkazmasdan mustahkam qorin va bel korsetini shakllantirish",
    totalDurationLabel: '03:50',
    totalMinutesRounded: 5,
    difficulty: "O'rta",
    steps: [
      {
        id: 'q1',
        name: 'Qorin pressi (Crunch)',
        targetMuscles: 'Yuqori qorin mushaklari',
        instruction: "Orqada yotib tizzalarni buking, yelkalarni yerdan ko'tarib nafas chiqaring.",
        durationSec: 45,
        repsLabel: '15–20 marta',
        pose: 'crunch',
      },
      {
        id: 'q2',
        name: 'Plank (Markaziy barqarorlik)',
        targetMuscles: 'Chuqur qorin va bel',
        instruction: "Tanani bir tekis chiziqda ushlab, qorin mushaklarini tarang saqlang.",
        durationSec: 50,
        repsLabel: '50 soniya',
        pose: 'plank',
      },
      {
        id: 'q3',
        name: "Supermen mashqi (Orqa bel)",
        targetMuscles: 'Pastki bel va umurtqa',
        instruction: "Qorinda yotib qo'l va oyoqlarni bir vaqtda ohista yuqoriga ko'taring va 2 soniya tuting.",
        durationSec: 45,
        repsLabel: '12–15 marta',
        pose: 'superman_back',
      },
      {
        id: 'q4',
        name: 'Cat-Cow (Bel yumshatish)',
        targetMuscles: 'Bel moslashuvchanligi',
        instruction: "Orqa umurtqani navbatma-navbat yuqoriga bukib va pastga yoyib nafas oling.",
        durationSec: 45,
        repsLabel: '10 takror',
        pose: 'cat_cow',
      },
      {
        id: 'q5',
        name: "Yon qorin cho'zish (Side Reach)",
        targetMuscles: 'Yon bel mushaklari',
        instruction: "Har ikki tomonga ohista egilib yon mushaklarni cho'zing.",
        durationSec: 45,
        repsLabel: '45 soniya',
        pose: 'side_reach',
      },
    ],
  },
  {
    id: 'oyoq-kuchi',
    category: 'oyoq_kardio',
    title: 'Oyoq va tizza kuchaytirish (Squat & Lunge)',
    subtitle: "Son, boldir va tizza bo'g'imlarini baquvvat qiluvchi uyda bajariladigan dars",
    totalDurationLabel: '04:15',
    totalMinutesRounded: 5,
    difficulty: "O'rta",
    steps: [
      {
        id: 'l1',
        name: "Joyida tizza ko'tarish (Qizish)",
        targetMuscles: 'Son va bo‘g‘imlar',
        instruction: "Tizzalarni navbatma-navbat bel balandligigacha ko'tarib yurish-yugurish qiling.",
        durationSec: 45,
        repsLabel: '45 soniya',
        pose: 'high_knee',
      },
      {
        id: 'l2',
        name: "Klassik o'tirib-turish (Squat)",
        targetMuscles: 'Oldingi son va dumba',
        instruction: "Orqani tekis tutib stulga o'tirgandek pastga tushing, tovon yerdan uzilmasin.",
        durationSec: 55,
        repsLabel: '15–20 marta',
        pose: 'squat',
      },
      {
        id: 'l3',
        name: 'Oldinga qadam tashlash (Lunge)',
        targetMuscles: 'Muvozanat va oyoq kuchi',
        instruction: "Navbatma-navbat o'ng va chap oyoqda oldinga qadam tashlab tizzani 90 daraja buking.",
        durationSec: 55,
        repsLabel: 'Har oyoqqa 10',
        pose: 'lunge',
      },
      {
        id: 'l4',
        name: "Oyoq uchida ko'tarilish (Calf Raise)",
        targetMuscles: 'Boldir va to‘piq',
        instruction: "Tovonlarni iloji boricha yuqoriga ko'tarib 1 soniya tuting va sekin tushing.",
        durationSec: 45,
        repsLabel: '20–25 marta',
        pose: 'calf_raise',
      },
      {
        id: 'l5',
        name: 'Statik o‘tirish (Wall Sit)',
        targetMuscles: 'Son chidamliligi',
        instruction: "90 daraja burchakda o'tirgan holatni ushlab chuqur nafas oling.",
        durationSec: 55,
        repsLabel: '55 soniya',
        pose: 'wall_sit',
      },
    ],
  },
  {
    id: 'kardio-qizish',
    category: 'oyoq_kardio',
    title: 'Kardio va Yugurishga qizish majmuasi',
    subtitle: "Yurak-qon tomir chidamliligi, nafas ochilishi va tez quvvat to'plash",
    totalDurationLabel: '03:45',
    totalMinutesRounded: 5,
    difficulty: 'Yengil-O‘rta',
    steps: [
      {
        id: 'k1',
        name: 'Yulduzcha sakrash (Jumping Jacks)',
        targetMuscles: 'Butun tana va yurak',
        instruction: "Qo'llarni tepaga ko'tarib oyoqlarni yon tomonga ochgan holda ritmik sakrang.",
        durationSec: 50,
        repsLabel: '50 soniya',
        pose: 'jumping_jack',
      },
      {
        id: 'k2',
        name: 'Tez tizza ko‘tarib yugurish (High Knees)',
        targetMuscles: 'Oyoq va nafas tizimi',
        instruction: "Joyingizda turib tizzalarni tez-tez baland ko'taring, qo'llar yugurish harakatida.",
        durationSec: 45,
        repsLabel: '45 soniya',
        pose: 'high_knee',
      },
      {
        id: 'k3',
        name: 'Dinamik Squat',
        targetMuscles: 'Oyoq va metabolizm',
        instruction: "Tinch va barqaror tezlikda 15 marta o'tirib turing.",
        durationSec: 45,
        repsLabel: '15 marta',
        pose: 'squat',
      },
      {
        id: 'k4',
        name: "Boldir qizdirish sakrashi",
        targetMuscles: "Boldir va to'piq",
        instruction: "Oyoq uchlarida yengil sakrab-ko'tarilib boldir mushaklarini qizdiring.",
        durationSec: 45,
        repsLabel: '45 soniya',
        pose: 'calf_raise',
      },
      {
        id: 'k5',
        name: 'Nafasni me’yorga keltirish',
        targetMuscles: "O'pka tiklanishi",
        instruction: "Chuqur burundan nafas olib og'izdan ohista chiqaring.",
        durationSec: 40,
        repsLabel: '40 soniya',
        pose: 'breath_sit',
      },
    ],
  },
  {
    id: 'umurtqa-qomat',
    category: 'qomat',
    title: "Umurtqa, bo'yin va qomat gimnastikasi",
    subtitle: "Dars va kompyuterda ko'p o'tiradiganlar uchun bo'yin va orqa og'rig'ini oldini olish",
    totalDurationLabel: '04:00',
    totalMinutesRounded: 5,
    difficulty: 'Yengil',
    steps: [
      {
        id: 's1',
        name: "Bo'yin va yelkalarni bo'shashtirish",
        targetMuscles: "Bo'yin va trapesiya",
        instruction: "Yelkalarni orqaga doira bo'ylab aylantiring va boshni ohista o'ng-chapga eging.",
        durationSec: 50,
        repsLabel: '50 soniya',
        pose: 'neck_shoulder',
      },
      {
        id: 's2',
        name: 'Cat-Cow (Umurtqa to‘lqini)',
        targetMuscles: 'Butun umurtqa ustuni',
        instruction: "To'rt oyoqlab orqani ohista yuqoriga ko'taring va pastga tushiring.",
        durationSec: 50,
        repsLabel: '10 takror',
        pose: 'cat_cow',
      },
      {
        id: 's3',
        name: "Yon qovurg'a ochish (Side Reach)",
        targetMuscles: 'Orqa va qovurg‘a',
        instruction: "Qo'lni bosh uzra cho'zib bel yonlarini oching.",
        durationSec: 45,
        repsLabel: '45 soniya',
        pose: 'side_reach',
      },
      {
        id: 's4',
        name: 'Orqa qomatni tiklash (Superman)',
        targetMuscles: 'Kurak va bel mushaklari',
        instruction: "Qorinda yotib ko'krak va yelkalarni ohista ko'taring, bukchayishni tuzatadi.",
        durationSec: 45,
        repsLabel: '10–12 marta',
        pose: 'superman_back',
      },
      {
        id: 's5',
        name: "To'g'ri qomatda chuqur nafas",
        targetMuscles: 'Tinchlanish',
        instruction: "Yelkalarni tekis tutib ko'z yumgan holda sokin nafas oling.",
        durationSec: 50,
        repsLabel: '50 soniya',
        pose: 'breath_sit',
      },
    ],
  },
];

export function matchWorkoutForActivity(activity: string): SportWorkoutRoutine {
  const lower = activity.toLowerCase();
  if (lower.includes('turnik')) {
    return SPORT_WORKOUTS.find((w) => w.id === 'turnik') ?? SPORT_WORKOUTS[0];
  }
  if (lower.includes('otjimaniya') || lower.includes('kuch')) {
    return SPORT_WORKOUTS.find((w) => w.id === 'otjimaniya') ?? SPORT_WORKOUTS[0];
  }
  if (lower.includes('qorin') || lower.includes('press')) {
    return SPORT_WORKOUTS.find((w) => w.id === 'qorin-press') ?? SPORT_WORKOUTS[0];
  }
  if (lower.includes('oyoq') || lower.includes('squat')) {
    return SPORT_WORKOUTS.find((w) => w.id === 'oyoq-kuchi') ?? SPORT_WORKOUTS[0];
  }
  if (lower.includes('yugurish') || lower.includes('kardio') || lower.includes('piyoda')) {
    return SPORT_WORKOUTS.find((w) => w.id === 'kardio-qizish') ?? SPORT_WORKOUTS[0];
  }
  if (lower.includes('umurtqa') || lower.includes('qomat') || lower.includes("bo'yin")) {
    return SPORT_WORKOUTS.find((w) => w.id === 'umurtqa-qomat') ?? SPORT_WORKOUTS[0];
  }
  if (lower.includes('yoga') || lower.includes('choʻzilish') || lower.includes("cho'zilish") || lower.includes('ertalab')) {
    return SPORT_WORKOUTS.find((w) => w.id === 'ertalabki') ?? SPORT_WORKOUTS[1];
  }
  return SPORT_WORKOUTS[0];
}
