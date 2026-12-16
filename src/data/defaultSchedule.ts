export type WeekdayKey = 'dushanba' | 'seshanba' | 'chorshanba' | 'payshanba' | 'juma';
export type GradeClassId = '5-sinf' | '8-sinf' | '10-sinf';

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

export const GRADE_OPTIONS: { id: GradeClassId; label: string; subtitle: string }[] = [
  { id: '5-sinf', label: '5-sinf', subtitle: '8 dars · 08:30–16:50' },
  { id: '8-sinf', label: '8-sinf', subtitle: '8 dars · 08:30–16:50' },
  { id: '10-sinf', label: '10-sinf', subtitle: '7 dars · 08:30–16:00' },
];

export const SCHEDULE_WEEKDAYS: { key: WeekdayKey; title: string; dayIndex: number }[] = [
  { key: 'dushanba', title: 'Dushanba', dayIndex: 1 },
  { key: 'seshanba', title: 'Seshanba', dayIndex: 2 },
  { key: 'chorshanba', title: 'Chorshanba', dayIndex: 3 },
  { key: 'payshanba', title: 'Payshanba', dayIndex: 4 },
  { key: 'juma', title: 'Juma', dayIndex: 5 },
];

export const SCHEDULE_5_SINF: ScheduleSlot[] = [
  {
    lessonNumber: 1,
    label: '1-dars',
    timeRange: '08:30–09:15',
    days: {
      dushanba: { subject: 'Jismoniy tarbiya', teacher: 'Muhammadqodir Parpiyev' },
      seshanba: { subject: 'Matematika', teacher: 'Gulnozaxon Rasulova' },
      chorshanba: { subject: 'Ingliz tili', teacher: 'Orzuxon Solijonova' },
      payshanba: { subject: 'Chet tili', teacher: 'Oybek Boboyev' },
      juma: { subject: 'Ona tili', teacher: 'Mashrabxon Abdurahimova' },
    },
  },
  {
    lessonNumber: 2,
    label: '2-dars',
    timeRange: '09:25–10:10',
    days: {
      dushanba: { subject: 'Tarbiya', teacher: 'Muhammadjon Madazimov' },
      seshanba: { subject: 'Chet tili', teacher: 'Oybek Boboyev' },
      chorshanba: { subject: 'Tabiiy fan', teacher: 'Dilshodaxon Abdullayeva' },
      payshanba: { subject: 'Ingliz tili', teacher: 'Orzuxon Solijonova' },
      juma: { subject: 'Chet tili', teacher: 'Oybek Boboyev' },
    },
  },
  {
    lessonNumber: 3,
    label: '3-dars',
    timeRange: '10:20–11:05',
    days: {
      dushanba: { subject: 'Texnologiya', teacher: 'Abdulvosit Zokirjonov' },
      seshanba: { subject: 'Jismoniy tarbiya', teacher: 'Muhammadqodir Parpiyev' },
      chorshanba: { subject: 'Matematika', teacher: 'Gulnozaxon Rasulova' },
      payshanba: { subject: 'Matematika', teacher: 'Gulnozaxon Rasulova' },
      juma: { subject: 'Ingliz tili', teacher: 'Orzuxon Solijonova' },
    },
  },
  {
    lessonNumber: 4,
    label: '4-dars',
    timeRange: '11:15–12:00',
    days: {
      dushanba: { subject: 'Ingliz tili', teacher: 'Orzuxon Solijonova' },
      seshanba: { subject: 'Ingliz tili', teacher: 'Orzuxon Solijonova' },
      chorshanba: { subject: 'Ingliz tili', teacher: 'Orzuxon Solijonova' },
      payshanba: { subject: 'Matematika', teacher: 'Gulnozaxon Rasulova' },
      juma: null,
    },
  },
  {
    lessonNumber: 5,
    label: '5-dars',
    timeRange: '13:10–13:55',
    days: {
      dushanba: { subject: 'Tarix', teacher: 'Dilrabo Saydullayeva' },
      seshanba: { subject: 'Kitobxonlik', teacher: 'Shoxsarabegim Mirhalilova' },
      chorshanba: { subject: 'Informatika', teacher: 'Behruz Sotimov' },
      payshanba: { subject: 'Ona tili', teacher: 'Mashrabxon Abdurahimova' },
      juma: null,
    },
  },
  {
    lessonNumber: 6,
    label: '6-dars',
    timeRange: '14:05–14:50',
    days: {
      dushanba: { subject: 'Tabiiy fan', teacher: 'Dilshodaxon Abdullayeva' },
      seshanba: { subject: 'Ona tili', teacher: 'Mashrabxon Abdurahimova' },
      chorshanba: { subject: 'Shaxmat', teacher: 'Sultan Dexkanov' },
      payshanba: null,
      juma: { subject: 'Matematika', teacher: 'Gulnozaxon Rasulova' },
    },
  },
  {
    lessonNumber: 7,
    label: '7-dars',
    timeRange: '15:15–16:00',
    days: {
      dushanba: { subject: 'Matematika', teacher: 'Gulnozaxon Rasulova' },
      seshanba: { subject: 'Tarix', teacher: 'Dilrabo Saydullayeva' },
      chorshanba: { subject: 'Rus tili', teacher: 'Xusnida Gaziyeva' },
      payshanba: { subject: 'Informatika', teacher: 'Behruz Sotimov' },
      juma: { subject: 'Matematika', teacher: 'Gulnozaxon Rasulova' },
    },
  },
  {
    lessonNumber: 8,
    label: '8-dars',
    timeRange: '16:05–16:50',
    days: {
      dushanba: { subject: 'Ona tili', teacher: 'Mashrabxon Abdurahimova' },
      seshanba: { subject: 'Texnologiya', teacher: 'Abdulvosit Zokirjonov' },
      chorshanba: { subject: 'Ona tili', teacher: 'Mashrabxon Abdurahimova' },
      payshanba: { subject: 'Rus tili', teacher: 'Xusnida Gaziyeva' },
      juma: { subject: "Tasviriy san'at", teacher: 'Odiljon Ibrohimov' },
    },
  },
];

export const SCHEDULE_8_SINF: ScheduleSlot[] = [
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

export const SCHEDULE_10_SINF: ScheduleSlot[] = [
  {
    lessonNumber: 1,
    label: '1-dars',
    timeRange: '08:30–09:15',
    days: {
      dushanba: { subject: 'Matematika', teacher: 'Gulnozaxon Rasulova' },
      seshanba: { subject: 'Ona tili', teacher: 'Mashrabxon Abdurahimova' },
      chorshanba: null,
      payshanba: { subject: 'Matematika', teacher: 'Gulnozaxon Rasulova' },
      juma: { subject: 'Ingliz tili', teacher: 'Akramjon Mamajonov' },
    },
  },
  {
    lessonNumber: 2,
    label: '2-dars',
    timeRange: '09:25–10:10',
    days: {
      dushanba: null,
      seshanba: null,
      chorshanba: { subject: 'Ona tili', teacher: 'Mashrabxon Abdurahimova' },
      payshanba: { subject: 'Matematika', teacher: 'Gulnozaxon Rasulova' },
      juma: { subject: 'Ingliz tili', teacher: 'Akramjon Mamajonov' },
    },
  },
  {
    lessonNumber: 3,
    label: '3-dars',
    timeRange: '10:20–11:05',
    days: {
      dushanba: { subject: 'Ingliz tili', teacher: 'Akramjon Mamajonov' },
      seshanba: { subject: 'Ingliz tili', teacher: 'Akramjon Mamajonov' },
      chorshanba: { subject: 'Ingliz tili', teacher: 'Akramjon Mamajonov' },
      payshanba: null,
      juma: { subject: 'Matematika', teacher: 'Gulnozaxon Rasulova' },
    },
  },
  {
    lessonNumber: 4,
    label: '4-dars',
    timeRange: '11:15–12:00',
    days: {
      dushanba: { subject: 'Ingliz tili', teacher: 'Akramjon Mamajonov' },
      seshanba: { subject: 'Ingliz tili', teacher: 'Akramjon Mamajonov' },
      chorshanba: { subject: 'Ingliz tili', teacher: 'Akramjon Mamajonov' },
      payshanba: { subject: 'Tarbiya', teacher: 'Muhammadjon Madazimov' },
      juma: null,
    },
  },
  {
    lessonNumber: 5,
    label: '5-dars',
    timeRange: '13:10–13:55',
    days: {
      dushanba: { subject: 'Ona tili', teacher: 'Mashrabxon Abdurahimova' },
      seshanba: { subject: 'Matematika', teacher: 'Gulnozaxon Rasulova' },
      chorshanba: { subject: 'Matematika', teacher: 'Gulnozaxon Rasulova' },
      payshanba: { subject: 'Ingliz tili', teacher: 'Akramjon Mamajonov' },
      juma: { subject: 'Ona tili', teacher: 'Mashrabxon Abdurahimova' },
    },
  },
  {
    lessonNumber: 6,
    label: '6-dars',
    timeRange: '14:05–14:50',
    days: {
      dushanba: { subject: 'Tarbiya', teacher: 'Muhammadjon Madazimov' },
      seshanba: null,
      chorshanba: null,
      payshanba: { subject: 'Ingliz tili', teacher: 'Akramjon Mamajonov' },
      juma: null,
    },
  },
  {
    lessonNumber: 7,
    label: '7-dars',
    timeRange: '15:15–16:00',
    days: {
      dushanba: { subject: 'Tarbiya', teacher: 'Muhammadjon Madazimov' },
      seshanba: null,
      chorshanba: null,
      payshanba: null,
      juma: null,
    },
  },
];

export const SCHEDULES_BY_GRADE: Record<GradeClassId, ScheduleSlot[]> = {
  '5-sinf': SCHEDULE_5_SINF,
  '8-sinf': SCHEDULE_8_SINF,
  '10-sinf': SCHEDULE_10_SINF,
};

export const DEFAULT_WEEKLY_SCHEDULE: ScheduleSlot[] = SCHEDULE_8_SINF;

export function getDefaultScheduleForGrade(grade: GradeClassId): ScheduleSlot[] {
  return SCHEDULES_BY_GRADE[grade] ?? SCHEDULE_8_SINF;
}

export function getMondayOfWeek(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dateObj = new Date(y || 2026, (m || 12) - 1, d || 14);
  const day = dateObj.getDay(); // 0=Sun, 1=Mon
  const diffToMon = day === 0 ? -6 : 1 - day;
  const monday = new Date(dateObj);
  monday.setDate(dateObj.getDate() + diffToMon);
  return monday;
}
