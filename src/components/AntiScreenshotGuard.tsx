import { useCallback, useEffect, useState } from 'react';
import { ShieldAlert, X } from 'lucide-react';

interface AntiScreenshotGuardProps {
  active: boolean;
}

export function AntiScreenshotGuard({ active }: AntiScreenshotGuardProps) {
  const [warningReason, setWarningReason] = useState<string | null>(null);

  const triggerWarning = useCallback((reason: string) => {
    setWarningReason(reason);
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText('').catch(() => {});
      }
    } catch {
      // ignore clipboard errors
    }
  }, []);

  useEffect(() => {
    if (!warningReason) return;
    const timer = window.setTimeout(() => {
      setWarningReason(null);
    }, 5500);
    return () => window.clearTimeout(timer);
  }, [warningReason]);

  useEffect(() => {
    if (!active) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const isPrintScreen = e.key === 'PrintScreen' || e.code === 'PrintScreen';
      const isSnipCombo =
        (e.metaKey || e.ctrlKey) && e.shiftKey && (key === 's' || key === '3' || key === '4' || key === '5');
      const isPrintOrSave = (e.metaKey || e.ctrlKey) && (key === 'p' || key === 's');

      if (isPrintScreen || isSnipCombo || isPrintOrSave) {
        e.preventDefault();
        e.stopPropagation();
        triggerWarning(
          "OGOHLANTIRISH! Ushbu ilovada skrinshot olish, chop etish va ma'lumotlarni tashqariga chiqarish taqiqlangan!",
        );
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'PrintScreen' || e.code === 'PrintScreen') {
        e.preventDefault();
        triggerWarning(
          "OGOHLANTIRISH! Ushbu ilovada skrinshot olish taqiqlangan. Shaxsiy ma'lumotlar himoyalangan!",
        );
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      e.preventDefault();
      triggerWarning(
        "OGOHLANTIRISH! Ma'lumotlarni nusxalash yoki skrinshot olish ilova maxfiyligi sabab cheklangan!",
      );
    };

    const handleCopy = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      e.preventDefault();
      triggerWarning(
        "OGOHLANTIRISH! Ilova ichidagi ma'lumotlarni tashqariga ko'chirish taqiqlangan!",
      );
    };

    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('keyup', handleKeyUp, true);
    window.addEventListener('contextmenu', handleContextMenu, true);
    window.addEventListener('copy', handleCopy, true);

    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('keyup', handleKeyUp, true);
      window.removeEventListener('contextmenu', handleContextMenu, true);
      window.removeEventListener('copy', handleCopy, true);
    };
  }, [active, triggerWarning]);

  if (!warningReason) return null;

  return (
    <>
      {/* Protective visual veil over journal content briefly while warning is shown */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[55] bg-red-950/35 backdrop-blur-md pointer-events-none"
      />
      <div
        role="alert"
        aria-live="assertive"
        className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-xl rounded-2xl bg-red-600 text-white border-2 border-red-300 px-5 py-4 shadow-2xl flex items-start justify-between gap-3"
      >
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-6 h-6 shrink-0 mt-0.5 text-white" aria-hidden="true" />
          <div className="space-y-1">
            <div className="text-sm font-bold tracking-wide uppercase">
              Skrinshot va ko'chirish taqiqlangan
            </div>
            <p className="text-xs sm:text-sm text-red-50 leading-snug">{warningReason}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setWarningReason(null)}
          aria-label="Ogohlantirishni yopish"
          className="w-8 h-8 rounded-lg bg-red-700 hover:bg-red-800 flex items-center justify-center shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </>
  );
}
