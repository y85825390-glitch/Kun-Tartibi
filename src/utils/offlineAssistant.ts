import type { DailyPrayerTimes } from './prayerTimes';
import type { SeasonInfo } from './sleepMode';
import type { DailySummaryStats } from '../types/tracker';
import type { ProgressAndReflectionsAnalysis } from './trackerLogic';

export interface OfflineReplyInput {
  message: string;
  displayName: string;
  isGuest: boolean;
  stats: DailySummaryStats;
  trend: ProgressAndReflectionsAnalysis;
  prayerTimes?: DailyPrayerTimes;
  seasonInfo?: SeasonInfo;
}

export function buildOfflineAssistantReply({
  message,
  displayName,
  isGuest,
  stats,
  trend,
  prayerTimes,
  seasonInfo,
}: OfflineReplyInput): string {
  const q = message.toLowerCase();
  const intro = `Oflayn yordamchi rejimi (internet aloqasi yo'q): ${displayName}, savolingizni mahalliy bilimlar bazasi asosida tahlil qildim.`;

  const declineNotice = trend.isDeclining
    ? `\n\n**Diqqat — natijangiz pasaymoqda (${trend.previousAvgPercent}% → ${trend.latestPercent}%):** Nega oxirgi kunlarda bunday pasayish kuzatilmoqda? Charchoq, vaqt yetishmasligi yoki uyqu tartibi buzildimi? Eng avvalo bugun faqat 1-2 ta eng muhim amalni (Namoz va ertaroq uyquni) tiklashdan boshlaylik.`
    : '';

  const latestReflection = trend.latestReflections[trend.latestReflections.length - 1];
  const reflectionNote =
    !isGuest && latestReflection?.toImprove
      ? `\n\n**Muhosaba yozuvingizga ko'ra:** Siz «${latestReflection.toImprove}» ni yaxshilashni maqsad qilgansiz — bugun shunga 15 daqiqa alohida vaqt ajrating.`
      : '';

  if (/(qur'on|quron|yodlash|hifz|sabaq|manzil)/.test(q)) {
    return `${intro}

**Kunlik Qur'on yodlash (Hifz) tartibi:**
1. **Sabaq (yangi dars · 15–20 daq):** Bomdoddan keyin tiniq zehn bilan bugungi 5 oyat yoki 1 betni 10–15 marta qiroat bilan yodlang.
2. **Sabqi (kechagi dars · 10 daq):** Peshindan so'ng oxirgi 5–7 kunda yodlangan qismlarni xatosiz takrorlang.
3. **Manzil (eski takror · 15 daq):** Shom yoki Xuftondan keyin avvalgi juzlarni bir maromda o'qing.${declineNotice}${reflectionNote}`;
  }

  if (/(namoz|bomdod|xufton|vaqt)/.test(q)) {
    const timesLine = prayerTimes
      ? `Bugungi vaqtlar: Bomdod ${prayerTimes.bomdod}, Peshin ${prayerTimes.peshin}, Asr ${prayerTimes.asr}, Shom ${prayerTimes.shom}, Xufton ${prayerTimes.xufton}.`
      : '';
    return `${intro}

**Namoz intizomi bo'yicha tavsiya:**
${timesLine}
- Hozirgi bajarilish: ${stats.sections.namoz.summary} (${stats.sections.namoz.percent}%).
- Har bir azon vaqti kirganda ishingizni 10 daqiqaga chetga surib, avval farzni ado eting. Bomdodga oson turish uchun Xuftondan 2 soat o'tib uxlashga odatlaning.${declineNotice}${reflectionNote}`;
  }

  if (/(uyqu|uxla|dam|fasl|qish)/.test(q)) {
    const seasonText = seasonInfo
      ? `${seasonInfo.label}: ${seasonInfo.sleepHint}`
      : "Xuftondan 2 soat o'tgach uxlashga yotish tanaga eng to'g'ri orom beradi.";
    return `${intro}

**Uyqu va mavsumiy tartib:**
- ${seasonText}
- Bugungi uyqu: ${stats.sections.uyqu.summary}. Uxlashdan 30 daqiqa oldin telefon ekranini o'chiring va tahorat bilan yoting.${declineNotice}${reflectionNote}`;
  }

  if (/(odob|sunnat|suv|ko'cha|kochada|mehmon|o'tir)/.test(q)) {
    return `${intro}

**Kundalik sunnatlar va odoblar:**
- **Suv ichish:** Bismillah bilan, o'ng qo'lda, o'tirgan holda, 3 nafasda bo'lib iching va oxirida Alhamdulillah deng.
- **Ko'chada yurish:** Sokin, kibrsiz yuring, ko'zni tiying, uchraganlarga salom bering.
- **Mehmon kutish:** Ochiq chehra, pokiza dasturxon va eshikgacha kuzatib qo'yish sunnatidir.${reflectionNote}`;
  }

  const weakNames = trend.weakSections.map((w) => `${w.title} (${w.percent}%)`).join(', ');
  return `${intro}

**Bugungi umumiy holatingiz:**
- Zaifroq qolayotgan yo'nalishlar: ${weakNames || "Barcha faol bo'limlar yaxshi ketmoqda!"}
- Har kuni kichik, ammo davomiy qadam qo'ying: 5 vaqt namoz, vaqtida uyqu va kunlik muhosaba.${declineNotice}${reflectionNote}`;
}
