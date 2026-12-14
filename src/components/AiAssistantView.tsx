import { useState } from 'react';
import { Bot, Send, User } from 'lucide-react';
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

export function AiAssistantView({ displayName, stats }: AiAssistantViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Assalomu alaykum, ${displayName}! Men sizning Mizan AI maslahatchingizman. Namoz, Qur'on vaqti, uyqu, vazifalar, kitob o'qish, odamiylik yoki sport bo'yicha istalgan savolingizni yozing.`,
      timestamp: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [shareStats, setShareStats] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const buildContextSummary = () => {
    if (!shareStats) return '';
    const lines = Object.values(stats.sections).map(
      (s) => `- ${s.title}: ${s.percent}% (${s.summary}, ${s.detail})`,
    );
    return `Foydalanuvchi ismi: ${displayName}\nSana: ${stats.dateKey}\nUmumiy natija: ${stats.overallPercent}%\n${lines.join('\n')}`;
  };

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || isLoading) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: clean,
      timestamp: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          history: nextMessages.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          contextSummary: buildContextSummary(),
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };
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
      const msg = err instanceof Error ? err.message : "AI bilan bog'lanib bo'lmadi.";
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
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
              Gemini asosidagi shaxsiy intizom va rivojlanish yordamchisi
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-2.5 text-xs font-medium text-[var(--text-secondary)] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={shareStats}
            onChange={(e) => setShareStats(e.target.checked)}
            className="w-4 h-4 accent-[var(--accent)]"
          />
          <span>Bugungi statistikamni maslahatga qo'shish</span>
        </label>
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
            <div className="flex items-center gap-2.5 text-xs text-[var(--text-muted)]">
              <div className="w-8 h-8 rounded-lg bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <span>Maslahat tayyorlanmoqda...</span>
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="mx-5 mb-3 px-4 py-2.5 rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300">
            {errorMsg}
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
