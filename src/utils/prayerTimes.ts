export interface CityCoords {
  id: string;
  name: string;
  lat: number;
  lng: number;
  tzOffset: number; // hours from UTC (Uzbekistan is +5)
}

export const UZBEK_CITIES: CityCoords[] = [
  { id: 'toshkent', name: 'Toshkent', lat: 41.2995, lng: 69.2401, tzOffset: 5 },
  { id: 'namangan', name: 'Namangan', lat: 40.9983, lng: 71.6726, tzOffset: 5 },
  { id: 'andijon', name: 'Andijon', lat: 40.7821, lng: 72.3442, tzOffset: 5 },
  { id: 'fargona', name: "Farg'ona", lat: 40.3842, lng: 71.7843, tzOffset: 5 },
  { id: 'samarqand', name: 'Samarqand', lat: 39.6542, lng: 66.9597, tzOffset: 5 },
  { id: 'buxoro', name: 'Buxoro', lat: 39.7747, lng: 64.4286, tzOffset: 5 },
  { id: 'qarshi', name: 'Qarshi', lat: 38.8606, lng: 65.7891, tzOffset: 5 },
  { id: 'termiz', name: 'Termiz', lat: 37.2242, lng: 67.2783, tzOffset: 5 },
  { id: 'jizzax', name: 'Jizzax', lat: 40.1158, lng: 67.8422, tzOffset: 5 },
  { id: 'navoiy', name: 'Navoiy', lat: 40.0844, lng: 65.3792, tzOffset: 5 },
  { id: 'urganch', name: 'Urganch', lat: 41.55, lng: 60.6333, tzOffset: 5 },
  { id: 'nukus', name: 'Nukus', lat: 42.4531, lng: 59.6103, tzOffset: 5 },
];

export type AsrSchool = 'hanafi' | 'shafii';

export interface DailyPrayerTimes {
  bomdod: string;
  quyosh: string;
  peshin: string;
  asr: string;
  shom: string;
  xufton: string;
}

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

function dsin(d: number) {
  return Math.sin(d * DEG_TO_RAD);
}
function dcos(d: number) {
  return Math.cos(d * DEG_TO_RAD);
}
function dtan(d: number) {
  return Math.tan(d * DEG_TO_RAD);
}
function darcsin(x: number) {
  return Math.asin(x) * RAD_TO_DEG;
}
function darccos(x: number) {
  return Math.acos(x) * RAD_TO_DEG;
}
function darccot(x: number) {
  return Math.atan(1 / x) * RAD_TO_DEG;
}
function darctan2(y: number, x: number) {
  return Math.atan2(y, x) * RAD_TO_DEG;
}

function fixAngle(a: number) {
  const res = a - 360 * Math.floor(a / 360);
  return res < 0 ? res + 360 : res;
}

function fixHour(a: number) {
  const res = a - 24 * Math.floor(a / 24);
  return res < 0 ? res + 24 : res;
}

function julianDate(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

function sunPosition(jd: number): { decl: number; eqTime: number } {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * dsin(g) + 0.02 * dsin(2 * g));
  const e = 23.439 - 0.00000036 * D;
  const RA = darctan2(dcos(e) * dsin(L), dcos(L)) / 15;
  const eqt = q / 15 - fixHour(RA);
  const decl = darcsin(dsin(e) * dsin(L));
  return { decl, eqTime: eqt };
}

function midDay(jd: number, timeFrac: number): number {
  const { eqTime } = sunPosition(jd + timeFrac);
  return fixHour(12 - eqTime);
}

function sunAngleTime(jd: number, angle: number, lat: number, timeFrac: number, ccw: boolean): number {
  const { decl } = sunPosition(jd + timeFrac);
  const noon = midDay(jd, timeFrac);
  const num = -dsin(angle) - dsin(decl) * dsin(lat);
  const den = dcos(decl) * dcos(lat);
  const ratio = Math.min(1, Math.max(-1, num / den));
  const t = darccos(ratio) / 15;
  return noon + (ccw ? -t : t);
}

function asrTime(jd: number, factor: number, lat: number, timeFrac: number): number {
  const { decl } = sunPosition(jd + timeFrac);
  const angle = -darccot(factor + dtan(Math.abs(lat - decl)));
  return sunAngleTime(jd, angle, lat, timeFrac, false);
}

function formatHour(hourFloat: number): string {
  const hNorm = fixHour(hourFloat + 0.5 / 60);
  const hours = Math.floor(hNorm);
  const minutes = Math.floor((hNorm - hours) * 60);
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function calculatePrayerTimes(
  dateKey: string,
  cityId = 'toshkent',
  school: AsrSchool = 'hanafi',
  customOverrides?: Partial<DailyPrayerTimes>,
): DailyPrayerTimes {
  const city = UZBEK_CITIES.find((c) => c.id === cityId) ?? UZBEK_CITIES[0];
  const [y, m, d] = dateKey.split('-').map(Number);
  const year = y || 2026;
  const month = m || 12;
  const day = d || 14;

  const jd = julianDate(year, month, day) - city.lng / (15 * 24);

  // Uzbekistan Muslim Board (O'zbekiston Musulmonlari Idorasi) standard angles: Fajr 15-18 deg (15° matches winter ~06:18 in Tashkent), Isha 15°
  const fajrAngle = 15;
  const ishaAngle = 15;

  const fajrUTC = sunAngleTime(jd, fajrAngle, city.lat, 5 / 24, true);
  const sunriseUTC = sunAngleTime(jd, 0.833, city.lat, 6 / 24, true);
  const dhuhrUTC = midDay(jd, 12 / 24);
  const asrUTC = asrTime(jd, school === 'hanafi' ? 2 : 1, city.lat, 13 / 24);
  const maghribUTC = sunAngleTime(jd, 0.833, city.lat, 18 / 24, false);
  const ishaUTC = sunAngleTime(jd, ishaAngle, city.lat, 19 / 24, false);

  const shift = city.tzOffset - city.lng / 15;

  const computed: DailyPrayerTimes = {
    bomdod: formatHour(fajrUTC + shift),
    quyosh: formatHour(sunriseUTC + shift),
    peshin: formatHour(dhuhrUTC + shift + 2 / 60), // +2 min ihtiyat
    asr: formatHour(asrUTC + shift),
    shom: formatHour(maghribUTC + shift + 2 / 60),
    xufton: formatHour(ishaUTC + shift),
  };

  if (!customOverrides) return computed;
  return {
    bomdod: customOverrides.bomdod || computed.bomdod,
    quyosh: customOverrides.quyosh || computed.quyosh,
    peshin: customOverrides.peshin || computed.peshin,
    asr: customOverrides.asr || computed.asr,
    shom: customOverrides.shom || computed.shom,
    xufton: customOverrides.xufton || computed.xufton,
  };
}

export interface NextPrayerInfo {
  key: keyof DailyPrayerTimes;
  label: string;
  time: string;
  remainingText: string;
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function getNextPrayerInfo(
  times: DailyPrayerTimes,
  now: Date = new Date(),
): NextPrayerInfo {
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const list: { key: keyof DailyPrayerTimes; label: string; time: string }[] = [
    { key: 'bomdod', label: 'Bomdod', time: times.bomdod },
    { key: 'quyosh', label: 'Quyosh', time: times.quyosh },
    { key: 'peshin', label: 'Peshin', time: times.peshin },
    { key: 'asr', label: 'Asr', time: times.asr },
    { key: 'shom', label: 'Shom', time: times.shom },
    { key: 'xufton', label: 'Xufton', time: times.xufton },
  ];

  for (const item of list) {
    const mins = toMinutes(item.time);
    if (mins > nowMinutes) {
      const diff = mins - nowMinutes;
      const h = Math.floor(diff / 60);
      const m = diff % 60;
      return {
        key: item.key,
        label: item.label,
        time: item.time,
        remainingText: h > 0 ? `${h} soat ${m} daq qoldi` : `${m} daq qoldi`,
      };
    }
  }

  // Wrap around to tomorrow's Bomdod
  const diff = 24 * 60 - nowMinutes + toMinutes(times.bomdod);
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  return {
    key: 'bomdod',
    label: 'Bomdod (ertaga)',
    time: times.bomdod,
    remainingText: h > 0 ? `${h} soat ${m} daq qoldi` : `${m} daq qoldi`,
  };
}
