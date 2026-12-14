export interface WisdomQuote {
  id: string;
  text: string;
  author: string;
  topic: 'Sabr' | 'Vaqt' | 'Ilm' | 'Ibodat' | 'Axloq' | 'Harakat';
}

export const WISDOM_QUOTES: WisdomQuote[] = [
  {
    id: 'w1',
    text: "Eng yaxshi amal — oz bo'lsa ham davomiy bo'lganidir.",
    author: 'Hadisi sharif (Imom Buxoriy)',
    topic: 'Ibodat',
  },
  {
    id: 'w2',
    text: "Vaqtingizni zoye qilmang; zero har bir nafas qaytib kelmaydigan xazinadir.",
    author: 'Hasan Basriy',
    topic: 'Vaqt',
  },
  {
    id: 'w3',
    text: "O'zini isloh qilgan kishi jamiyatni ham go'zallashtiradi.",
    author: 'Imom Gʻazzoliy',
    topic: 'Axloq',
  },
  {
    id: 'w4',
    text: "Kitob — qalbning nuri, aqlning ozuqasi va yolg'izlikdagi eng sodiq do'stdir.",
    author: 'Alisher Navoiy hikmatlaridan',
    topic: 'Ilm',
  },
  {
    id: 'w5',
    text: "Bugungi kichik intizom ertangi katta natijalarning poydevoridir.",
    author: 'Hikmatlar xazinasi',
    topic: 'Harakat',
  },
  {
    id: 'w6',
    text: "Sabr — qiyinchilikka chidashgina emas, balki yaxshilikni umid bilan kutib, harakatda davom etishdir.",
    author: 'Jaloliddin Rumiy',
    topic: 'Sabr',
  },
  {
    id: 'w7',
    text: "Kishining kamoloti uning muloyimligi, rostgo'yligi va birovlarga yetkazgan manfaatida bilinadi.",
    author: 'Abu Nasr Forobiy',
    topic: 'Axloq',
  },
  {
    id: 'w8',
    text: "Tongni shukr va ibodat bilan boshlagan kunning barakasi o'zgacha bo'ladi.",
    author: 'Xalq hikmati',
    topic: 'Ibodat',
  },
  {
    id: 'w9',
    text: "Hisobga tortilishingizdan oldin o'zingizni o'zingiz hisob-kitob qiling.",
    author: 'Hazrat Umar (r.a.)',
    topic: 'Vaqt',
  },
  {
    id: 'w10',
    text: "Sog'lom tana va tiniq aql — har bir ezgu maqsadga eltuvchi eng ishonchli qanotlardir.",
    author: 'Abu Ali ibn Sino',
    topic: 'Harakat',
  },
  {
    id: 'w11',
    text: "Qur'on qalbning bahoridir; uni har kuni ozgina bo'lsa ham tadabbur bilan o'qing.",
    author: 'Hikmatlar xazinasi',
    topic: 'Ibodat',
  },
  {
    id: 'w12',
    text: "Yaxshi so'z, tabassum va samimiy yordam — hech qanday xarajat talab qilmaydigan eng go'zal sadaqadir.",
    author: 'Odamiylik saboqlari',
    topic: 'Axloq',
  },
];
