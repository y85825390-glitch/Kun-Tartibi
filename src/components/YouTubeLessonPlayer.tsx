import { useEffect, useId, useRef, useState } from 'react';
import { CheckCircle2, ExternalLink, WifiOff } from 'lucide-react';

interface YouTubePlayerInstance {
  getCurrentTime?: () => number;
  getDuration?: () => number;
  destroy?: () => void;
}

interface YouTubeNamespace {
  Player: new (
    elementId: string,
    options: {
      events?: {
        onStateChange?: (ev: { data: number }) => void;
      };
    },
  ) => YouTubePlayerInstance;
  PlayerState?: {
    ENDED: number;
    PLAYING: number;
  };
}

declare global {
  interface Window {
    YT?: YouTubeNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<void> | null = null;

function ensureYouTubeIframeApi(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<void>((resolve) => {
    const existingScript = document.querySelector('script[src*="youtube.com/iframe_api"]');
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevCallback?.();
      resolve();
    };
    if (!existingScript) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => resolve();
      document.head.appendChild(script);
    }
    // Safety resolve if script takes long or offline
    window.setTimeout(resolve, 4000);
  });

  return ytApiPromise;
}

interface YouTubeLessonPlayerProps {
  lessonKey: string;
  youtubeId: string;
  youtubeUrl: string;
  title: string;
  subtitle: string;
  watchPercent: number;
  onWatchPercentChange: (lessonKey: string, nextPercent: number) => void;
  compact?: boolean;
}

export function YouTubeLessonPlayer({
  lessonKey,
  youtubeId,
  youtubeUrl,
  title,
  subtitle,
  watchPercent,
  onWatchPercentChange,
  compact = false,
}: YouTubeLessonPlayerProps) {
  const rawReactId = useId();
  const iframeId = `yt_${rawReactId.replace(/[^a-zA-Z0-9_-]/g, '')}_${lessonKey}`;
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const playerRef = useRef<YouTubePlayerInstance | null>(null);
  const pollRef = useRef<number | null>(null);
  const onPercentRef = useRef(onWatchPercentChange);
  const watchPctRef = useRef(watchPercent);

  onPercentRef.current = onWatchPercentChange;
  watchPctRef.current = watchPercent;

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!isOnline) return undefined;

    const stopPolling = () => {
      if (pollRef.current !== null) {
        window.clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };

    ensureYouTubeIframeApi().then(() => {
      if (cancelled || !window.YT?.Player) return;
      try {
        playerRef.current = new window.YT.Player(iframeId, {
          events: {
            onStateChange: (ev) => {
              const playingState = window.YT?.PlayerState?.PLAYING ?? 1;
              const endedState = window.YT?.PlayerState?.ENDED ?? 0;

              if (ev.data === endedState) {
                stopPolling();
                onPercentRef.current(lessonKey, 100);
                return;
              }

              if (ev.data === playingState) {
                stopPolling();
                pollRef.current = window.setInterval(() => {
                  const p = playerRef.current;
                  if (!p?.getCurrentTime || !p?.getDuration) return;
                  const dur = p.getDuration();
                  const cur = p.getCurrentTime();
                  if (dur > 0 && cur >= 0) {
                    const nextPct = Math.min(100, Math.round((cur / dur) * 100));
                    if (nextPct > watchPctRef.current) {
                      onPercentRef.current(lessonKey, nextPct);
                    }
                  }
                }, 1500);
              } else {
                stopPolling();
              }
            },
          },
        });
      } catch {
        // Graceful fallback if YouTube Player API attachment is blocked by sandbox
      }
    });

    return () => {
      cancelled = true;
      stopPolling();
      try {
        playerRef.current?.destroy?.();
      } catch {
        // ignore
      }
      playerRef.current = null;
    };
  }, [iframeId, isOnline, lessonKey, youtubeId]);

  const originParam =
    typeof window !== 'undefined' && window.location?.origin
      ? `&origin=${encodeURIComponent(window.location.origin)}`
      : '';

  const embedSrc = `https://www.youtube.com/embed/${youtubeId}?enablejsapi=1&rel=0&modestbranding=1${originParam}`;

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden">
      {/* Real YouTube Video Stage */}
      {isOnline ? (
        <div className={`relative w-full bg-slate-950 ${compact ? 'aspect-video' : 'aspect-video'}`}>
          <iframe
            id={iframeId}
            src={embedSrc}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
            className="w-full h-full border-0"
          />
        </div>
      ) : (
        <div className="aspect-video bg-slate-900 text-slate-200 flex flex-col items-center justify-center text-center p-6 gap-2">
          <WifiOff className="w-7 h-7 text-amber-400" />
          <div className="text-sm font-semibold">Internet aloqasi mavjud emas</div>
          <p className="text-xs text-slate-400 max-w-sm">
            Haqiqiy BBC Learning English YouTube videolarini ko'rish uchun internetga ulaning. Lug'atlar esa oflayn ishlaydi.
          </p>
        </div>
      )}

      {/* Video Metadata + Watched Percentage Bar directly below video */}
      <div className="p-4 bg-[var(--bg-surface)] border-t border-[var(--border-subtle)] space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-[var(--accent-text)] truncate">
              {subtitle}
            </div>
            <h3 className="text-sm font-bold text-[var(--text-primary)] mt-0.5 line-clamp-2">
              {title}
            </h3>
          </div>
          <a
            href={youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent)] shrink-0"
          >
            <ExternalLink className="w-3 h-3" />
            <span>YouTube</span>
          </a>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--text-secondary)] font-medium">Tomosha foizi</span>
            <span className="font-mono font-bold text-[var(--accent)]">
              Ko'rildi: {watchPercent}%
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-[var(--bg-surface-muted)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${watchPercent}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
          <span className="text-[var(--text-muted)]">
            Video ko'rilganda foiz avtomatik yangilanadi
          </span>
          <div className="flex items-center gap-1.5">
            {watchPercent < 100 ? (
              <>
                <button
                  type="button"
                  onClick={() => onWatchPercentChange(lessonKey, Math.min(100, watchPercent + 25))}
                  className="px-2.5 py-1 rounded-lg font-semibold bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent)]"
                >
                  +25%
                </button>
                <button
                  type="button"
                  onClick={() => onWatchPercentChange(lessonKey, 100)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold bg-[var(--bg-highlight)] border border-[var(--border-highlight)] text-[var(--accent-text)]"
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>100% tugatdim</span>
                </button>
              </>
            ) : (
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                To'liq ko'rildi
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
