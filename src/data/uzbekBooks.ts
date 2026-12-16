import type { FormattedBookChapter } from '../utils/bookFormatter';

export type BookCategory =
  | 'barchasi'
  | 'manaviy'
  | 'mumtoz'
  | 'jahon';

export type UzbekBookChapter = FormattedBookChapter;

export interface UzbekBook {
  id: string;
  title: string;
  author: string;
  originNote: string;
  category: Exclude<BookCategory, 'barchasi'>;
  categoryLabel: string;
  totalPagesEstimate: number;
  chaptersCount: number;
  fullAssetUrl?: string;
  summary: string;
  keyTakeaway: string;
  chapters: UzbekBookChapter[];
}

export const BOOK_CATEGORIES: { id: BookCategory; label: string }[] = [
  { id: 'barchasi', label: 'Barcha kitoblar' },
  { id: 'manaviy', label: "Ma'naviy-ma'rifiy" },
  { id: 'mumtoz', label: "O'zbek mumtoz" },
  { id: 'jahon', label: 'Jahon adabiyoti' },
];

export const UZBEK_OFFLINE_BOOKS: UzbekBook[] = [
  {
    id: 'otkan-kunlar',
    title: "O'tkan kunlar",
    author: 'Abdulla Qodiriy',
    originNote: "To'liq asl roman (O'zbek romanchiligi durdonasi)",
    category: 'mumtoz',
    categoryLabel: "O'zbek mumtoz",
    totalPagesEstimate: 382,
    chaptersCount: 120,
    fullAssetUrl: '/books/otkan-kunlar.json',
    summary:
      "Otabek va Kumushbibining pok muhabbati, Yusufbek hojining yurt taqdiri haqidagi qayg'ulari va XIX asr Turkiston ijtimoiy hayotini aks ettirgan o'lmas to'liq roman.",
    keyTakeaway: "Vatan taqdiri, ota-ona hurmati va halol vijdon inson hayotining asl tayanchidir.",
    chapters: [
      {
        title: "1-qism · O'tkan kunlar (Kirish)",
        paragraphs: [
          "1264-inchi hijriy, dalv oyining o'n yettinchisi, qishki kunlarning biri, quyosh botqan, tevarakdan shom azoni eshitiladur... Marg'ilonning mashhur karvonsaroyida Toshkentlik yosh savdogar Otabekning hujrasi chirog'i yonar edi.",
        ],
      },
    ],
  },
  {
    id: 'saodat-asri-1',
    title: 'Saodat asri qissalari (1-kitob)',
    author: 'Ahmad Lutfiy Qozonchi',
    originNote: "To'liq asar (O'zbek tiliga tarjima)",
    category: 'manaviy',
    categoryLabel: "Ma'naviy-ma'rifiy",
    totalPagesEstimate: 375,
    chaptersCount: 101,
    fullAssetUrl: '/books/saodat-asri-1.json',
    summary:
      "Fil voqeasi, Makkadagi bolalik va omonatdorlik davri, ilk vahiy hamda Saodat asrining nurli tongini badiiy-tarixiy uslubda hikoya qiluvchi to'liq 1-jild asar.",
    keyTakeaway: "Go'zal xulq, sadoqat va Allohga tavakkul qalbga eng buyuk xotirjamlik olib keladi.",
    chapters: [
      {
        title: '1-qism · Saodat asri qissalari (1-kitob)',
        paragraphs: [
          "Bu muborak asar johiliyat zulmati ichra insoniyatga rahmat quyoshi porlagan davrning ilk sahifalaridan boshlab, har bir voqeani jonli tasvirlaydi.",
        ],
      },
    ],
  },
  {
    id: 'avlodlar-dovoni',
    title: 'Avlodlar dovoni',
    author: 'Pirimqul Qodirov',
    originNote: "To'liq tarixiy roman",
    category: 'mumtoz',
    categoryLabel: "O'zbek mumtoz",
    totalPagesEstimate: 640,
    chaptersCount: 104,
    fullAssetUrl: '/books/avlodlar-dovoni.json',
    summary:
      "Zahiriddin Muhammad Boburning vorisi Humoyun va nabirasi Akbar davridagi buyuk tarixiy voqealar, ilm-fan, bunyodkorlik va davlatchilik sinovlari haqida to'liq epik roman.",
    keyTakeaway: "Adolat, ma'rifat va sabr-toqat saltanat va avlodlar kelajagini mustahkamlaydi.",
    chapters: [
      {
        title: '1-qism · Avlodlar dovoni',
        paragraphs: [
          "Tarix dovonlaridan o'tgan buyuk ajdodlarimizning sinovli kunlari, ilm va adolat yo'lidagi kurashlari ushbu to'liq romanda keng yoritilgan.",
        ],
      },
    ],
  },
  {
    id: 'boburnoma',
    title: 'Boburnoma',
    author: 'Zahiriddin Muhammad Bobur',
    originNote: "To'liq jahonshumul memuar asar",
    category: 'mumtoz',
    categoryLabel: "O'zbek mumtoz",
    totalPagesEstimate: 520,
    chaptersCount: 96,
    fullAssetUrl: '/books/boburnoma.json',
    summary:
      "Buyuk davlat arbobi, shoir va mutafakkir Zahiriddin Muhammad Boburning Farg'ona, Samarqand, Kobul va Hindiston tarixi, tabiati hamda odamlari haqida o'z qo'li bilan bitgan to'liq xotiralari.",
    keyTakeaway: "Rostgo'ylik, ziyrak kuzatuvchanlik va qiyin damlarda ham tushkunlikka tushmaslik g'alaba kalitidir.",
    chapters: [
      {
        title: '1-qism · Boburnoma',
        paragraphs: [
          "Tangri taoloning inoyati bilan va hazrati on Sarvari koinotning shafoati bilan Farg'ona viloyatida o'n ikki yoshda podshoh bo'ldim...",
        ],
      },
    ],
  },
  {
    id: 'navoiy-hikmatlar',
    title: 'Hikmatlar',
    author: 'Alisher Navoiy',
    originNote: "To'liq mumtoz hikmatlar to'plami",
    category: 'manaviy',
    categoryLabel: "Ma'naviy-ma'rifiy",
    totalPagesEstimate: 145,
    chaptersCount: 64,
    fullAssetUrl: '/books/navoiy-hikmatlar.json',
    summary:
      "Hazrat Alisher Navoiy asarlaridan saralangan ilm, odob, do'stlik, halollik, kamtarlik, vaqt qadri va insoniylik haqidagi to'liq pand-nasihatlar majmuasi.",
    keyTakeaway: "Bilmaganni so'rab o'rgangan olim, orlanib so'ramagan o'ziga zolim.",
    chapters: [
      {
        title: '1-qism · Alisher Navoiy hikmatlari',
        paragraphs: [
          "Insoniyat ma'naviy xazinasining eng sara gavharlari — ilm, axloq va odamiylik bobidagi o'lmas hikmatlar.",
        ],
      },
    ],
  },
  {
    id: 'guliston',
    title: 'Guliston',
    author: "Sa'diy Sheroziy",
    originNote: "To'liq klassik tarbiyaviy asar (O'zbekcha)",
    category: 'manaviy',
    categoryLabel: "Ma'naviy-ma'rifiy",
    totalPagesEstimate: 130,
    chaptersCount: 69,
    fullAssetUrl: '/books/guliston.json',
    summary:
      "Sharqning buyuk donishmandi Sa'diy Sheroziyning podshohlar sirati, darveshlar axloqi, qanoat, sukut foydasi va tarbiya ta'siri haqidagi sakkiz bobli to'liq hikoyatlar to'plami.",
    keyTakeaway: "Donolik — ko'p gapirishda emas, o'rinli sukut saqlash va go'zal axloq ko'rsatishdadir.",
    chapters: [
      {
        title: '1-qism · Guliston',
        paragraphs: [
          "Minnat Alloh azza va jallagakim, Uning toati — Unga yaqinlik sababi, shukri esa ne'mat ziyodaligi boisi...",
        ],
      },
    ],
  },
  {
    id: 'oq-soyloq',
    title: "Oq so'yloq",
    author: 'Jek London',
    originNote: "To'liq qissa (O'zbek tiliga tarjima)",
    category: 'jahon',
    categoryLabel: 'Jahon adabiyoti',
    totalPagesEstimate: 230,
    chaptersCount: 47,
    fullAssetUrl: '/books/oq-soyloq.json',
    summary:
      "Shimolning qattiq tabiati, hayot uchun kurash, shafqatsizlik va nihoyat mehr-shafqatning vahshiy tabiatni ham yumshata olishi haqida Jek Londonning mashhur to'liq qissasi.",
    keyTakeaway: "Mehr va adolat eng qattiq qalbni ham yumshatish kuchiga ega.",
    chapters: [
      {
        title: "1-qism · Oq so'yloq",
        paragraphs: [
          "Qahraton Shimol o'rmonlarida sovuq va sukunat hukm surar, tabiat qonuni esa faqat matonatlilarni sinovdan o'tkazar edi.",
        ],
      },
    ],
  },
  {
    id: 'molxona',
    title: 'Molxona',
    author: 'Jorj Oruell',
    originNote: "To'liq allegorik qissa (O'zbek tiliga tarjima)",
    category: 'jahon',
    categoryLabel: 'Jahon adabiyoti',
    totalPagesEstimate: 112,
    chaptersCount: 15,
    fullAssetUrl: '/books/molxona.json',
    summary:
      "Jorj Oruellning adolat, erkin fikr, mas'uliyat va jamiyatdagi uyg'oqlik ahamiyatini chuqur ramzlar orqali ochib beruvchi mashhur to'liq jahon klassikasi.",
    keyTakeaway: "Ilm va xotiraga ega bo'lmagan jamiyatda haqiqat osonlikcha o'zgartirilishi mumkin.",
    chapters: [
      {
        title: '1-qism · Molxona',
        paragraphs: [
          "Mister Jons tungi chiroqlarni o'chirib yotishi bilan fermada hayvonlar orasida muhim yig'ilishga tayyorgarlik boshlandi.",
        ],
      },
    ],
  },
];

export function searchUzbekBooks(
  query: string,
  category: BookCategory = 'barchasi',
  extraBooks: UzbekBook[] = [],
): UzbekBook[] {
  const combined = [...extraBooks, ...UZBEK_OFFLINE_BOOKS];
  const clean = query.trim().toLowerCase();
  return combined.filter((book) => {
    const matchesCat = category === 'barchasi' || book.category === category;
    if (!matchesCat) return false;
    if (!clean) return true;
    const haystack = [
      book.title,
      book.author,
      book.originNote,
      book.categoryLabel,
      book.summary,
      book.keyTakeaway,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(clean);
  });
}
