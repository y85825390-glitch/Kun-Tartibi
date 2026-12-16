import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Bot, RotateCcw, Send, ShieldCheck, User, WifiOff } from 'lucide-react';
import type { ChatMessage, DailyLog, DailySummaryStats, UserGoals } from '../types/tracker';
import { buildOfflineAssistantReply } from '../utils/offlineAssistant';
import type { DailyPrayerTimes } from '../utils/prayerTimes';
import type { SeasonInfo } from '../utils/sleepMode';
import {
  analyzeProgressAndReflections,
  calculateVisibleOverallPercent,
  GUEST_ALLOWED_SECTIONS,
  type ProgressAndReflectionsAnalysis,
} from '../utils/trackerLogic';

interface AiAssistantViewProps {
  displayName: string;
  stats: DailySummaryStats;
  allLogs: Record<string, DailyLog>;
  goals: UserGoals;
  selectedDateKey: string;
  prayerTimes?: DailyPrayerTimes;
  seasonInfo?: SeasonInfo;
  isGuest?: boolean;
  draftPrompt?: string | null;
  onConsumeDraftPrompt?: () => void;
}

const FULL_SUGGESTED_PROMPTS = [
  "Menga kunlik Qur'on yodlash (Sabaq, Sabqi, Manzil) tartibini tuzib bering.",
  "Bugungi kunlik natijam va o'zini tahlil yozuvlarim bo'yicha eng muhim 2 ta maslahat bering.",
  "Bomdod namoziga barvaqt uyg'onish uchun uyqu tartibini qanday tuzay?",
  "Vazifalarim, dars jadvali va sport o'rtasida muvozanatni qanday saqlasam bo'ladi?",
];

const GUEST_SUGGESTED_PROMPTS = [
  "Bomdod namoziga barvaqt uyg'onish uchun uyqu tartibini qanday tuzay?",
  "Namozda xushu va intizomni oshirish uchun 3 ta amaliy maslahat bering.",
  "Kunlik zikr, salovat va yaxshi amallarni muntazam bajarishga yordam bering.",
  "Ertalabki sport mashg'ulotini kundalik odatga aylantirish tartibini tuzib bering.",
];

function buildWelcomeMessage(
  displayName: string,
  isGuest: boolean,
  trend: ProgressAndReflectionsAnalysis,
): ChatMessage {
  const scopeText = isGuest
    ? "Namoz, uyqu tartibi, amallar va sport bo'yicha istalgan savolingizni yozing."
    : "Namoz, Qur'on yodlash tartibi, uyqu, vazifalar, kitob o'qish, odamiylik, o'zini tahlil qilish yoki sport bo'yicha istalgan savolingizni yozing.";

  const reflectionNote =
    !isGuest && trend.latestReflections.length > 0
      ? `\n\nMen «O'zini tahlil qilish» bo'limidagi oxirgi yozuvlaringizni ham ko'rib chiqdim va maslahatlarimda ularni albatta inobatga olaman.`
      : '';

  const declineAlert = trend.isDeclining
    ? `\n\n**Ogohlantirish:** So'nggi kunlarda kunlik ko'rsatkichingiz pasayib bormoqda (**${trend.previousAvgPercent}% → ${trend.latestPercent}%**). Nega bunday bo'layapti? Charchoq, vaqt yetishmasligi yoki chalg'ish sabab bo'layaptimi? Ayting, birga amaliy yechim topamiz!`
    : '';

  return {
    id: 'welcome',
    role: 'assistant',
    text: `Assalomu alaykum, ${displayName}! Men sizning Mizan AI maslahatchingizman. ${scopeText}${reflectionNote}${declineAlert}`,
    timestamp: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
  };
}

function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

export function AiAssistantView({
  displayName,
  stats,
  allLogs,
  goals,
  selectedDateKey,
  prayerTimes,
  seasonInfo,
  isGuest = false,
  draftPrompt = null,
  onConsumeDraftPrompt,
}: AiAssistantViewProps) {
  const trend = useMemo(
    () => analyzeProgressAndReflections(allLogs, goals, selectedDateKey, isGuest),
    [allLogs, goals, selectedDateKey, isGuest],
  );

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    buildWelcomeMessage(displayName, isGuest, trend),
  ]);
  const [input, setInput] = useState('');
  // Enable sharing Muhosaba reflections & progress trend by default for named users as requested
  const [shareMuhosabaAndTrend, setShareMuhosabaAndTrend] = useState(() => !isGuest);
  const [shareDetailedStats, setShareDetailedStats] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedText, setLastFailedText] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [buildWelcomeMessage(displayName, isGuest, trend)];
      }
      return prev;
    });
  }, [displayName, isGuest, trend]);

  useEffect(() => {
    if (draftPrompt && draftPrompt.trim()) {
      setInput(draftPrompt.trim());
      onConsumeDraftPrompt?.();
    }
  }, [draftPrompt, onConsumeDraftPrompt]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isLoading, errorMsg]);

  const buildContextSummary = () => {
    const blocks: string[] = [];

    if (shareDetailedStats) {
      const allowedSections = isGuest
        ? GUEST_ALLOWED_SECTIONS.map((k) => stats.sections[k])
        : Object.values(stats.sections);
      const lines = allowedSections.map((s) => `- ${s.title}: ${s.percent}% (${s.summary})`);
      const overall = calculateVisibleOverallPercent(stats, isGuest);
      blocks.push(
        `Foydalanuvchi: ${isGuest ? 'Mehmon' : displayName}\nSana: ${stats.dateKey}\nUmumiy natija: ${overall.overallPercent}%\n${lines.join('\n')}`,
      );
    }

    if (shareMuhosabaAndTrend && trend.summaryForAi) {
      blocks.push(trend.summaryForAi);
    }

    return blocks.join('\n\n');
  };

  const appendOfflineReply = (clean: string) => {
    const reply = buildOfflineAssistantReply({
      message: clean,
      displayName,
      isGuest,
      stats,
      trend,
      prayerTimes,
      seasonInfo,
    });
    const aiMsg: ChatMessage = {
      id: `a_${Date.now()}`,
      role: 'assistant',
      text: reply,
      timestamp: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, aiMsg]);
  };

  const requestAssistant = async (clean: string, conversationForHistory: ChatMessage[]) => {
    setErrorMsg(null);
    setLastFailedText(null);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      appendOfflineReply(clean);
      return;
    }

    setIsLoading(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 38000);

    const payloadBody = JSON.stringify({
      message: clean,
      history: conversationForHistory
        .filter((m) => m.id !== 'welcome')
        .slice(-8)
        .map((m) => ({ role: m.role, text: m.text })),
      contextSummary: buildContextSummary(),
    });

    try {
      let data: { reply?: string; error?: string } = {};
      let okResponse = false;
      let statusCode = 0;

      for (let attempt = 0; attempt < 2; attempt += 1) {
        if (attempt > 0) {
          await new Promise((r) => setTimeout(r, 700));
        }
        const response = await fetch('/api/assistant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: payloadBody,
        });
        statusCode = response.status;
        const rawText = await response.text();
        try {
          data = JSON.parse(rawText) as { reply?: string; error?: string };
        } catch {
          data = {
            error: response.ok
              ? "Serverdan kutilmagan javob keldi. Qayta urinib ko'ring."
              : `Server xatoligi (${response.status}). Qayta urinib ko'ring.`,
          };
        }
        if (response.ok && data.reply) {
          okResponse = true;
          break;
        }
        if (response.status !== 503 && response.status !== 502 && response.status !== 429) {
          break;
        }
      }

      if (!okResponse || !data.reply) {
        throw new Error(
          data.error || `Javob olishda xatolik yuz berdi (${statusCode || 'nomaʼlum'}).`,
        );
      }

      const aiMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const isNetworkOffline =
        (typeof navigator !== 'undefined' && !navigator.onLine) ||
        (err instanceof TypeError && /fetch|network/i.test(err.message));

      if (isNetworkOffline) {
        appendOfflineReply(clean);
      } else {
        const isAbort = err instanceof DOMException && err.name === 'AbortError';
        const msg = isAbort
          ? "Javob kutish vaqti tugadi. Iltimos, qayta urinib ko'ring."
          : err instanceof Error
            ? err.message
            : "AI bilan bog'lanib bo'lmadi.";
        setErrorMsg(msg);
        setLastFailedText(clean);
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIsLoading(false);
    }
  };

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: clean,
      timestamp: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');

    await requestAssistant(clean, messages);
  };

  const handleRetry = () => {
    if (!lastFailedText || isLoading) return;
    requestAssistant(lastFailedText, messages);
  };

  const handleResetChat = () => {
    if (isLoading) return;
    setErrorMsg(null);
    setLastFailedText(null);
    setMessages([buildWelcomeMessage(displayName, isGuest, trend)]);
  };

  const suggestedPrompts = isGuest ? GUEST_SUGGESTED_PROMPTS : FULL_SUGGESTED_PROMPTS;
  const isOffline = typeof navigator !== 'undefined' ? !navigator.onLine : false;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">
              Sun'iy intellekt maslahatchi
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              Shaxsiy intizom, muhosaba tahlili va kunlik rivojlanish yordamchisi
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {!isGuest && (
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={shareMuhosabaAndTrend}
                onChange={(e) => setShareMuhosabaAndTrend(e.target.checked)}
                className="w-4 h-4 accent-[var(--accent)]"
              />
              <span>O'zini tahlil kommentlari va dinamikani ulash</span>
            </label>
          )}
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={shareDetailedStats}
              onChange={(e) => setShareDetailedStats(e.target.checked)}
              className="w-4 h-4 accent-[var(--accent)]"
            />
            <span>Foiz ko'rsatkichlarini ulash</span>
          </label>
          {messages.length > 1 && (
            <button
              type="button"
              onClick={handleResetChat}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Yangi suhbat</span>
            </button>
          )}
        </div>
      </div>

      {/* Declining Progress Warning Banner */}
      {trend.isDeclining && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/35 p-4 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-0.5">
              <div className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                Diqqat: darajangiz pasayib bormoqda ({trend.previousAvgPercent}% → {trend.latestPercent}%)
              </div>
              <p className="text-xs text-amber-800 dark:text-amber-300">
                Nega so'nggi kunlarda pasayish bo'layapti? Sababini yozing — birga tahlil qilib yechim topamiz.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isLoading}
            onClick={() =>
              sendMessage(
                "So'nggi kunlarda natijalarim pasayib ketayapti. Nega bunday bo'layotganini tahlil qilib, amaliy yechim topishga yordam bering.",
              )
            }
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-amber-600 text-white hover:bg-amber-700 transition-colors whitespace-nowrap shrink-0"
          >
            Sababini tahlil qilish
          </button>
        </div>
      )}

      {/* Confidentiality & Offline Status */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
        <span className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
          <span>
            {!isGuest && shareMuhosabaAndTrend
              ? "O'zini tahlil (Muhosaba) yozuvlaringiz va natija dinamikasi shaxsiy maslahat uchun ulangan."
              : "Maxfiylik himoyalangan: shaxsiy yozuvlaringiz faqat ruxsatingiz bilan suhbatga ulanadi."}
          </span>
        </span>
        {isOffline && (
          <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-medium">
            <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
            Oflayn yordamchi faol
          </span>
        )}
      </div>

      {/* Suggested Questions */}
      <div className="flex flex-wrap gap-2">
        {suggestedPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={isLoading}
            onClick={() => sendMessage(prompt)}
            className="px-3.5 py-2 rounded-xl text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] transition-colors text-left"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Conversation */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col min-h-[420px] max-h-[580px]">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-lg bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                    : 'bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)]'
                }`}
              >
                <div>{msg.role === 'assistant' ? renderFormattedText(msg.text) : msg.text}</div>
                <div
                  className={`text-[10px] font-mono mt-1.5 ${
                    msg.role === 'user' ? 'opacity-80 text-right' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-lg bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
              <div className="w-8 h-8 rounded-lg bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="px-4 py-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
                Maslahat tayyorlanmoqda...
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mx-5 mb-3 px-4 py-2.5 rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300 flex items-center justify-between gap-3"
          >
            <span>{errorMsg}</span>
            {lastFailedText && (
              <button
                type="button"
                onClick={handleRetry}
                className="px-3 py-1 rounded-lg bg-red-600 text-white font-medium whitespace-nowrap shrink-0 hover:bg-red-700"
              >
                Qayta urinish
              </button>
            )}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-4 border-t border-[var(--border-subtle)] flex gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Maslahat so'rash uchun savolingizni yozing..."
            aria-label="Savol matni"
            className="flex-1 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>Yuborish</span>
          </button>
        </form>
      </div>
    </div>
  );
}
