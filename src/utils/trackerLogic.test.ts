import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeProgressAndReflections,
  calculateDailyStats,
  calculateSleepMinutes,
  calculateVisibleOverallPercent,
  createDefaultProfile,
  createEmptyDailyLog,
  DEFAULT_GOALS,
  exportToCsvString,
  exportToJsonString,
  formatMinutesAsHours,
  hashPassword,
  isViewAllowedForMode,
  sanitizeDailyLogForStorage,
  shouldShowPasswordReset,
  validateDisplayName,
} from './trackerLogic';
import { calculatePrayerTimes, getNextPrayerInfo } from './prayerTimes';
import { buildQuranMemorizationPlan, QURAN_HIFZ_TIPS } from './quranPlan';
import {
  evaluateSleepOverrideReason,
  getSeasonalSleepSchedule,
  isSleepModeWindow,
} from './sleepMode';
import {
  generateGuestHospitalityPlan,
  generateWeekendRoutine,
  isWeekendDateKey,
  SUNNAT_ETIQUETTE_CATEGORIES,
} from './routinesAndEtiquette';
import { buildOfflineAssistantReply } from './offlineAssistant';
import {
  DEFAULT_WEEKLY_SCHEDULE,
  getDefaultScheduleForGrade,
  SCHEDULE_10_SINF,
  SCHEDULE_5_SINF,
} from '../data/defaultSchedule';
import { searchUzbekBooks, UZBEK_OFFLINE_BOOKS } from '../data/uzbekBooks';
import { matchWorkoutForActivity, SPORT_WORKOUTS } from '../data/sportWorkouts';
import {
  BBC_VIDEO_LESSONS,
  CEFR_LEVELS,
  ENGLISH_PODCASTS,
  ENGLISH_VOCAB_BY_LEVEL,
  evaluateEnglishProgress,
} from '../data/englishData';
import {
  cleanBookRawText,
  cyrillicToUzbekLatin,
  isTextReadable,
  splitFullBookIntoChapters,
} from './bookFormatter';

test('calculateSleepMinutes handles overnight and same-day sleep', () => {
  assert.equal(calculateSleepMinutes('22:30', '05:30'), 420);
  assert.equal(calculateSleepMinutes('23:15', '06:00'), 405);
  assert.equal(calculateSleepMinutes('01:00', '07:30'), 390);
  assert.equal(calculateSleepMinutes('invalid', '07:30'), 0);
});

test('createEmptyDailyLog initializes sleep to normal healthy baseline', () => {
  const empty = createEmptyDailyLog('2026-12-14', 'user-1');
  assert.equal(empty.uyqu.bedTime, '22:30');
  assert.equal(empty.uyqu.wakeTime, '06:00');
  assert.equal(empty.uyqu.durationMinutes, 450);
  assert.equal(empty.uyqu.quality, 4);
  const stats = calculateDailyStats(empty);
  assert.equal(stats.sections.uyqu.percent, 100);
});

test('formatMinutesAsHours formats hours and minutes cleanly', () => {
  assert.equal(formatMinutesAsHours(420), '7 soat');
  assert.equal(formatMinutesAsHours(455), '7 soat 35 daq');
  assert.equal(formatMinutesAsHours(40), '40 daq');
});

test('calculateDailyStats computes accurate percentages for all 9 sections', () => {
  const log = createEmptyDailyLog('2026-12-14', 'user-1');
  log.namoz.bomdod = true;
  log.namoz.peshin = true;
  log.namoz.asr = true;
  log.namoz.shom = true;
  log.namoz.xufton = true;
  log.quron.minutes = 20;
  log.quron.pages = 4;
  log.uyqu.durationMinutes = 450;
  log.amallar.zikrCount = 33;
  log.amallar.salovatCount = 10;
  log.amallar.istigforCount = 33;
  log.amallar.sadaqaDone = true;
  log.amallar.parentsCareDone = true;
  log.vazifalar = [
    { id: '1', title: 'Dars tayyorlash', done: true, priority: 'muhim', timeSlot: '09:00' },
    { id: '2', title: 'Xarid', done: false, priority: 'oddiy', timeSlot: '18:00' },
  ];
  log.odamiylik.patience = true;
  log.odamiylik.kindness = true;
  log.kitob.pagesRead = 10;
  log.tahlil.mood = 4;
  log.tahlil.bestDeed = 'Ota-onamga yordam berdim';
  log.sportlar.minutes = 30;

  const stats = calculateDailyStats(log);
  assert.equal(stats.sections.namoz.percent, 100);
  assert.equal(stats.sections.quron.percent, 100);
  assert.equal(stats.sections.uyqu.percent, 100);
  assert.equal(stats.sections.amallar.percent, 100);
  assert.equal(stats.sections.vazifalar.percent, 50);
  assert.equal(stats.sections.odamiylik.percent, 40);
  assert.equal(stats.sections.kitob.percent, 50);
  assert.equal(stats.sections.tahlil.percent, 50);
  assert.equal(stats.sections.sportlar.percent, 100);
  assert.equal(stats.overallPercent, Math.round((100 + 100 + 100 + 100 + 50 + 40 + 50 + 50 + 100) / 9));

  const guestOverall = calculateVisibleOverallPercent(stats, true);
  assert.equal(guestOverall.totalSections, 4);
  assert.equal(guestOverall.overallPercent, 100);
});

test('guest mode restricts personal views while named mode allows all', () => {
  assert.equal(isViewAllowedForMode('jadval', true), false);
  assert.equal(isViewAllowedForMode('vazifalar', true), false);
  assert.equal(isViewAllowedForMode('odamiylik', true), false);
  assert.equal(isViewAllowedForMode('kitob', true), false);
  assert.equal(isViewAllowedForMode('tahlil', true), false);
  assert.equal(isViewAllowedForMode('quron', true), false);
  assert.equal(isViewAllowedForMode('english', true), false);
  assert.equal(isViewAllowedForMode('namoz', true), true);
  assert.equal(isViewAllowedForMode('uyqu', true), true);
  assert.equal(isViewAllowedForMode('amallar', true), true);
  assert.equal(isViewAllowedForMode('sportlar', true), true);
  assert.equal(isViewAllowedForMode('maslahatchi', true), true);

  assert.equal(isViewAllowedForMode('jadval', false), true);
  assert.equal(isViewAllowedForMode('quron', false), true);
  assert.equal(isViewAllowedForMode('english', false), true);
});

test('sanitizeDailyLogForStorage enforces bounds and strips invalid tasks', () => {
  const log = createEmptyDailyLog('bad-date', 'u1');
  log.namoz.sunnatCompleted = 99;
  log.quron.pages = 900;
  log.vazifalar = [
    { id: '1', title: '', done: false, priority: 'muhim', timeSlot: '' },
    { id: '2', title: 'Valid task', done: true, priority: 'orta', timeSlot: '10:00' },
  ];

  const clean = sanitizeDailyLogForStorage(log, 'user-abc');
  assert.match(clean.dateKey, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(clean.ownerId, 'user-abc');
  assert.equal(clean.namoz.sunnatCompleted, 12);
  assert.equal(clean.quron.pages, 604);
  assert.equal(clean.vazifalar.length, 1);
  assert.equal(clean.vazifalar[0].title, 'Valid task');
});

test('hashPassword is deterministic and export strings contain expected sections', async () => {
  const h1 = await hashPassword('1234');
  const h2 = await hashPassword('1234');
  const h3 = await hashPassword('9999');
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
  assert.equal(h1.length, 64);

  const profile = createDefaultProfile('u1', 'Abdulloh');
  assert.equal(profile.strictPrivacy, true);
  const log = createEmptyDailyLog('2026-12-14', 'u1');
  log.namoz.bomdod = true;
  const json = exportToJsonString(profile, { '2026-12-14': log });
  assert.ok(json.includes('Abdulloh'));
  assert.ok(json.includes('2026-12-14'));

  const csv = exportToCsvString({ '2026-12-14': log });
  assert.ok(csv.startsWith('Sana,Umumiy (%)'));
  assert.ok(csv.includes('2026-12-14'));
});

test('calculatePrayerTimes computes valid ordered HH:MM times and Hanafi vs Shafii Asr', () => {
  const hanafi = calculatePrayerTimes('2026-12-14', 'toshkent', 'hanafi');
  const shafii = calculatePrayerTimes('2026-12-14', 'toshkent', 'shafii');

  const toMin = (hhmm: string) => {
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  };

  for (const val of Object.values(hanafi)) {
    assert.match(val, /^\d{2}:\d{2}$/);
  }

  assert.ok(toMin(hanafi.bomdod) < toMin(hanafi.quyosh));
  assert.ok(toMin(hanafi.quyosh) < toMin(hanafi.peshin));
  assert.ok(toMin(hanafi.peshin) < toMin(hanafi.asr));
  assert.ok(toMin(hanafi.asr) < toMin(hanafi.shom));
  assert.ok(toMin(hanafi.shom) < toMin(hanafi.xufton));
  assert.ok(toMin(shafii.asr) < toMin(hanafi.asr));

  const next = getNextPrayerInfo(hanafi, new Date(2026, 11, 14, 13, 0));
  assert.equal(next.key, 'asr');
  assert.ok(next.remainingText.includes('qoldi'));
});

test('5-sinf, 8-sinf, and 10-sinf schedules match user screenshots', () => {
  assert.equal(DEFAULT_WEEKLY_SCHEDULE.length, 8);
  assert.equal(DEFAULT_WEEKLY_SCHEDULE[0].days.dushanba?.subject, 'Ona tili');
  assert.equal(DEFAULT_WEEKLY_SCHEDULE[4].days.juma, null);

  assert.equal(SCHEDULE_10_SINF.length, 7);
  assert.equal(SCHEDULE_10_SINF[0].days.dushanba?.subject, 'Matematika');
  assert.equal(SCHEDULE_10_SINF[0].days.dushanba?.teacher, 'Gulnozaxon Rasulova');
  assert.equal(SCHEDULE_10_SINF[1].days.dushanba, null);
  assert.equal(SCHEDULE_10_SINF[6].days.dushanba?.subject, 'Tarbiya');

  assert.equal(SCHEDULE_5_SINF.length, 8);
  assert.equal(SCHEDULE_5_SINF[0].days.dushanba?.subject, 'Jismoniy tarbiya');
  assert.equal(SCHEDULE_5_SINF[0].days.dushanba?.teacher, 'Muhammadqodir Parpiyev');
  assert.equal(SCHEDULE_5_SINF[5].days.chorshanba?.subject, 'Shaxmat');
  assert.equal(SCHEDULE_5_SINF[7].days.juma?.subject, "Tasviriy san'at");

  assert.equal(getDefaultScheduleForGrade('10-sinf').length, 7);
  assert.equal(getDefaultScheduleForGrade('5-sinf').length, 8);
});

test('uzbek full-length offline books search and bookFormatter work cleanly', () => {
  assert.ok(UZBEK_OFFLINE_BOOKS.length >= 8);
  const all = searchUzbekBooks('');
  assert.equal(all.length, UZBEK_OFFLINE_BOOKS.length);

  const qodiriy = searchUzbekBooks('Abdulla Qodiriy');
  assert.equal(qodiriy.length, 1);
  assert.equal(qodiriy[0].id, 'otkan-kunlar');
  assert.ok(qodiriy[0].chaptersCount >= 100);
  assert.equal(qodiriy[0].fullAssetUrl, '/books/otkan-kunlar.json');

  const latin = cyrillicToUzbekLatin('Саодат асри қиссалари — ўзбек тилида');
  assert.equal(latin, "Saodat asri qissalari — o'zbek tilida");

  const sampleSentences = [
    "Insonning qalb pokligi, halol mehnati va sabri uni doimo yuksaklikka olib chiqadi.",
    "Tonggi barvaqt uyg'onish, kitob mutolaa qilish va ota-onaga hurmat ko'rsatish baraka manbaidir.",
    "Ilm olish har bir kishi uchun umr bo'yi davom etadigan sharafli va foydali mashg'ulotdir.",
    "Yaxshi do'stlar bilan suhbatlashish, vaqtni qadrlash va sport bilan shug'ullanish ruhiyatni tetik tutadi.",
    "Tarixiy asarlarni o'qish orqali ajdodlarimizning donoligi, adolati va matonatidan ibrat olamiz.",
  ];
  const sampleText = Array.from({ length: 45 }, (_, i) =>
    `${i + 1}. ${sampleSentences[i % sampleSentences.length]}`,
  ).join('\n\n');
  const cleaned = cleanBookRawText(`www.ziyouz.com kutubxonasi\n12\n${sampleText}`);
  assert.equal(cleaned.includes('ziyouz.com'), false);
  assert.equal(isTextReadable(cleaned), true);
  const chapters = splitFullBookIntoChapters(cleaned, 'Sinov kitob', 15);
  assert.ok(chapters.length >= 2);
});

test('sport guided routines cover Turnik, Otjimaniya, Qorin, Oyoq, Kardio, Umurtqa, and Ertalabki', () => {
  assert.equal(SPORT_WORKOUTS.length, 7);
  assert.equal(matchWorkoutForActivity('Turnik va mashqlar').id, 'turnik');
  assert.equal(matchWorkoutForActivity('Otjimaniya va kuch').id, 'otjimaniya');
  assert.equal(matchWorkoutForActivity('Qorin (Press) mashqlari').id, 'qorin-press');
  assert.equal(matchWorkoutForActivity('Oyoq (Squat) mashqlari').id, 'oyoq-kuchi');
  assert.equal(matchWorkoutForActivity('Yugurish / Kardio').id, 'kardio-qizish');
  assert.equal(matchWorkoutForActivity('Umurtqa gimnastikasi').id, 'umurtqa-qomat');
  assert.equal(matchWorkoutForActivity('Yoga / Choʻzilish').id, 'ertalabki');
});

test('english vocabulary A1-C2 datasets have real BBC YouTube IDs and progress evaluation', () => {
  assert.equal(CEFR_LEVELS.length, 6);
  for (const lvl of CEFR_LEVELS) {
    assert.ok(ENGLISH_VOCAB_BY_LEVEL[lvl.id].length >= 8);
    assert.ok(ENGLISH_PODCASTS[lvl.id].length >= 2);
    assert.ok(BBC_VIDEO_LESSONS[lvl.id].length >= 2);
    for (const pod of ENGLISH_PODCASTS[lvl.id]) {
      assert.match(pod.youtubeId, /^[A-Za-z0-9_-]{11}$/);
    }
    for (const vid of BBC_VIDEO_LESSONS[lvl.id]) {
      assert.match(vid.youtubeId, /^[A-Za-z0-9_-]{11}$/);
    }
  }

  const stalled = evaluateEnglishProgress('B1', [], [], {});
  assert.equal(stalled.status, 'rivojlanmayapti');
  assert.equal(stalled.overallEnglishPercent, 0);

  const growing = evaluateEnglishProgress(
    'B1',
    ['b1_1', 'b1_2', 'b1_3', 'b1_4'],
    ['pod_b1_1'],
    { bbc_b1_1: 80, bbc_b1_2: 60 },
  );
  assert.equal(growing.status, 'rivojlanmoqda');
  assert.ok(growing.overallEnglishPercent >= 50);
  assert.equal(growing.avgVideoWatchPercent, 70);
});

test('validateDisplayName enforces required name with at least 2 characters', () => {
  assert.equal(validateDisplayName('').valid, false);
  assert.equal(validateDisplayName('   ').valid, false);
  assert.equal(validateDisplayName('A').valid, false);
  const res = validateDisplayName('  Abdulloh   Karimov  ');
  assert.equal(res.valid, true);
  assert.equal(res.cleaned, 'Abdulloh Karimov');
});

test('buildQuranMemorizationPlan builds 3-phase daily Hifz schedule and tips', () => {
  const plan = buildQuranMemorizationPlan('5_oyat', 'bomdod', 'Mulk surasi');
  assert.equal(plan.surahName, 'Mulk surasi');
  assert.equal(plan.steps.length, 3);
  assert.equal(plan.steps[0].id, 'sabaq');
  assert.equal(plan.steps[1].id, 'sabqi');
  assert.equal(plan.steps[2].id, 'manzil');
  assert.equal(plan.totalDailyMinutes, 45);
  assert.ok(plan.steps[0].timeWindow.includes('Bomdod'));
  assert.ok(QURAN_HIFZ_TIPS.length >= 4);
});

test('shouldShowPasswordReset activates only after > 3 lockout cycles', () => {
  assert.equal(shouldShowPasswordReset(0), false);
  assert.equal(shouldShowPasswordReset(3), false);
  assert.equal(shouldShowPasswordReset(4), true);
});

test('seasonal sleep schedule shifts by season and triggers 2h after Xufton', () => {
  const winterTimes = calculatePrayerTimes('2026-12-14', 'toshkent', 'hanafi');
  const summerTimes = calculatePrayerTimes('2026-07-15', 'toshkent', 'hanafi');
  const winterSleep = getSeasonalSleepSchedule('2026-12-14', winterTimes);
  const summerSleep = getSeasonalSleepSchedule('2026-07-15', summerTimes);

  assert.equal(winterSleep.season.key, 'qish');
  assert.equal(summerSleep.season.key, 'yoz');
  assert.notEqual(winterSleep.bedTime, summerSleep.bedTime);

  const nightWin = isSleepModeWindow(new Date(2026, 11, 14, 21, 30), winterTimes);
  assert.equal(nightWin.inSleepWindow, true);
  const dayWin = isSleepModeWindow(new Date(2026, 11, 14, 14, 0), winterTimes);
  assert.equal(dayWin.inSleepWindow, false);
});

test('evaluateSleepOverrideReason permits the 4 valid reasons and rejects irrelevant input', () => {
  assert.equal(evaluateSleepOverrideReason("Men AI dan foydali narsa so'ramoqchiman").allowed, true);
  assert.equal(evaluateSleepOverrideReason("O'ta darajada zaril ishim chiqib qoldi").allowed, true);
  assert.equal(evaluateSleepOverrideReason("Ilovani parolini yangilamoqchiman").allowed, true);
  assert.equal(evaluateSleepOverrideReason("Bir amalni belgilamabman shuning uchun").allowed, true);
  assert.equal(evaluateSleepOverrideReason("Shunchaki o'yin o'ynamoqchiman").allowed, false);
});

test('weekend routine, home guest plan, and Sunnat etiquette catalog work cleanly', () => {
  assert.equal(isWeekendDateKey('2026-12-12'), true); // Saturday
  assert.equal(isWeekendDateKey('2026-12-13'), true); // Sunday
  assert.equal(isWeekendDateKey('2026-12-14'), false); // Monday

  const times = calculatePrayerTimes('2026-12-12', 'toshkent', 'hanafi');
  const wkPlan = generateWeekendRoutine('2026-12-12', ['oila', 'quron_ilm'], 'Bog sayri', times);
  assert.ok(wkPlan.steps.length >= 5);

  const guestPlan = generateGuestHospitalityPlan('2026-12-14', 'qarindosh', '15:00', 'Osh damlash');
  assert.equal(guestPlan.hasGuestToday, true);
  assert.ok(guestPlan.steps.some((s) => s.title.includes('Osh damlash')));

  const allText = SUNNAT_ETIQUETTE_CATEGORIES.map((c) => c.title).join(' ');
  assert.ok(allText.includes("Ko'chada yurish"));
  assert.ok(allText.includes("O'tirish"));
  assert.ok(allText.includes('Suv ichish'));
});

test('analyzeProgressAndReflections detects declining progress and passes Muhosaba to AI & offline fallback', () => {
  const day1 = createEmptyDailyLog('2026-12-12', 'u1');
  day1.namoz = { ...day1.namoz, bomdod: true, peshin: true, asr: true, shom: true, xufton: true };
  day1.sportlar.minutes = 30;
  day1.tahlil.mood = 5;

  const day2 = createEmptyDailyLog('2026-12-13', 'u1');
  day2.namoz = { ...day2.namoz, bomdod: true, peshin: true };
  day2.tahlil.mood = 3;

  const day3 = createEmptyDailyLog('2026-12-14', 'u1');
  day3.uyqu.durationMinutes = 0; // drops further
  day3.tahlil = {
    mood: 2,
    bestDeed: 'Ertalab zikr qildim',
    toImprove: 'Telefonga kamroq qarash',
    gratitudeNote: 'Soglik uchun shukr',
  };

  const analysis = analyzeProgressAndReflections(
    { '2026-12-12': day1, '2026-12-13': day2, '2026-12-14': day3 },
    DEFAULT_GOALS,
    '2026-12-14',
    false,
  );
  assert.equal(analysis.isDeclining, true);
  assert.ok(analysis.summaryForAi.includes('OGOHLANTIRISH_PASAYISH'));
  assert.ok(analysis.summaryForAi.includes('Telefonga kamroq qarash'));

  const stats = calculateDailyStats(day3, DEFAULT_GOALS);
  const offlineReply = buildOfflineAssistantReply({
    message: 'Bugungi holatim qanday?',
    displayName: 'Abdulloh',
    isGuest: false,
    stats,
    trend: analysis,
  });
  assert.ok(offlineReply.includes('Oflayn yordamchi'));
  assert.ok(offlineReply.includes('pasaymoqda'));
  assert.ok(offlineReply.includes('Telefonga kamroq qarash'));
});

