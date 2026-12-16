export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface EnglishVocabWord {
  id: string;
  level: CefrLevel;
  word: string;
  ipa: string;
  partOfSpeech: string;
  uzbek: string;
  example: string;
  exampleUz: string;
}

export interface EnglishPodcastEpisode {
  id: string;
  level: CefrLevel;
  title: string;
  series: string;
  youtubeId: string;
  youtubeUrl: string;
  topicUz: string;
}

export interface BbcVideoLesson {
  id: string;
  level: CefrLevel;
  program: string;
  title: string;
  description: string;
  youtubeId: string;
  youtubeUrl: string;
  bbcUrl: string;
}

export const CEFR_LEVELS: { id: CefrLevel; title: string; subtitle: string }[] = [
  { id: 'A1', title: 'A1 · Beginner', subtitle: 'Boshlang‘ich so‘zlar va oddiy iboralar' },
  { id: 'A2', title: 'A2 · Elementary', subtitle: 'Kundalik muloqot va asosiy grammatika' },
  { id: 'B1', title: 'B1 · Intermediate', subtitle: 'Erkin suhbat, o‘qish va podkastlar' },
  { id: 'B2', title: 'B2 · Upper-Int', subtitle: 'Murakkab fikrlar va BBC yangiliklari' },
  { id: 'C1', title: 'C1 · Advanced', subtitle: 'Akademik va professional nutq' },
  { id: 'C2', title: 'C2 · Mastery', subtitle: 'Ona tili darajasidagi nozik iboralar' },
];

export const ENGLISH_VOCAB_BY_LEVEL: Record<CefrLevel, EnglishVocabWord[]> = {
  A1: [
    { id: 'a1_1', level: 'A1', word: 'Morning', ipa: '/ˈmɔː.nɪŋ/', partOfSpeech: 'noun', uzbek: 'Ertalab, tong', example: 'I wake up early every morning.', exampleUz: 'Men har kuni ertalab barvaqt uyg‘onaman.' },
    { id: 'a1_2', level: 'A1', word: 'Book', ipa: '/bʊk/', partOfSpeech: 'noun', uzbek: 'Kitob', example: 'She is reading an interesting book.', exampleUz: 'U qiziqarli kitob o‘qiyapti.' },
    { id: 'a1_3', level: 'A1', word: 'Friend', ipa: '/frend/', partOfSpeech: 'noun', uzbek: "Do'st", example: 'A good friend always helps you.', exampleUz: "Yaxshi do'st har doim yordam beradi." },
    { id: 'a1_4', level: 'A1', word: 'Learn', ipa: '/lɜːn/', partOfSpeech: 'verb', uzbek: "O'rganmoq", example: 'We learn five new words today.', exampleUz: 'Biz bugun beshta yangi so‘z o‘rganamiz.' },
    { id: 'a1_5', level: 'A1', word: 'Water', ipa: '/ˈwɔː.tər/', partOfSpeech: 'noun', uzbek: 'Suv', example: 'Drink clean water slowly.', exampleUz: 'Toza suvni shoshmasdan iching.' },
    { id: 'a1_6', level: 'A1', word: 'Kind', ipa: '/kaɪnd/', partOfSpeech: 'adj', uzbek: 'Mehribon', example: 'Be kind to your parents.', exampleUz: 'Ota-onangizga mehribon bo‘ling.' },
    { id: 'a1_7', level: 'A1', word: 'Always', ipa: '/ˈɔːl.weɪz/', partOfSpeech: 'adv', uzbek: 'Doimo', example: 'He always speaks the truth.', exampleUz: 'U doimo rost gapiradi.' },
    { id: 'a1_8', level: 'A1', word: 'Time', ipa: '/taɪm/', partOfSpeech: 'noun', uzbek: 'Vaqt', example: 'Time is our most precious gift.', exampleUz: 'Vaqt — eng qimmatli ne’matimiz.' },
  ],
  A2: [
    { id: 'a2_1', level: 'A2', word: 'Habit', ipa: '/ˈhæb.ɪt/', partOfSpeech: 'noun', uzbek: 'Odat', example: 'Reading daily is a healthy habit.', exampleUz: 'Har kuni o‘qish — foydali odat.' },
    { id: 'a2_2', level: 'A2', word: 'Improve', ipa: '/ɪmˈpruːv/', partOfSpeech: 'verb', uzbek: 'Yaxshilamoq', example: 'Practice helps you improve your English.', exampleUz: 'Mashq ingliz tilingizni yaxshilashga yordam beradi.' },
    { id: 'a2_3', level: 'A2', word: 'Schedule', ipa: '/ˈʃed.juːl/', partOfSpeech: 'noun', uzbek: 'Jadval, tartib', example: 'Follow your study schedule carefully.', exampleUz: 'O‘qish jadvalingizga diqqat bilan amal qiling.' },
    { id: 'a2_4', level: 'A2', word: 'Respect', ipa: '/rɪˈspekt/', partOfSpeech: 'noun/verb', uzbek: 'Hurmat', example: 'Students respect their teachers.', exampleUz: 'O‘quvchilar ustozlarini hurmat qiladilar.' },
    { id: 'a2_5', level: 'A2', word: 'Healthy', ipa: '/ˈhel.θi/', partOfSpeech: 'adj', uzbek: "Sog'lom", example: 'Good sleep keeps your mind healthy.', exampleUz: 'Yaxshi uyqu aqlni sog‘lom saqlaydi.' },
    { id: 'a2_6', level: 'A2', word: 'Explain', ipa: '/ɪkˈspleɪn/', partOfSpeech: 'verb', uzbek: 'Tushuntirmoq', example: 'Could you explain this rule again?', exampleUz: 'Bu qoidani yana tushuntirib bera olasizmi?' },
    { id: 'a2_7', level: 'A2', word: 'Patient', ipa: '/ˈpeɪ.ʃənt/', partOfSpeech: 'adj', uzbek: 'Sabrli', example: 'Stay patient when things feel hard.', exampleUz: 'Ishlar qiyin tuyulganda sabrli bo‘ling.' },
    { id: 'a2_8', level: 'A2', word: 'Goal', ipa: '/ɡəʊl/', partOfSpeech: 'noun', uzbek: 'Maqsad', example: 'My goal is to speak fluently.', exampleUz: 'Maqsadim — ravon gapirish.' },
  ],
  B1: [
    { id: 'b1_1', level: 'B1', word: 'Discipline', ipa: '/ˈdɪs.ə.plɪn/', partOfSpeech: 'noun', uzbek: 'Intizom', example: 'Self-discipline turns dreams into reality.', exampleUz: 'Shaxsiy intizom orzularni haqiqatga aylantiradi.' },
    { id: 'b1_2', level: 'B1', word: 'Confidence', ipa: '/ˈkɒn.fɪ.dəns/', partOfSpeech: 'noun', uzbek: 'Ishonch', example: 'Listening to podcasts builds speaking confidence.', exampleUz: 'Podkast eshitish gapirishga ishonch beradi.' },
    { id: 'b1_3', level: 'B1', word: 'Achieve', ipa: '/əˈtʃiːv/', partOfSpeech: 'verb', uzbek: 'Erishmoq', example: 'Consistent effort helps you achieve success.', exampleUz: 'Doimiy harakat muvaffaqiyatga erishishga yordam beradi.' },
    { id: 'b1_4', level: 'B1', word: 'Curious', ipa: '/ˈkjʊə.ri.əs/', partOfSpeech: 'adj', uzbek: 'Qiziquvchan', example: 'Curious learners ask thoughtful questions.', exampleUz: 'Qiziquvchan o‘rganuvchilar chuqur savollar beradilar.' },
    { id: 'b1_5', level: 'B1', word: 'Manage', ipa: '/ˈmæn.ɪdʒ/', partOfSpeech: 'verb', uzbek: 'Boshqarmoq', example: 'Learn how to manage your daily focus.', exampleUz: 'Kunlik diqqatingizni boshqarishni o‘rganing.' },
    { id: 'b1_6', level: 'B1', word: 'Honesty', ipa: '/ˈɒn.ə.sti/', partOfSpeech: 'noun', uzbek: 'Halollik, rostgo‘ylik', example: 'Honesty earns lasting trust from others.', exampleUz: 'Halollik boshqalardan mustahkam ishonch qozonadi.' },
    { id: 'b1_7', level: 'B1', word: 'Environment', ipa: '/ɪnˈvaɪ.rən.mənt/', partOfSpeech: 'noun', uzbek: 'Muhit, atrof-muhit', example: 'A quiet environment improves concentration.', exampleUz: 'Tinch muhit diqqatni jamlashni oshiradi.' },
    { id: 'b1_8', level: 'B1', word: 'Progress', ipa: '/ˈprəʊ.ɡres/', partOfSpeech: 'noun', uzbek: "O'sish, rivojlanish", example: 'Small steps every week create real progress.', exampleUz: 'Har haftalik kichik qadamlar haqiqiy o‘sish yaratadi.' },
  ],
  B2: [
    { id: 'b2_1', level: 'B2', word: 'Perseverance', ipa: '/ˌpɜː.sɪˈvɪə.rəns/', partOfSpeech: 'noun', uzbek: 'Matonat, sabot', example: 'Fluency requires patience and perseverance.', exampleUz: 'Ravonlik sabr va matonatni talab qiladi.' },
    { id: 'b2_2', level: 'B2', word: 'Perspective', ipa: '/pəˈspek.tɪv/', partOfSpeech: 'noun', uzbek: 'Nuqtayi nazar', example: 'Reading classics widens your perspective.', exampleUz: 'Mumtoz asarlar o‘qish dunyoqarashingizni kengaytiradi.' },
    { id: 'b2_3', level: 'B2', word: 'Substantial', ipa: '/səbˈstæn.ʃəl/', partOfSpeech: 'adj', uzbek: 'Sezilarli, salmoqli', example: 'She made substantial progress in listening.', exampleUz: 'U tinglab tushunishda sezilarli o‘sishga erishdi.' },
    { id: 'b2_4', level: 'B2', word: 'Reflect', ipa: '/rɪˈflekt/', partOfSpeech: 'verb', uzbek: 'Tafakkur qilmoq, tahlil qilmoq', example: 'Take five minutes to reflect on your day.', exampleUz: 'Kuningizni tahlil qilish uchun besh daqiqa ajrating.' },
    { id: 'b2_5', level: 'B2', word: 'Resilient', ipa: '/rɪˈzɪl.i.ənt/', partOfSpeech: 'adj', uzbek: 'Bardoshli, sinovga chidamli', example: 'Resilient people learn from setbacks.', exampleUz: 'Bardoshli insonlar qiyinchiliklardan saboq oladilar.' },
    { id: 'b2_6', level: 'B2', word: 'Clarify', ipa: '/ˈklær.ɪ.faɪ/', partOfSpeech: 'verb', uzbek: 'Aniqlashtirmoq', example: 'Let me clarify my main point.', exampleUz: 'Asosiy fikrimni aniqlashtirib olay.' },
    { id: 'b2_7', level: 'B2', word: 'Consistent', ipa: '/kənˈsɪs.tənt/', partOfSpeech: 'adj', uzbek: 'Izchil, barqaror', example: 'Consistent study beats cramming before exams.', exampleUz: 'Izchil o‘qish imtihon oldi shoshilishdan ustundir.' },
    { id: 'b2_8', level: 'B2', word: 'Comprehend', ipa: '/ˌkɒm.prɪˈhend/', partOfSpeech: 'verb', uzbek: 'Chuqur anglamoq', example: 'You can comprehend native speakers over time.', exampleUz: 'Vaqt o‘tishi bilan ona tili sohiblarini bemalol anglaysiz.' },
  ],
  C1: [
    { id: 'c1_1', level: 'C1', word: 'Articulate', ipa: '/ɑːˈtɪk.jə.leɪt/', partOfSpeech: 'verb/adj', uzbek: 'Ravon va aniq ifodalamoq', example: 'He can articulate complex ideas effortlessly.', exampleUz: 'U murakkab g‘oyalarni qiynalmasdan aniq ifodalay oladi.' },
    { id: 'c1_2', level: 'C1', word: 'Profound', ipa: '/prəˈfaʊnd/', partOfSpeech: 'adj', uzbek: 'Chuqur ma’noli', example: 'The book had a profound impact on his thinking.', exampleUz: 'Kitob uning tafakkuriga chuqur ta’sir ko‘rsatdi.' },
    { id: 'c1_3', level: 'C1', word: 'Meticulous', ipa: '/məˈtɪk.jə.ləs/', partOfSpeech: 'adj', uzbek: 'O‘ta sinchkov, puxta', example: 'She kept meticulous notes on every lecture.', exampleUz: 'U har bir ma’ruza bo‘yicha puxta qaydlar olib bordi.' },
    { id: 'c1_4', level: 'C1', word: 'Inevitably', ipa: '/ɪnˈev.ɪ.tə.bli/', partOfSpeech: 'adv', uzbek: 'Muqarrar ravishda', example: 'Daily reading inevitably enriches your vocabulary.', exampleUz: 'Kundalik mutolaa lug‘atingizni muqarrar boyitadi.' },
    { id: 'c1_5', level: 'C1', word: 'Discern', ipa: '/dɪˈsɜːn/', partOfSpeech: 'verb', uzbek: 'Farqlay bilmoq', example: 'Learn to discern truth from noise.', exampleUz: 'Haqiqatni shovqindan farqlay bilishni o‘rganing.' },
    { id: 'c1_6', level: 'C1', word: 'Complacent', ipa: '/kəmˈpleɪ.sənt/', partOfSpeech: 'adj', uzbek: "Xotirjamlikka berilib qolgan", example: 'Never become complacent about your growth.', exampleUz: 'O‘sishingizdan ko‘ngil to‘q qilib to‘xtab qolmang.' },
    { id: 'c1_7', level: 'C1', word: 'Nuance', ipa: '/ˈnjuː.ɑːns/', partOfSpeech: 'noun', uzbek: 'Nozik farq / tus', example: 'Advanced learners notice subtle nuances in tone.', exampleUz: 'Yuqori darajadagi o‘quvchilar ohangdagi nozik farqlarni sezadilar.' },
    { id: 'c1_8', level: 'C1', word: 'Cultivate', ipa: '/ˈkʌl.tɪ.veɪt/', partOfSpeech: 'verb', uzbek: 'Parvarishlamoq, shakllantirmoq', example: 'Cultivate gratitude and intellectual humility.', exampleUz: 'Shukronalik va ilmiy kamtarlikni shakllantiring.' },
  ],
  C2: [
    { id: 'c2_1', level: 'C2', word: 'Sagacity', ipa: '/səˈɡæs.ə.ti/', partOfSpeech: 'noun', uzbek: 'Donishmandlik, teran aql', example: 'Her decisions reflected remarkable sagacity.', exampleUz: 'Uning qarorlarida yuksak donishmandlik aks etgan edi.' },
    { id: 'c2_2', level: 'C2', word: 'Ubiquitous', ipa: '/juːˈbɪk.wɪ.təs/', partOfSpeech: 'adj', uzbek: 'Hamma yerda uchraydigan', example: 'Digital distractions have become ubiquitous today.', exampleUz: 'Raqamli chalg‘ituvchilar bugun hamma yerda uchramoqda.' },
    { id: 'c2_3', level: 'C2', word: 'Eloquence', ipa: '/ˈel.ə.kwəns/', partOfSpeech: 'noun', uzbek: 'Notiqlik, so‘zamollik', example: 'He spoke with quiet dignity and eloquence.', exampleUz: 'U sokin viqor va yuksak notiqlik bilan so‘zladi.' },
    { id: 'c2_4', level: 'C2', word: 'Indefatigable', ipa: '/ˌɪn.dɪˈfæt.ɪ.ɡə.bəl/', partOfSpeech: 'adj', uzbek: 'Charchamas, g‘ayratli', example: 'An indefatigable scholar never stops inquiring.', exampleUz: 'Toliqmas olim hech qachon izlanishdan to‘xtamaydi.' },
    { id: 'c2_5', level: 'C2', word: 'Ephemeral', ipa: '/ɪˈfem.ər.əl/', partOfSpeech: 'adj', uzbek: "O'tkinchi, qisqa muddatli", example: 'True wisdom outlasts ephemeral trends.', exampleUz: 'Haqiqiy hikmat o‘tkinchi urflardan uzoqroq yashaydi.' },
    { id: 'c2_6', level: 'C2', word: 'Equanimity', ipa: '/ˌek.wəˈnɪm.ə.ti/', partOfSpeech: 'noun', uzbek: 'Ruhiy muvozanat, vazminlik', example: 'Maintain equanimity in both triumph and trial.', exampleUz: 'Zafarda ham, sinovda ham ruhiy muvozanatni saqlang.' },
    { id: 'c2_7', level: 'C2', word: 'Elucidate', ipa: '/iˈluː.sɪ.deɪt/', partOfSpeech: 'verb', uzbek: 'Ravshan yoritib bermoq', example: 'The scholar used metaphors to elucidate the text.', exampleUz: 'Olim matnni ravshan tushuntirish uchun tashbehlar qo‘lladi.' },
    { id: 'c2_8', level: 'C2', word: 'Magnanimous', ipa: '/mæɡˈnæn.ɪ.məs/', partOfSpeech: 'adj', uzbek: 'Kengfe’l, olijanob', example: 'Be magnanimous enough to forgive swiftly.', exampleUz: 'Tez kechira oladigan darajada olijanob bo‘ling.' },
  ],
};

// Real official @bbclearningenglish YouTube podcast episodes per CEFR level
export const ENGLISH_PODCASTS: Record<CefrLevel, EnglishPodcastEpisode[]> = {
  A1: [
    {
      id: 'pod_a1_1',
      level: 'A1',
      title: 'How organised are you? | Real Easy English',
      series: 'BBC Learning English · Real Easy English',
      youtubeId: 'v8EZmbQTy8k',
      youtubeUrl: 'https://www.youtube.com/watch?v=v8EZmbQTy8k',
      topicUz: 'Tartibli bo‘lish va kunlik reja haqida sekin va tushunarli inglizcha suhbat',
    },
    {
      id: 'pod_a1_2',
      level: 'A1',
      title: 'Do you shop online often? | Real Easy English',
      series: 'BBC Learning English · Real Easy English',
      youtubeId: 'fUGRyWAyAPA',
      youtubeUrl: 'https://www.youtube.com/watch?v=fUGRyWAyAPA',
      topicUz: 'Xarid qilish odatlari haqida boshlang‘ich darajadagi jonli BBC suhbati',
    },
  ],
  A2: [
    {
      id: 'pod_a2_1',
      level: 'A2',
      title: 'Bus, train, or bike? The London to Edinburgh Challenge: Ep 2',
      series: 'BBC Learning English · Easy English Conversations',
      youtubeId: 'qnLaRJ3rZMk',
      youtubeUrl: 'https://www.youtube.com/watch?v=qnLaRJ3rZMk',
      topicUz: 'Transport, sayohat va kundalik muloqot iboralari haqida haqiqiy BBC podkasti',
    },
    {
      id: 'pod_a2_2',
      level: 'A2',
      title: 'How to talk about winter in English | Weather Words',
      series: 'BBC Learning English · Weather Words',
      youtubeId: 'EJaCDXUKbWk',
      youtubeUrl: 'https://www.youtube.com/watch?v=EJaCDXUKbWk',
      topicUz: 'Qish fasli va ob-havo haqida tabiiy inglizcha gapirish audio-video darsi',
    },
  ],
  B1: [
    {
      id: 'pod_b1_1',
      level: 'B1',
      title: 'Is breakfast the most important meal of the day? | 6 Minute English',
      series: 'BBC Learning English · 6 Minute English',
      youtubeId: 'C830bmzNjDc',
      youtubeUrl: 'https://www.youtube.com/watch?v=C830bmzNjDc',
      topicUz: "Sog'lom nonushta va kunlik quvvat haqida BBC 6 Minute English podkasti",
    },
    {
      id: 'pod_b1_2',
      level: 'B1',
      title: 'Scared to speak English? | 6 Minute English',
      series: 'BBC Learning English · 6 Minute English',
      youtubeId: 'YAsDeXcYyTg',
      youtubeUrl: 'https://www.youtube.com/watch?v=YAsDeXcYyTg',
      topicUz: "Ingliz tilida gapirishdan qo'rqishni qanday yengish haqida BBC podkasti",
    },
  ],
  B2: [
    {
      id: 'pod_b2_1',
      level: 'B2',
      title: 'Climate change might affect your coffee! | 6 Minute English',
      series: 'BBC Learning English · 6 Minute English',
      youtubeId: 'AeaSvauKFAQ',
      youtubeUrl: 'https://www.youtube.com/watch?v=AeaSvauKFAQ',
      topicUz: 'Iqlim va global jarayonlar haqida B2 darajasidagi BBC muhokamasi',
    },
    {
      id: 'pod_b2_2',
      level: 'B2',
      title: 'Ghosting hurts so much! | 6 Minute English',
      series: 'BBC Learning English · 6 Minute English',
      youtubeId: 'f2FlKi3GNvQ',
      youtubeUrl: 'https://www.youtube.com/watch?v=f2FlKi3GNvQ',
      topicUz: 'Zamonaviy muloqot psixologiyasi va yangi iboralar bo‘yicha BBC podkasti',
    },
  ],
  C1: [
    {
      id: 'pod_c1_1',
      level: 'C1',
      title: 'How can I speak English more fluently? | Ask BBC Learning English',
      series: 'BBC Learning English · Ask BBC',
      youtubeId: 'LDkvRFCm8No',
      youtubeUrl: 'https://www.youtube.com/watch?v=LDkvRFCm8No',
      topicUz: 'Ravon va tabiiy gapirish strategiyalari bo‘yicha BBC o‘qituvchilari javoblari',
    },
    {
      id: 'pod_c1_2',
      level: 'C1',
      title: "What's your favourite snack? | 6 Minute English",
      series: 'BBC Learning English · 6 Minute English',
      youtubeId: '2lxvNnGkdTo',
      youtubeUrl: 'https://www.youtube.com/watch?v=2lxvNnGkdTo',
      topicUz: 'Tabiiy inglizcha frazeologizmlar va jonli muhokama podkasti',
    },
  ],
  C2: [
    {
      id: 'pod_c2_1',
      level: 'C2',
      title: 'What is a conditional? Grammar: Conditionals with Georgie',
      series: 'BBC Learning English · Masterclass Grammar',
      youtubeId: 'fyqR1yb09CQ',
      youtubeUrl: 'https://www.youtube.com/watch?v=fyqR1yb09CQ',
      topicUz: 'Murakkab shart gaplar va nozik ma’no farqlari tahlili',
    },
    {
      id: 'pod_c2_2',
      level: 'C2',
      title: "Let's talk about parties! | Live English Lesson",
      series: 'BBC Learning English · Live Class',
      youtubeId: '8y-pS_nxf6U',
      youtubeUrl: 'https://www.youtube.com/watch?v=8y-pS_nxf6U',
      topicUz: 'Ona tili sohiblari bilan jonli BBC darsi va murakkab idiomalar',
    },
  ],
};

// Real official @bbclearningenglish YouTube Video Lessons per CEFR level
export const BBC_VIDEO_LESSONS: Record<CefrLevel, BbcVideoLesson[]> = {
  A1: [
    {
      id: 'bbc_a1_1',
      level: 'A1',
      program: 'BBC Learning English · Easy English Conversations',
      title: 'Hello and welcome! The London to Edinburgh Challenge: Ep 1',
      description: "Salomlashish, tanishish va oddiy kundalik savollar bo'yicha haqiqiy BBC video darsi.",
      youtubeId: 'O43nLSRMqHU',
      youtubeUrl: 'https://www.youtube.com/watch?v=O43nLSRMqHU',
      bbcUrl: 'https://www.youtube.com/@bbclearningenglish',
    },
    {
      id: 'bbc_a1_2',
      level: 'A1',
      program: 'BBC Learning English · Easy English Conversations',
      title: 'How to talk about your daily routine: Episode 4',
      description: "Kunlik tartib va odatlar haqida aniq va ravshan ingliz tilida so'zlashish darsi.",
      youtubeId: 'bq6GBbh3uhU',
      youtubeUrl: 'https://www.youtube.com/watch?v=bq6GBbh3uhU',
      bbcUrl: 'https://www.youtube.com/@bbclearningenglish',
    },
  ],
  A2: [
    {
      id: 'bbc_a2_1',
      level: 'A2',
      program: 'BBC Learning English · Prepositions with Georgie',
      title: 'What is a preposition? Prepositions with Georgie',
      description: "Ingliz tilidagi predloglarni to'g'ri tushunish va nutqda qo'llash darsi.",
      youtubeId: '2Nu2uLFVKHs',
      youtubeUrl: 'https://www.youtube.com/watch?v=2Nu2uLFVKHs',
      bbcUrl: 'https://www.youtube.com/@bbclearningenglish',
    },
    {
      id: 'bbc_a2_2',
      level: 'A2',
      program: 'BBC Learning English · Prepositions with Georgie',
      title: 'Prepositions of time: Prepositions with Georgie',
      description: 'Vaqt predloglari (at, on, in) ni amaliy misollar bilan mustahkamlash videosi.',
      youtubeId: 'UYjd9AU9jU8',
      youtubeUrl: 'https://www.youtube.com/watch?v=UYjd9AU9jU8',
      bbcUrl: 'https://www.youtube.com/@bbclearningenglish',
    },
  ],
  B1: [
    {
      id: 'bbc_b1_1',
      level: 'B1',
      program: 'BBC Learning English · 6 Minute English',
      title: 'Are you drinking enough water? | 6 Minute English',
      description: "Suv ichish odati va sog'liq haqidagi haqiqiy BBC video darsi va yangi so'zlar.",
      youtubeId: '7F1iJZr-p4E',
      youtubeUrl: 'https://www.youtube.com/watch?v=7F1iJZr-p4E',
      bbcUrl: 'https://www.youtube.com/@bbclearningenglish',
    },
    {
      id: 'bbc_b1_2',
      level: 'B1',
      program: 'BBC Learning English · Phrasal Verbs',
      title: 'Morning routine: Phrasal verbs with Georgie',
      description: "Ertalabki harakatlar uchun eng kerakli frazaviy fe'llar (wake up, get up) darsi.",
      youtubeId: 't25LxJkZ1Ng',
      youtubeUrl: 'https://www.youtube.com/watch?v=t25LxJkZ1Ng',
      bbcUrl: 'https://www.youtube.com/@bbclearningenglish',
    },
  ],
  B2: [
    {
      id: 'bbc_b2_1',
      level: 'B2',
      program: 'BBC Learning English · 6 Minute English',
      title: 'How reading shapes your brain | 6 Minute English',
      description: 'Kitob mutolaasi miyaga qanday ta’sir qilishi haqida BBC Learning English videosi.',
      youtubeId: '_PIlvBI9rXY',
      youtubeUrl: 'https://www.youtube.com/watch?v=_PIlvBI9rXY',
      bbcUrl: 'https://www.youtube.com/@bbclearningenglish',
    },
    {
      id: 'bbc_b2_2',
      level: 'B2',
      program: 'BBC Learning English · English Class with Sian',
      title: "Why do native speakers always use 'get'?",
      description: "Inglizlar nutqida 'get' fe'lining eng ko'p uchraydigan ma'nolari darsi.",
      youtubeId: 'P76x5kVZnv0',
      youtubeUrl: 'https://www.youtube.com/watch?v=P76x5kVZnv0',
      bbcUrl: 'https://www.youtube.com/@bbclearningenglish',
    },
  ],
  C1: [
    {
      id: 'bbc_c1_1',
      level: 'C1',
      program: 'BBC Learning English · Live English Class',
      title: 'Build your vocabulary fast: Live English Class',
      description: "Lug'at boyligini tez va samarali oshirish bo'yicha BBC jonli video darsi.",
      youtubeId: 'Mh6RLmlUtgo',
      youtubeUrl: 'https://www.youtube.com/watch?v=Mh6RLmlUtgo',
      bbcUrl: 'https://www.youtube.com/@bbclearningenglish',
    },
    {
      id: 'bbc_c1_2',
      level: 'C1',
      program: 'BBC Learning English · Learning English from the News',
      title: 'Social media ban for under 16s in the UK',
      description: 'BBC yangiliklari orqali akademik va jurnalistik leksikani o‘rganish darsi.',
      youtubeId: 'GFKmhLY66Kc',
      youtubeUrl: 'https://www.youtube.com/watch?v=GFKmhLY66Kc',
      bbcUrl: 'https://www.youtube.com/@bbclearningenglish',
    },
  ],
  C2: [
    {
      id: 'bbc_c2_1',
      level: 'C2',
      program: 'BBC Learning English · Learning English from the News',
      title: "Election victory for Spain's Conservatives",
      description: 'Siyosiy va analitik yangiliklar tili hamda murakkab iboralar tahlili.',
      youtubeId: 'Y8AsgoNhAv8',
      youtubeUrl: 'https://www.youtube.com/watch?v=Y8AsgoNhAv8',
      bbcUrl: 'https://www.youtube.com/@bbclearningenglish',
    },
    {
      id: 'bbc_c2_2',
      level: 'C2',
      program: 'BBC Learning English · Learning English from the News',
      title: 'COP31 talks end with no agreement',
      description: 'Xalqaro muzokaralar tili va C2 darajasidagi nozik leksika darsi.',
      youtubeId: 'ssEOLoy8hcw',
      youtubeUrl: 'https://www.youtube.com/watch?v=ssEOLoy8hcw',
      bbcUrl: 'https://www.youtube.com/@bbclearningenglish',
    },
  ],
};

export interface EnglishProgressSummary {
  level: CefrLevel;
  wordsMastered: number;
  totalWords: number;
  vocabPercent: number;
  podcastsCompleted: number;
  totalPodcasts: number;
  podcastPercent: number;
  avgVideoWatchPercent: number;
  overallEnglishPercent: number;
  status: 'rivojlanmoqda' | 'rivojlanmayapti';
  statusTitle: string;
  advice: string;
}

export function evaluateEnglishProgress(
  level: CefrLevel,
  masteredWordIds: string[],
  listenedPodcastIds: string[],
  videoWatchPercents: Record<string, number>,
): EnglishProgressSummary {
  const words = ENGLISH_VOCAB_BY_LEVEL[level];
  const podcasts = ENGLISH_PODCASTS[level];
  const videos = BBC_VIDEO_LESSONS[level];

  const wordsMastered = words.filter((w) => masteredWordIds.includes(w.id)).length;
  const vocabPercent = Math.round((wordsMastered / Math.max(1, words.length)) * 100);

  const podcastsCompleted = podcasts.filter(
    (p) => listenedPodcastIds.includes(p.id) || (videoWatchPercents[p.id] ?? 0) >= 75,
  ).length;
  const podcastPercent = Math.round((podcastsCompleted / Math.max(1, podcasts.length)) * 100);

  const videoPercents = videos.map((v) =>
    Math.min(100, Math.max(0, Math.round(videoWatchPercents[v.id] ?? 0))),
  );
  const avgVideoWatchPercent = Math.round(
    videoPercents.reduce((acc, n) => acc + n, 0) / Math.max(1, videoPercents.length),
  );

  const overallEnglishPercent = Math.round(
    vocabPercent * 0.4 + podcastPercent * 0.3 + avgVideoWatchPercent * 0.3,
  );

  const isGrowing =
    overallEnglishPercent >= 35 ||
    (wordsMastered >= 3 && (podcastsCompleted >= 1 || avgVideoWatchPercent >= 40));

  return {
    level,
    wordsMastered,
    totalWords: words.length,
    vocabPercent,
    podcastsCompleted,
    totalPodcasts: podcasts.length,
    podcastPercent,
    avgVideoWatchPercent,
    overallEnglishPercent,
    status: isGrowing ? 'rivojlanmoqda' : 'rivojlanmayapti',
    statusTitle: isGrowing
      ? `${level} darajangiz barqaror rivojlanmoqda (${overallEnglishPercent}%)`
      : `Diqqat: ${level} darajangiz hozircha rivojlanmayapti (${overallEnglishPercent}%)`,
    advice: isGrowing
      ? "Ajoyib davom etyapsiz! Keyingi bosqichga chiqish uchun qolgan so'zlarni talaffuzi bilan takrorlang va BBC videolarni 100% ga yetkazing."
      : "Darajangiz ko'tarilishi uchun bugun kamida 3 ta yangi so'zni talaffuzi bilan yodlang, 1 ta BBC podkast va 1 ta BBC video darsini ko'ring.",
  };
}
