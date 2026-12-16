import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ExternalLink,
  Headphones,
  Languages,
  TrendingUp,
  Video,
  Volume2,
} from 'lucide-react';
import {
  BBC_VIDEO_LESSONS,
  CEFR_LEVELS,
  ENGLISH_PODCASTS,
  ENGLISH_VOCAB_BY_LEVEL,
  evaluateEnglishProgress,
  type CefrLevel,
} from '../../data/englishData';
import { YouTubeLessonPlayer } from '../YouTubeLessonPlayer';

const LS_ENGLISH_STATE_KEY = 'mizan_english_vocab_state_v1';

interface SavedEnglishState {
  level: CefrLevel;
  masteredWordIds: string[];
  listenedPodcastIds: string[];
  videoWatchPercents: Record<string, number>;
}

function loadSavedEnglishState(): SavedEnglishState {
  try {
    const raw = localStorage.getItem(LS_ENGLISH_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedEnglishState>;
      const validLevel = CEFR_LEVELS.some((l) => l.id === parsed.level)
        ? (parsed.level as CefrLevel)
        : 'A1';
      return {
        level: validLevel,
        masteredWordIds: Array.isArray(parsed.masteredWordIds) ? parsed.masteredWordIds : [],
        listenedPodcastIds: Array.isArray(parsed.listenedPodcastIds) ? parsed.listenedPodcastIds : [],
        videoWatchPercents:
          parsed.videoWatchPercents && typeof parsed.videoWatchPercents === 'object'
            ? parsed.videoWatchPercents
            : {},
      };
    }
  } catch {
    // ignore
  }
  return {
    level: 'A1',
    masteredWordIds: [],
    listenedPodcastIds: [],
    videoWatchPercents: {},
  };
}

function speakWordPronunciation(text: string, onEnd?: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-GB';
    utter.rate = 0.88;
    if (onEnd) utter.onend = onEnd;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    onEnd?.();
    return false;
  }
}

export function EnglishVocabularySection() {
  const [saved, setSaved] = useState<SavedEnglishState>(() => loadSavedEnglishState());
  const [speakingWordId, setSpeakingWordId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(LS_ENGLISH_STATE_KEY, JSON.stringify(saved));
    } catch {
      // ignore
    }
  }, [saved]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const levelWords = ENGLISH_VOCAB_BY_LEVEL[saved.level];
  const levelPodcasts = ENGLISH_PODCASTS[saved.level];
  const levelVideos = BBC_VIDEO_LESSONS[saved.level];

  const progress = useMemo(
    () =>
      evaluateEnglishProgress(
        saved.level,
        saved.masteredWordIds,
        saved.listenedPodcastIds,
        saved.videoWatchPercents,
      ),
    [saved],
  );

  const handlePronounceWord = (wordId: string, word: string, example: string) => {
    setSpeakingWordId(wordId);
    const ok = speakWordPronunciation(`${word}. ${example}`, () => setSpeakingWordId(null));
    if (!ok) {
      window.setTimeout(() => setSpeakingWordId(null), 1200);
    }
  };

  const toggleWordMastered = (wordId: string) => {
    setSaved((prev) => {
      const exists = prev.masteredWordIds.includes(wordId);
      return {
        ...prev,
        masteredWordIds: exists
          ? prev.masteredWordIds.filter((id) => id !== wordId)
          : [...prev.masteredWordIds, wordId],
      };
    });
  };

  const handleVideoWatchPercentChange = (lessonKey: string, nextPercent: number) => {
    const bounded = Math.min(100, Math.max(0, Math.round(nextPercent)));
    setSaved((prev) => {
      const current = prev.videoWatchPercents[lessonKey] ?? 0;
      const updatedPct = Math.max(current, bounded);
      const isPodcast = lessonKey.startsWith('pod_');
      const nextPodcasts =
        isPodcast && updatedPct >= 75 && !prev.listenedPodcastIds.includes(lessonKey)
          ? [...prev.listenedPodcastIds, lessonKey]
          : prev.listenedPodcastIds;
      return {
        ...prev,
        listenedPodcastIds: nextPodcasts,
        videoWatchPercents: {
          ...prev.videoWatchPercents,
          [lessonKey]: updatedPct,
        },
      };
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
            <Languages className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">
              English vocabulary ({saved.level})
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              A1–C2 darajalar bo'yicha lug'atlar, talaffuz hamda haqiqiy BBC Learning English YouTube podkast va videolari
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
          <span className="px-3 py-1.5 rounded-xl bg-[var(--bg-highlight)] border border-[var(--border-highlight)] text-[var(--accent-text)] font-bold">
            Daraja natijasi: {progress.overallEnglishPercent}%
          </span>
        </div>
      </div>

      {/* English Level Progress / Stagnation Analyzer */}
      <section
        role="status"
        className={`rounded-2xl border p-5 flex flex-wrap items-center justify-between gap-4 ${
          progress.status === 'rivojlanmoqda'
            ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/35'
            : 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/35'
        }`}
      >
        <div className="flex items-start gap-3 max-w-2xl">
          {progress.status === 'rivojlanmoqda' ? (
            <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          )}
          <div className="space-y-1">
            <h2
              className={`text-sm font-bold ${
                progress.status === 'rivojlanmoqda'
                  ? 'text-emerald-900 dark:text-emerald-200'
                  : 'text-amber-900 dark:text-amber-200'
              }`}
            >
              {progress.statusTitle}
            </h2>
            <p
              className={`text-xs leading-relaxed ${
                progress.status === 'rivojlanmoqda'
                  ? 'text-emerald-800 dark:text-emerald-300'
                  : 'text-amber-800 dark:text-amber-300'
              }`}
            >
              {progress.advice}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-2">
            <div className="text-[11px] text-[var(--text-muted)]">Lug'at</div>
            <div className="text-sm font-bold font-mono text-[var(--text-primary)]">
              {progress.wordsMastered}/{progress.totalWords}
            </div>
          </div>
          <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-2">
            <div className="text-[11px] text-[var(--text-muted)]">Podkast</div>
            <div className="text-sm font-bold font-mono text-[var(--text-primary)]">
              {progress.podcastsCompleted}/{progress.totalPodcasts}
            </div>
          </div>
          <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-2">
            <div className="text-[11px] text-[var(--text-muted)]">BBC Video</div>
            <div className="text-sm font-bold font-mono text-[var(--text-primary)]">
              {progress.avgVideoWatchPercent}%
            </div>
          </div>
        </div>
      </section>

      {/* CEFR Level Selector (A1 - C2) */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
          <Award className="w-4 h-4 text-[var(--accent)]" />
          <span>Ingliz tili darajasini tanlang (A1 – C2):</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {CEFR_LEVELS.map((lvl) => {
            const active = saved.level === lvl.id;
            return (
              <button
                key={lvl.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSaved((prev) => ({ ...prev, level: lvl.id }))}
                className={`p-3 rounded-xl border text-left transition-colors ${
                  active
                    ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)] text-[var(--accent-text)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                }`}
              >
                <div className="text-sm font-bold">{lvl.id}</div>
                <div className="text-[11px] opacity-80 truncate">
                  {lvl.title.replace(`${lvl.id} · `, '')}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 1. Level-Matched Vocabulary List with Audio Pronunciation */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              {saved.level} daraja lug'atlari ({progress.wordsMastered}/{levelWords.length} yodlangan)
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Talaffuz tugmasini bosib so'zning to'g'ri inglizcha talaffuzini eshiting
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {levelWords.map((item) => {
            const mastered = saved.masteredWordIds.includes(item.id);
            const speaking = speakingWordId === item.id;
            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-4 space-y-2.5 transition-colors ${
                  mastered
                    ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-base font-bold text-[var(--text-primary)]">
                        {item.word}
                      </span>
                      <span className="text-xs font-mono text-[var(--text-muted)]">
                        {item.ipa}
                      </span>
                      <span className="text-[11px] text-[var(--accent-text)] font-medium">
                        ({item.partOfSpeech})
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-[var(--accent-text)] mt-0.5">
                      {item.uzbek}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handlePronounceWord(item.id, item.word, item.example)}
                      aria-label={`${item.word} talaffuzini eshitish`}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        speaking
                          ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                          : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Talaffuz</span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={mastered}
                      onClick={() => toggleWordMastered(item.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        mastered
                          ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                          : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{mastered ? 'Yodlandi' : 'Yodlash'}</span>
                    </button>
                  </div>
                </div>

                <div className="text-xs text-[var(--text-secondary)] pt-1 border-t border-[var(--border-subtle)] space-y-0.5">
                  <div>{item.example}</div>
                  <div className="text-[var(--text-muted)]">{item.exampleUz}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Real BBC Learning English YouTube Podcasts per Level */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Headphones className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                {saved.level} darajasiga mos BBC Learning English Podkastlari
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Rasmiy @bbclearningenglish YouTube podkastlari — haqiqiy ingliz suxandonlari ijrosida
              </p>
            </div>
          </div>
          <a
            href="https://www.youtube.com/@bbclearningenglish/podcasts"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent)]"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>BBC Podcasts kanali</span>
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {levelPodcasts.map((pod) => (
            <div key={pod.id} className="space-y-2">
              <YouTubeLessonPlayer
                lessonKey={pod.id}
                youtubeId={pod.youtubeId}
                youtubeUrl={pod.youtubeUrl}
                title={pod.title}
                subtitle={pod.series}
                watchPercent={saved.videoWatchPercents[pod.id] ?? 0}
                onWatchPercentChange={handleVideoWatchPercentChange}
                compact
              />
              <p className="text-xs text-[var(--text-muted)] px-1">{pod.topicUz}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Real BBC Learning English YouTube Video Lessons with Watched % directly below */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                BBC Learning English Video Darslari ({saved.level})
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Haqiqiy YouTube BBC Learning English videolari — har bir dars ostida ko'rish foizi ko'rsatiladi
              </p>
            </div>
          </div>

          <a
            href="https://www.youtube.com/@bbclearningenglish"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent)]"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>BBC YouTube kanali</span>
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {levelVideos.map((vid) => (
            <div key={vid.id} className="space-y-2">
              <YouTubeLessonPlayer
                lessonKey={vid.id}
                youtubeId={vid.youtubeId}
                youtubeUrl={vid.youtubeUrl}
                title={vid.title}
                subtitle={vid.program}
                watchPercent={saved.videoWatchPercents[vid.id] ?? 0}
                onWatchPercentChange={handleVideoWatchPercentChange}
              />
              <p className="text-xs text-[var(--text-muted)] px-1">{vid.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
