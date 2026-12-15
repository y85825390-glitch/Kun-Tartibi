import { useState } from 'react';
import { HelpCircle, Moon, ShieldCheck } from 'lucide-react';
import {
  evaluateSleepOverrideReason,
  SLEEP_ALLOWED_REASONS_EXAMPLES,
  type SeasonInfo,
} from '../utils/sleepMode';

interface SleepModeOverlayProps {
  displayName: string;
  seasonInfo: SeasonInfo;
  xuftonTime: string;
  bedTriggerTime: string;
  onGrantTemporaryAccess: (reasonCategory?: 'ai' | 'urgent' | 'password' | 'deed') => void;
}

export function SleepModeOverlay({
  displayName,
  seasonInfo,
  xuftonTime,
  bedTriggerTime,
  onGrantTemporaryAccess,
}: SleepModeOverlayProps) {
  const [showWhyPanel, setShowWhyPanel] = useState(false);
  const [reasonInput, setReasonInput] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleReasonSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = evaluateSleepOverrideReason(reasonInput);
    setFeedback(res.feedback);
    if (res.allowed) {
      onGrantTemporaryAccess(res.matchedCategory);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sleep-mode-title"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#0e0b08] text-[#f4ebd9] p-6 sm:p-10 overflow-y-auto"
    >
      <div />

      <div className="max-w-lg w-full mx-auto text-center space-y-5 my-auto">
        <div className="w-16 h-16 rounded-2xl bg-[#2a2013] border border-[#614824] text-[#f3c87b] flex items-center justify-center mx-auto">
          <Moon className="w-8 h-8" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#f3c87b]">
            {seasonInfo.label} · Uyqu rejimi
          </span>
          <h1 id="sleep-mode-title" className="text-2xl sm:text-3xl font-bold text-[#f4ebd9]">
            Uxlash vaqti bo'ldi, {displayName}
          </h1>
          <p className="text-sm text-[#d4c5aa] leading-relaxed">
            Xufton namozi ({xuftonTime}) dan 2 soat o'tdi ({bedTriggerTime}). Tanangizga orom berish va Bomdodga tetik turish uchun ilova hozircha yopildi.
          </p>
        </div>

        {showWhyPanel && (
          <div className="rounded-2xl border border-[#4a371d] bg-[#1a140d] p-5 text-left space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#f3c87b]">
                Nima uchun yopildi?
              </div>
              <p className="text-xs text-[#d4c5aa] leading-relaxed">
                {seasonInfo.sleepHint}
              </p>
            </div>

            <form onSubmit={handleReasonSubmit} className="space-y-3 pt-2 border-t border-[#33281e]">
              <label className="block space-y-1.5">
                <span className="text-sm font-semibold text-[#f4ebd9]">
                  Nega kirmoqchisiz?
                </span>
                <textarea
                  rows={2}
                  value={reasonInput}
                  onChange={(e) => {
                    setReasonInput(e.target.value);
                    if (feedback) setFeedback(null);
                  }}
                  placeholder="Sababingizni yozing (masalan: AI dan foydali narsa so'ramoqchiman)..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#4a371d] bg-[#120e0a] text-sm text-[#f4ebd9] placeholder-[#a6957a] focus:outline-none focus:border-[#d99b3c]"
                />
              </label>

              <div className="space-y-1.5">
                <span className="text-[11px] text-[#a6957a]">Ruxsat etilgan sabablar:</span>
                <div className="flex flex-wrap gap-1.5">
                  {SLEEP_ALLOWED_REASONS_EXAMPLES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setReasonInput(item.text);
                        setFeedback(null);
                      }}
                      className="text-[11px] px-2.5 py-1 rounded-lg border border-[#3a2d1b] bg-[#241c15] text-[#e6d7bd] hover:border-[#d99b3c] transition-colors text-left"
                    >
                      {item.text}
                    </button>
                  ))}
                </div>
              </div>

              {feedback && (
                <p role="alert" className="text-xs text-amber-300 leading-relaxed">
                  {feedback}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-sm font-semibold bg-[#d99b3c] text-[#1b1207] hover:bg-[#c48729] transition-colors"
              >
                Tekshirish va 30 daqiqaga ochish
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Bottom Question Trigger: "Nimaga?" */}
      <div className="max-w-lg w-full mx-auto pt-6 flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => setShowWhyPanel((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#4a371d] bg-[#1a140d] text-xs font-medium text-[#f3c87b] hover:border-[#d99b3c] transition-colors"
        >
          <HelpCircle className="w-4 h-4" aria-hidden="true" />
          <span>Nimaga?</span>
        </button>
        <div className="flex items-center gap-1.5 text-[11px] text-[#a6957a]">
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Faqat zarur holatlarda 30 daqiqalik vaqtinchalik ruxsat beriladi</span>
        </div>
      </div>
    </div>
  );
}
