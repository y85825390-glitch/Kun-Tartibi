export type WeekdayKey = 'dushanba' | 'seshanba' | 'chorshanba' | 'payshanba' | 'juma';

export interface LessonCell {
  subject: string;
  teacher: string;
}

export interface ScheduleSlot {
  lessonNumber: number;
  label: string;
  timeRange: string;
  days: Record<WeekdayKey, LessonCell | null>;
}

export const SCHEDULE_WEEKDAYS: { key: WeekdayKey; title: string; dayIndex: number }[] = [
  { key: 'dushanba', title: 'Dushanba', dayIndex: 1 },
  { key: 'seshanba', title: 'Seshanba', dayIndex: 2 },
  { key: 'chorshanba', title: 'Chorshanba', dayIndex: 3 },
  { key: 'payshanba', title: 'Payshanba', dayIndex: 4 },
  { key: 'juma', title: 'Juma', dayIndex: 5 },
];

export const DEFAULT_WEEKLY_SCHEDULE: ScheduleSlot[] = [
  {
    lessonNumber: 1,
    label: '1-dars',
    timeRange: '08:30–09:15',
    days: {
      dushanba: { subject: 'Ona tili', teacher: 'Muxlisa Karimova' },
      seshanba: { subject: 'Matematika', teacher: "O'tkirbek Nasaydinov" },
      chorshanba: { subject: 'Matematika', teacher: "O'tkirbek Nasaydinov" },
      payshanba: { subject: 'Tarbiya', teacher: 'Muhammadjon Madazimov' },
      juma: { subject: 'Biologiya', teacher: 'Muhabbat Umarova' },
    },
  },
  {
    lessonNumber: 2,
    label: '2-dars',
    timeRange: '09:25–10:10',
    days: {
      dushanba: { subject: 'Tarix', teacher: 'Dilrabo Saydullayeva' },
      seshanba: { subject: 'Matematika', teacher: "Gulira'no Qodirova" },
      chorshanba: { subject: 'Matematika', teacher: "O'tkirbek Nasaydinov" },
      payshanba: { subject: 'Chet tili', teacher: 'Oybek Boboyev' },
      juma: { subject: 'Ona tili', teacher: 'Muxlisa Karimova' },
    },
  },
  {
    lessonNumber: 3,
    label: '3-dars',
    timeRange: '10:20–11:05',
    days: {
      dushanba: { subject: 'Tarbiya', teacher: 'Muhammadjon Madazimov' },
      seshanba: { subject: 'Biologiya', teacher: 'Muhabbat Umarova' },
      chorshanba: { subject: 'Chet tili', teacher: 'Oybek Boboyev' },
      payshanba: { subject: 'Matematika', teacher: "O'tkirbek Nasaydinov" },
      juma: { subject: 'Chet tili', teacher: 'Oybek Boboyev' },
    },
  },
  {
    lessonNumber: 4,
    label: '4-dars',
    timeRange: '11:15–12:00',
    days: {
      dushanba: { subject: 'Matematika', teacher: "O'tkirbek Nasaydinov" },
      seshanba: { subject: 'Kimyo', teacher: 'Nafisa Tursunova' },
      chorshanba: { subject: 'Tarix', teacher: 'Dilrabo Saydullayeva' },
      payshanba: { subject: 'Matematika', teacher: "Gulira'no Qodirova" },
      juma: { subject: 'Informatika', teacher: 'Behruz Sotimov' },
    },
  },
  {
    lessonNumber: 5,
    label: '5-dars',
    timeRange: '13:10–13:55',
    days: {
      dushanba: { subject: 'Ingliz tili', teacher: 'Akramjon Mamajonov' },
      seshanba: { subject: 'Kimyo', teacher: 'Nafisa Tursunova' },
      chorshanba: { subject: 'Ona tili', teacher: 'Muxlisa Karimova' },
      payshanba: { subject: 'Ona tili', teacher: 'Muxlisa Karimova' },
      juma: null,
    },
  },
  {
    lessonNumber: 6,
    label: '6-dars',
    timeRange: '14:05–14:50',
    days: {
      dushanba: { subject: 'Fizika', teacher: 'Abdulvosit Zokirjonov' },
      seshanba: { subject: 'Ona tili', teacher: 'Muxlisa Karimova' },
      chorshanba: { subject: 'Fizika', teacher: 'Abdulvosit Zokirjonov' },
      payshanba: { subject: 'Informatika', teacher: 'Behruz Sotimov' },
      juma: { subject: 'Ingliz tili', teacher: 'Akramjon Mamajonov' },
    },
  },
  {
    lessonNumber: 7,
    label: '7-dars',
    timeRange: '15:15–16:00',
    days: {
      dushanba: { subject: 'Ingliz tili', teacher: 'Akramjon Mamajonov' },
      seshanba: { subject: 'Ingliz tili', teacher: 'Akramjon Mamajonov' },
      chorshanba: { subject: 'Ingliz tili', teacher: 'Akramjon Mamajonov' },
      payshanba: { subject: 'Rus tili', teacher: 'Gulchehra Uzoqova' },
      juma: { subject: 'Kitobxonlik', teacher: 'Jumanazar Mirzatillayev' },
    },
  },
  {
    lessonNumber: 8,
    label: '8-dars',
    timeRange: '16:05–16:50',
    days: {
      dushanba: { subject: 'Huquq', teacher: 'Dilrabo Saydullayeva' },
      seshanba: { subject: 'Ingliz tili', teacher: 'Akramjon Mamajonov' },
      chorshanba: { subject: 'Ingliz tili', teacher: 'Akramjon Mamajonov' },
      payshanba: { subject: 'Ingliz tili', teacher: 'Akramjon Mamajonov' },
      juma: { subject: 'Matematika', teacher: "O'tkirbek Nasaydinov" },
    },
  },
];

export function getMondayOfWeek(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dateObj = new Date(y || 2026, (m || 12) - 1, d || 14);
  const day = dateObj.getDay(); // 0=Sun, 1=Mon
  const diffToMon = day === 0 ? -6 : 1 - day;
  const monday = new Date(dateObj);
  monday.setDate(dateObj.getDate() + diffToMon);
  return monday;
}
