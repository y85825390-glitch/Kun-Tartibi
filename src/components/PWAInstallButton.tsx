import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Download, ExternalLink, Laptop, Smartphone, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card';
}

export function PWAInstallButton({ variant = 'header' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isEmbeddedFrame, swReady, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  useEffect(() => {
    if (!showGuideModal) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowGuideModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showGuideModal]);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) return;
    }
    setShowGuideModal(true);
  };

  const standaloneUrl =
    typeof window !== 'undefined' ? window.location.href : 'http://localhost:3000';

  const modalContent =
    showGuideModal && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-title"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                setShowGuideModal(false);
              }
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 overflow-y-auto"
          >
            <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5 shadow-xl my-auto">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 id="pwa-install-title" className="text-lg font-bold text-[var(--text-primary)]">
                    Mizan ilovasini o'rnatish
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    Telefoningiz yoki noutbukingizga to'liq oflayn ilova sifatida o'rnating
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuideModal(false)}
                  aria-label="Yopish"
                  className="w-8 h-8 rounded-lg border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:border-[var(--accent)] shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-xl border border-[var(--border-highlight)] bg-[var(--bg-highlight)] px-3.5 py-2.5 flex items-center gap-2 text-xs text-[var(--accent-text)]">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {swReady
                    ? "Oflayn xizmati (Service Worker) tayyor — o'rnatilgandan so'ng internetsiz ishlaydi."
                    : "Ilova oflayn ma'lumotlar bazasi bilan qurilma xotirasida ishlashga tayyor."}
                </span>
              </div>

              {isInstallable ? (
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await install();
                    if (ok) setShowGuideModal(false);
                  }}
                  className="w-full py-3 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Hozir avtomatik o'rnatish</span>
                </button>
              ) : (
                isEmbeddedFrame && (
                  <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/35 p-4 space-y-2.5">
                    <p className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                      <strong>Muhim:</strong> Hozir ilova ichki ko'rib chiqish oynasi (preview) ichida ochilgani uchun brauzer o'rnatish oynasini cheklab turadi. O'rnatish tugmasi ishlashi uchun avval ilovani alohida tabda oching:
                    </p>
                    <a
                      href={standaloneUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors flex items-center justify-center gap-2"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Alohida oynada ochish (O'rnatish uchun)</span>
                    </a>
                  </div>
                )
              )}

              <div className="space-y-3 text-xs">
                {isIOS ? (
                  <div className="rounded-xl border border-[var(--border-highlight)] bg-[var(--bg-highlight)] p-4 space-y-1.5">
                    <div className="flex items-center gap-2 font-semibold text-[var(--accent-text)]">
                      <Smartphone className="w-4 h-4" aria-hidden="true" />
                      <span>iPhone / iPad (Safari)</span>
                    </div>
                    <p className="text-[var(--text-secondary)] leading-relaxed">
                      1. Alohida Safari tabida oching va pastki paneldagi <strong>Ulashish (Share)</strong> tugmasini bosing.
                      <br />
                      2. Pastga tushib <strong>"Asosiy ekranga qo'shish"</strong> (Add to Home Screen) ni tanlang.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-1.5">
                      <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                        <Smartphone className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                        <span>Telefon (Android / iPhone)</span>
                      </div>
                      <p className="text-[var(--text-secondary)] leading-relaxed">
                        <strong>Android (Chrome):</strong> Alohida oynada ochgandan so'ng o'ng yuqori menyuni (⋮) oching va{' '}
                        <strong>"Ilovani o'rnatish"</strong> ni bosing.
                        <br />
                        <strong>iPhone (Safari):</strong> Ulashish (Share) → <strong>"Add to Home Screen"</strong>.
                      </p>
                    </div>

                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-1.5">
                      <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                        <Laptop className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                        <span>Noutbuk / Kompyuter (Chrome / Edge)</span>
                      </div>
                      <p className="text-[var(--text-secondary)] leading-relaxed">
                        Alohida oynada ochilgach, brauzer manzil satri o'ngidagi <strong>O'rnatish belgisi (⊕)</strong> ga bosing yoki menyu (⋮) →{' '}
                        <strong>"Mizan ilovasini o'rnatish"</strong> ni tanlang.
                      </p>
                    </div>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="w-full py-2.5 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors"
              >
                Yopish
              </button>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="Ilovani telefonga yoki noutbukga o'rnatish"
        title="Ilovani o'rnatish"
        className={
          variant === 'header'
            ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0 min-h-[40px]'
            : 'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0'
        }
      >
        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>O'rnatish</span>
      </button>

      {modalContent}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-16 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-medium text-white shadow-lg">
      <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
      <span>Oflayn rejim — ma'lumotlar qurilmada saqlanmoqda</span>
    </div>
  );
}
