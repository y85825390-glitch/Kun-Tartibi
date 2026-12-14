import { useEffect, useRef, useState } from 'react';
import { Bot, RotateCcw, Send, User } from 'lucide-react';
import type { ChatMessage, DailySummaryStats } from '../types/tracker';

interface AiAssistantViewProps {
  displayName: string;
  stats: DailySummaryStats;
}

const SUGGESTED_PROMPTS = [
  "Bugungi kunlik natijamni tahlil qilib, eng muhim 2 ta maslahat bering.",
  "Bomdod namoziga barvaqt uyg'onish uchun uyqu tartibini qanday tuzay?",
  "Qur'on tilovati va kitob o'qishga kunlik barqaror vaqt ajratishda yordam bering.",
  "Vazifalarim va sport o'rtasida muvozanatni qanday saqlasam bo'ladi?",
];

function buildWelcomeMessage(displayName: string): ChatMessage {
  return {
    id: 'welcome',
    role: 'assistant',
    text: `Assalomu alaykum, ${displayName}! Men sizning Mizan AI maslahatchingizman. Namoz, Qur'on vaqti, uyqu, vazifalar, kitob o'qish, odamiylik yoki sport bo'yicha istalgan savolingizni yozing.`,
    timestamp: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
  };
}

export function AiAssistantView({ displayName, stats }: AiAssistantViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    buildWelcomeMessage(displayName),
  ]);
  const [input, setInput] = useState('');
  const [shareStats, setShareStats] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedText, setLastFailedText] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Keep welcome greeting synced with updated displayName if conversation hasn't started
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [buildWelcomeMessage(displayName)];
      }
      return prev;
    });
  }, [displayName]);

  // Always keep newest message / loading state scrolled into view
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isLoading, errorMsg]);

  const buildContextSummary = () => {
    if (!shareStats) return '';
    const lines = Object.values(stats.sections).map(
      (s) => `- ${s.title}: ${s.percent}% (${s.summary}, ${s.detail})`,
    );
    return `Foydalanuvchi ismi: ${displayName}\nSana: ${stats.dateKey}\nUmumiy natija: ${stats.overallPercent}%\n${lines.join('\n')}`;
  };

  const requestAssistant = async (clean: string, conversationForHistory: ChatMessage[]) => {
    setErrorMsg(null);
    setLastFailedText(null);
    setIsLoading(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 45000);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: clean,
          history: conversationForHistory
            .filter((m) => m.id !== 'welcome')
            .slice(-8)
            .map((m) => ({ role: m.role, text: m.text })),
          contextSummary: buildContextSummary(),
        }),
      });

      const rawText = await response.text();
      let data: { reply?: string; error?: string } = {};
      try {
        data = JSON.parse(rawText) as { reply?: string; error?: string };
      } catch {
        throw new Error(
          response.ok
            ? "Serverdan kutilmagan javob keldi. Qayta urinib ko'ring."
            : `Server xatoligi (${response.status}). Qayta urinib ko'ring.`,
        );
      }

      if (!response.ok || !data.reply) {
        throw new Error(data.error || "Javob olishda xatolik yuz berdi.");
      }

      const aiMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      const msg = isAbort
        ? "Javob kutish vaqti tugadi. Iltimos, qayta urinib ko'ring."
        : err instanceof Error
          ? err.message
          : "AI bilan bog'lanib bo'lmadi.";
      setErrorMsg(msg);
      setLastFailedText(clean);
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
    setMessages([buildWelcomeMessage(displayName)]);
  };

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
              Shaxsiy intizom, ibodat va kunlik rivojlanish yordamchisi
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={shareStats}
              onChange={(e) => setShareStats(e.target.checked)}
              className="w-4 h-4 accent-[var(--accent)]"
            />
            <span>Bugungi statistikamni maslahatga qo'shish</span>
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

      {/* Suggested Questions */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_PROMPTS.map((prompt) => (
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
                <div>{msg.text}</div>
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
