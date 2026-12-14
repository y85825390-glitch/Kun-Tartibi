import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDailyStats,
  calculateSleepMinutes,
  createDefaultProfile,
  createEmptyDailyLog,
  exportToCsvString,
  exportToJsonString,
  formatMinutesAsHours,
  hashPassword,
  sanitizeDailyLogForStorage,
  validateDisplayName,
} from './trackerLogic';
import { calculatePrayerTimes, getNextPrayerInfo } from './prayerTimes';
import { DEFAULT_WEEKLY_SCHEDULE } from '../data/defaultSchedule';

test('calculateSleepMinutes handles overnight and same-day sleep', () => {
  assert.equal(calculateSleepMinutes('22:30', '05:30'), 420);
  assert.equal(calculateSleepMinutes('23:15', '06:00'), 405);
  assert.equal(calculateSleepMinutes('01:00', '07:30'), 390);
  assert.equal(calculateSleepMinutes('invalid', '07:30'), 0);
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

test('DEFAULT_WEEKLY_SCHEDULE matches 8 slots and Juma 5-dars is empty', () => {
  assert.equal(DEFAULT_WEEKLY_SCHEDULE.length, 8);
  assert.equal(DEFAULT_WEEKLY_SCHEDULE[0].days.dushanba?.subject, 'Ona tili');
  assert.equal(DEFAULT_WEEKLY_SCHEDULE[0].days.dushanba?.teacher, 'Muxlisa Karimova');
  assert.equal(DEFAULT_WEEKLY_SCHEDULE[4].days.juma, null);
  assert.equal(DEFAULT_WEEKLY_SCHEDULE[7].days.juma?.subject, 'Matematika');
});

test('validateDisplayName enforces required name with at least 2 characters', () => {
  assert.equal(validateDisplayName('').valid, false);
  assert.equal(validateDisplayName('   ').valid, false);
  assert.equal(validateDisplayName('A').valid, false);
  const res = validateDisplayName('  Abdulloh   Karimov  ');
  assert.equal(res.valid, true);
  assert.equal(res.cleaned, 'Abdulloh Karimov');
});
