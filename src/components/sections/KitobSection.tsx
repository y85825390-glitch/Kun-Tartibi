import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Globe,
  Loader2,
  Search,
  Sparkles,
  Upload,
  WifiOff,
  X,
} from 'lucide-react';
import {
  BOOK_CATEGORIES,
  searchUzbekBooks,
  UZBEK_OFFLINE_BOOKS,
  type BookCategory,
  type UzbekBook,
} from '../../data/uzbekBooks';
import type { KitobLog, SectionStat } from '../../types/tracker';
import {
  cleanBookRawText,
  isTextReadable,
  splitFullBookIntoChapters,
  type FormattedBookChapter,
} from '../../utils/bookFormatter';
import {
  getOfflineBookById,
  listOfflineBooks,
  saveFullBookOffline,
  type StoredFullBook,
} from '../../utils/bookStorage';

interface KitobSectionProps {
  data: KitobLog;
  stat: SectionStat;
  targetPages: number;
  onChange: (next: KitobLog) => void;
}

interface ArchiveSearchHit {
  id: string;
  title: string;
  author: string;
  language: string;
}

const LS_READ_PROGRESS_KEY = 'mizan_book_reader_progress_v1';

type ReaderProgressMap = Record<string, { chapterIdx: number; completedChapters: number[] }>;

function loadReaderProgress(): ReaderProgressMap {
  try {
    const raw = localStorage.getItem(LS_READ_PROGRESS_KEY);
    if (raw) return JSON.parse(raw) as ReaderProgressMap;
  } catch {
    // ignore
  }
  return {};
}

export function KitobSection({ data, stat, targetPages, onChange }: KitobSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<BookCategory>('barchasi');
  const [selectedBook, setSelectedBook] = useState<UzbekBook | null>(null);
  const [loadedChaptersMap, setLoadedChaptersMap] = useState<Record<string, FormattedBookChapter[]>>({});
  const [savedOfflineIds, setSavedOfflineIds] = useState<Set<string>>(() => new Set());
  const [customStoredBooks, setCustomStoredBooks] = useState<UzbekBook[]>([]);
  const [loadingBookId, setLoadingBookId] = useState<string | null>(null);
  const [bookLoadError, setBookLoadError] = useState<string | null>(null);

  const [readerOpen, setReaderOpen] = useState(false);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [readerProgress, setReaderProgress] = useState<ReaderProgressMap>(() =>
    loadReaderProgress(),
  );

  // Archive.org live search state
  const [onlineSearching, setOnlineSearching] = useState(false);
  const [onlineHits, setOnlineHits] = useState<ArchiveSearchHit[]>([]);
  const [onlineError, setOnlineError] = useState<string | null>(null);
  const [downloadingArchiveId, setDownloadingArchiveId] = useState<string | null>(null);
  const [hasSearchedOnline, setHasSearchedOnline] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(LS_READ_PROGRESS_KEY, JSON.stringify(readerProgress));
    } catch {
      // ignore
    }
  }, [readerProgress]);

  // Hydrate cached offline books from IndexedDB on mount
  useEffect(() => {
    let cancelled = false;
    listOfflineBooks().then((stored) => {
      if (cancelled) return;
      const offlineIds = new Set<string>();
      const chaptersMap: Record<string, FormattedBookChapter[]> = {};
      const extras: UzbekBook[] = [];

      for (const item of stored) {
        offlineIds.add(item.id);
        chaptersMap[item.id] = item.chapters;
        if (item.source !== 'bundled') {
          extras.push({
            id: item.id,
            title: item.title,
            author: item.author,
            originNote: item.originNote,
            category: item.category,
            categoryLabel: item.categoryLabel,
            totalPagesEstimate: item.totalPagesEstimate,
            chaptersCount: item.chapters.length,
            summary: item.summary,
            keyTakeaway: item.keyTakeaway,
            chapters: item.chapters,
          });
        }
      }
      setSavedOfflineIds(offlineIds);
      setLoadedChaptersMap((prev) => ({ ...chaptersMap, ...prev }));
      setCustomStoredBooks(extras);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredBooks = useMemo(
    () => searchUzbekBooks(searchQuery, selectedCategory, customStoredBooks),
    [searchQuery, selectedCategory, customStoredBooks],
  );

  const getBookChapters = (book: UzbekBook): FormattedBookChapter[] => {
    return loadedChaptersMap[book.id] ?? book.chapters;
  };

  const ensureFullBookLoaded = async (book: UzbekBook): Promise<FormattedBookChapter[]> => {
    setBookLoadError(null);
    const already = loadedChaptersMap[book.id];
    if (already && already.length >= book.chaptersCount) {
      return already;
    }

    setLoadingBookId(book.id);
    try {
      const cached = await getOfflineBookById(book.id);
      if (cached && cached.chapters.length > 0) {
        setLoadedChaptersMap((prev) => ({ ...prev, [book.id]: cached.chapters }));
        setSavedOfflineIds((prev) => new Set(prev).add(book.id));
        return cached.chapters;
      }

      if (book.fullAssetUrl) {
        const resp = await fetch(book.fullAssetUrl);
        if (!resp.ok) {
          throw new Error("Kitob matnini yuklab bo'lmadi.");
        }
        const json = (await resp.json()) as { chapters?: FormattedBookChapter[] };
        if (Array.isArray(json.chapters) && json.chapters.length > 0) {
          setLoadedChaptersMap((prev) => ({ ...prev, [book.id]: json.chapters! }));
          const record: StoredFullBook = {
            id: book.id,
            title: book.title,
            author: book.author,
            originNote: book.originNote,
            category: book.category,
            categoryLabel: book.categoryLabel,
            totalPagesEstimate: book.totalPagesEstimate,
            summary: book.summary,
            keyTakeaway: book.keyTakeaway,
            chapters: json.chapters,
            source: 'bundled',
            savedAt: new Date().toISOString(),
          };
          await saveFullBookOffline(record);
          setSavedOfflineIds((prev) => new Set(prev).add(book.id));
          return json.chapters;
        }
      }
      return book.chapters;
    } catch (err) {
      setBookLoadError(
        err instanceof Error
          ? err.message
          : "Oflayn kitob matnini ochishda xatolik yuz berdi. Internetga ulanib qayta oching.",
      );
      return book.chapters;
    } finally {
      setLoadingBookId(null);
    }
  };

  const addPages = (delta: number, bookName?: string) => {
    onChange({
      ...data,
      bookTitle: bookName || data.bookTitle,
      pagesRead: Math.max(0, Math.min(2000, data.pagesRead + delta)),
      minutesRead: Math.min(1440, data.minutesRead + Math.max(2, Math.round(delta * 1.5))),
    });
  };

  const openBookPreview = async (book: UzbekBook) => {
    setSelectedBook(book);
    setReaderOpen(false);
    const chapters = await ensureFullBookLoaded(book);
    const saved = readerProgress[book.id];
    setChapterIdx(saved ? Math.min(chapters.length - 1, saved.chapterIdx) : 0);
  };

  const startReadingBook = async (book: UzbekBook, requestedIdx?: number) => {
    setSelectedBook(book);
    const chapters = await ensureFullBookLoaded(book);
    const saved = readerProgress[book.id];
    const targetIdx =
      typeof requestedIdx === 'number'
        ? Math.max(0, Math.min(chapters.length - 1, requestedIdx))
        : saved
          ? Math.min(chapters.length - 1, saved.chapterIdx)
          : 0;
    setChapterIdx(targetIdx);
    setReaderOpen(true);
    if (!data.bookTitle.trim() || data.bookTitle !== book.title) {
      onChange({ ...data, bookTitle: book.title });
    }
  };

  const markChapterCompleted = (book: UzbekBook, idx: number) => {
    setReaderProgress((prev) => {
      const existing = prev[book.id] ?? { chapterIdx: idx, completedChapters: [] };
      const completed = existing.completedChapters.includes(idx)
        ? existing.completedChapters
        : [...existing.completedChapters, idx];
      return {
        ...prev,
        [book.id]: {
          chapterIdx: idx,
          completedChapters: completed,
        },
      };
    });
    addPages(5, book.title);
  };

  const changeReaderChapter = (book: UzbekBook, nextIdx: number) => {
    const chapters = getBookChapters(book);
    const bounded = Math.max(0, Math.min(chapters.length - 1, nextIdx));
    setChapterIdx(bounded);
    setReaderProgress((prev) => ({
      ...prev,
      [book.id]: {
        chapterIdx: bounded,
        completedChapters: prev[book.id]?.completedChapters ?? [],
      },
    }));
  };

  // Live Archive.org Search
  const handleOnlineSearch = async () => {
    const clean = searchQuery.trim();
    if (clean.length < 2) {
      setOnlineError("Onlayn qidirish uchun kamida 2 ta harf yozing.");
      return;
    }
    setOnlineSearching(true);
    setOnlineError(null);
    setHasSearchedOnline(true);
    try {
      const resp = await fetch(`/api/books/search?q=${encodeURIComponent(clean)}`);
      const payload = (await resp.json()) as { items?: ArchiveSearchHit[]; error?: string };
      if (!resp.ok) {
        setOnlineError(payload.error || "Onlayn kutubxonadan qidirishda xatolik.");
        setOnlineHits([]);
      } else {
        setOnlineHits(payload.items ?? []);
      }
    } catch {
      setOnlineError("Internet aloqasi mavjud emas — faqat oflayn kutubxona ishlayapti.");
      setOnlineHits([]);
    } finally {
      setOnlineSearching(false);
    }
  };

  const handleDownloadArchiveBook = async (hit: ArchiveSearchHit) => {
    setDownloadingArchiveId(hit.id);
    setOnlineError(null);
    try {
      const resp = await fetch(
        `/api/books/full?id=${encodeURIComponent(hit.id)}&title=${encodeURIComponent(hit.title)}`,
      );
      const payload = (await resp.json()) as {
        id?: string;
        title?: string;
        totalPagesEstimate?: number;
        chapters?: FormattedBookChapter[];
        error?: string;
      };
      if (!resp.ok || !payload.chapters || payload.chapters.length === 0) {
        setOnlineError(payload.error || "Ushbu kitobning to'liq matnini yuklab bo'lmadi.");
        return;
      }

      const bookId = payload.id || `archive_${hit.id}`;
      const stored: StoredFullBook = {
        id: bookId,
        title: payload.title || hit.title,
        author: hit.author || 'Noma’lum muallif',
        originNote: "Archive.org · To'liq yuklangan nusxa",
        category: 'jahon',
        categoryLabel: 'Yuklangan kitob',
        totalPagesEstimate: payload.totalPagesEstimate ?? Math.max(15, payload.chapters.length * 4),
        summary: `${hit.author} qalamiga mansub to'liq elektron kitob (${payload.chapters.length} qism).`,
        keyTakeaway: "To'liq mutolaa uchun qurilmangizda oflayn saqlandi.",
        chapters: payload.chapters,
        source: 'archive',
        savedAt: new Date().toISOString(),
      };
      await saveFullBookOffline(stored);

      const newBook: UzbekBook = {
        id: stored.id,
        title: stored.title,
        author: stored.author,
        originNote: stored.originNote,
        category: stored.category,
        categoryLabel: stored.categoryLabel,
        totalPagesEstimate: stored.totalPagesEstimate,
        chaptersCount: stored.chapters.length,
        summary: stored.summary,
        keyTakeaway: stored.keyTakeaway,
        chapters: stored.chapters,
      };
      setCustomStoredBooks((prev) => [newBook, ...prev.filter((b) => b.id !== newBook.id)]);
      setLoadedChaptersMap((prev) => ({ ...prev, [newBook.id]: stored.chapters }));
      setSavedOfflineIds((prev) => new Set(prev).add(newBook.id));
      await startReadingBook(newBook, 0);
    } catch {
      setOnlineError("Yuklab olishda tarmoq xatoligi yuz berdi.");
    } finally {
      setDownloadingArchiveId(null);
    }
  };

  // Local .txt Book Upload
  const handleLocalTxtUpload = async (file: File | null) => {
    if (!file) return;
    setBookLoadError(null);
    try {
      const rawText = await file.text();
      const cleaned = cleanBookRawText(rawText);
      if (!isTextReadable(cleaned) && cleaned.length < 300) {
        setBookLoadError("Fayl bo'sh yoki o'qish uchun yaroqsiz matn.");
        return;
      }
      const cleanTitle = file.name.replace(/\.[^.]+$/, '').slice(0, 80) || 'Shaxsiy kitob';
      const chapters = splitFullBookIntoChapters(cleaned, cleanTitle);
      const bookId = `uploaded_${Date.now()}`;
      const stored: StoredFullBook = {
        id: bookId,
        title: cleanTitle,
        author: 'Shaxsiy kutubxona',
        originNote: 'Qurilmadan yuklangan (.txt)',
        category: 'manaviy',
        categoryLabel: 'Shaxsiy kitob',
        totalPagesEstimate: Math.max(5, Math.round(cleaned.length / 1800)),
        summary: `Qurilmangizdan yuklangan shaxsiy to'liq kitob (${chapters.length} qism).`,
        keyTakeaway: "Oflayn holatda istalgan vaqt o'qish mumkin.",
        chapters,
        source: 'uploaded',
        savedAt: new Date().toISOString(),
      };
      await saveFullBookOffline(stored);
      const newBook: UzbekBook = {
        id: stored.id,
        title: stored.title,
        author: stored.author,
        originNote: stored.originNote,
        category: stored.category,
        categoryLabel: stored.categoryLabel,
        totalPagesEstimate: stored.totalPagesEstimate,
        chaptersCount: chapters.length,
        summary: stored.summary,
        keyTakeaway: stored.keyTakeaway,
        chapters,
      };
      setCustomStoredBooks((prev) => [newBook, ...prev]);
      setLoadedChaptersMap((prev) => ({ ...prev, [newBook.id]: chapters }));
      setSavedOfflineIds((prev) => new Set(prev).add(newBook.id));
      await startReadingBook(newBook, 0);
    } catch {
      setBookLoadError("Matn faylini o'qishda xatolik yuz berdi.");
    }
  };

  const activeChapters = selectedBook ? getBookChapters(selectedBook) : [];
  const activeChapter = selectedBook ? activeChapters[chapterIdx] ?? activeChapters[0] : null;
  const activeBookProgress = selectedBook ? readerProgress[selectedBook.id] : undefined;
  const readerProgressPercent =
    selectedBook && activeChapters.length > 0
      ? Math.round(((chapterIdx + 1) / activeChapters.length) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[var(--bg-highlight)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">6. Kitob o'qish va Kutubxona</h1>
            <p className="text-sm text-[var(--text-muted)]">
              Kunlik maqsad: {targetPages} sahifa · Bugun: {stat.summary} ({stat.percent}%)
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {[5, 10, 20].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => addPages(num)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-highlight)] border border-[var(--border-highlight)] text-[var(--accent-text)] hover:opacity-90"
            >
              +{num} sahifa
            </button>
          ))}
        </div>
      </div>

      {bookLoadError && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/35 px-4 py-3 text-xs text-red-700 dark:text-red-300"
        >
          {bookLoadError}
        </div>
      )}

      {/* Full-Text Reader View */}
      {selectedBook && readerOpen && activeChapter ? (
        <div className="rounded-2xl border border-[var(--border-highlight)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-highlight)] px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setReaderOpen(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Mundarijaga qaytish</span>
              </button>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-[var(--text-primary)] truncate">
                  {selectedBook.title}
                </h2>
                <p className="text-xs text-[var(--text-muted)] truncate">
                  {selectedBook.author} · {chapterIdx + 1}/{activeChapters.length}-qism ({readerProgressPercent}%)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <select
                aria-label="Bobni tanlash"
                value={chapterIdx}
                onChange={(e) => changeReaderChapter(selectedBook, Number(e.target.value))}
                className="max-w-[180px] px-2.5 py-1.5 rounded-lg text-xs border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
              >
                {activeChapters.map((ch, idx) => (
                  <option key={idx} value={idx}>
                    {idx + 1}. {ch.title.slice(0, 32)}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1">
                {(['sm', 'md', 'lg'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setFontSize(sz)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border ${
                      fontSize === sz
                        ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {sz === 'sm' ? 'A-' : sz === 'md' ? 'A' : 'A+'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="h-1.5 w-full bg-[var(--bg-surface-muted)]">
            <div
              className="h-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${readerProgressPercent}%` }}
            />
          </div>

          <div className="p-6 sm:p-8 max-w-3xl mx-auto space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--border-subtle)]">
              <h3 className="text-lg font-bold text-[var(--text-primary)]">
                {activeChapter.title}
              </h3>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-text)] bg-[var(--bg-highlight)] px-2.5 py-1 rounded-lg">
                <WifiOff className="w-3 h-3" aria-hidden="true" />
                {savedOfflineIds.has(selectedBook.id) ? 'Oflayn saqlangan' : 'Tayyor'}
              </span>
            </div>

            <div
              className={`space-y-4 leading-relaxed text-[var(--text-primary)] ${
                fontSize === 'sm'
                  ? 'text-sm'
                  : fontSize === 'lg'
                    ? 'text-lg leading-loose'
                    : 'text-base leading-7'
              }`}
            >
              {activeChapter.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="pt-5 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={chapterIdx <= 0}
                  onClick={() => changeReaderChapter(selectedBook, chapterIdx - 1)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Oldingi qism</span>
                </button>
                <button
                  type="button"
                  disabled={chapterIdx >= activeChapters.length - 1}
                  onClick={() => changeReaderChapter(selectedBook, chapterIdx + 1)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] disabled:opacity-40"
                >
                  <span>Keyingi qism</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => markChapterCompleted(selectedBook, chapterIdx)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {activeBookProgress?.completedChapters.includes(chapterIdx)
                    ? "Yana +5 sahifa qo'shish"
                    : "Qismni o'qidim (+5 sahifa)"}
                </span>
              </button>
            </div>
          </div>
        </div>
      ) : selectedBook ? (
        /* Book Detail Panel with O'qish Button & Chapter Index */
        <div className="rounded-2xl border border-[var(--border-highlight)] bg-[var(--bg-surface)] p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[var(--accent-text)]">
                {selectedBook.categoryLabel} · {selectedBook.originNote}
              </div>
              <h2 className="text-2xl font-bold text-[var(--text-primary)]">
                {selectedBook.title}
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Muallif: <strong>{selectedBook.author}</strong> · {activeChapters.length} ta to'liq qism (~{selectedBook.totalPagesEstimate} sahifa)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedBook(null)}
              aria-label="Kutubxonaga qaytish"
              className="w-9 h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex items-center justify-center text-[var(--text-secondary)] hover:border-[var(--accent)] shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {selectedBook.summary}
          </p>

          <div className="rounded-xl border border-[var(--border-highlight)] bg-[var(--bg-highlight)] p-4 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs text-[var(--text-primary)]">
              <strong>Asosiy hikmat:</strong> {selectedBook.keyTakeaway}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
              <span>Mundarija ({activeChapters.length} ta qism):</span>
              {loadingBookId === selectedBook.id && (
                <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  To'liq kitob yuklanmoqda...
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-64 overflow-y-auto pr-1">
              {activeChapters.map((ch, idx) => {
                const done = activeBookProgress?.completedChapters.includes(idx);
                return (
                  <button
                    key={`${idx}_${ch.title}`}
                    type="button"
                    onClick={() => startReadingBook(selectedBook, idx)}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-left text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                  >
                    <span className="truncate">
                      {idx + 1}. {ch.title}
                    </span>
                    {done && <CheckCircle2 className="w-4 h-4 text-[var(--accent)] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              disabled={loadingBookId === selectedBook.id}
              onClick={() => startReadingBook(selectedBook)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors disabled:opacity-50"
            >
              <BookOpenCheck className="w-4 h-4" />
              <span>{activeBookProgress ? "Davom ettirish (O'qish)" : "O'qish"}</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedBook(null)}
              className="px-4 py-3 rounded-xl text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent)]"
            >
              Barcha kitoblarga qaytish
            </button>
          </div>
        </div>
      ) : null}

      {/* Searchable Library (Full Offline Classics + Live Archive.org + Local .txt Upload) */}
      {!readerOpen && (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                To'liq asl kitoblar kutubxonasi ({UZBEK_OFFLINE_BOOKS.length + customStoredBooks.length} ta asar)
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Qisqacha mazmun emas — eng sara o'zbek va jahon adabiyotining to'liq matnlari (ochilgan kitoblar oflayn saqlanadi)
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,text/plain"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0] ?? null;
                  handleLocalTxtUpload(f);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--accent)] px-3 py-1.5 rounded-xl"
              >
                <Upload className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>.txt kitob yuklash</span>
              </button>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-text)] bg-[var(--bg-highlight)] px-3 py-1.5 rounded-xl">
                <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
                Oflayn o'qishga tayyor
              </span>
            </div>
          </div>

          {/* Search Input + Online Archive Search Button */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && filteredBooks.length === 0) {
                      handleOnlineSearch();
                    }
                  }}
                  placeholder="Kitob nomi, muallif yoki mavzuni qidiring (masalan: O'tkan kunlar, Saodat asri, Boburnoma)..."
                  aria-label="Kitoblarni qidirish"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
              <button
                type="button"
                onClick={handleOnlineSearch}
                disabled={onlineSearching || searchQuery.trim().length < 2}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold border border-[var(--border-highlight)] bg-[var(--bg-highlight)] text-[var(--accent-text)] hover:opacity-90 disabled:opacity-50 shrink-0"
              >
                {onlineSearching ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Globe className="w-4 h-4" />
                )}
                <span>Onlayn kutubxonadan izlash</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {BOOK_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)] text-[var(--accent-text)] font-semibold'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Archive.org Search Results */}
          {(hasSearchedOnline || onlineError) && (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                  <Globe className="w-4 h-4 text-[var(--accent)]" />
                  <span>Ochiq elektron kutubxona natijalari (Archive.org)</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setHasSearchedOnline(false);
                    setOnlineHits([]);
                    setOnlineError(null);
                  }}
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  Yopish
                </button>
              </div>

              {onlineError && (
                <div className="text-xs text-amber-700 dark:text-amber-300">{onlineError}</div>
              )}

              {!onlineError && !onlineSearching && onlineHits.length === 0 && (
                <div className="text-xs text-[var(--text-muted)]">
                  So'rov bo'yicha ochiq elektron matnlar topilmadi.
                </div>
              )}

              {onlineHits.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {onlineHits.map((hit) => {
                    const isDownloading = downloadingArchiveId === hit.id;
                    return (
                      <div
                        key={hit.id}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[var(--text-primary)] truncate">
                            {hit.title}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)] truncate">
                            {hit.author} {hit.language ? `· ${hit.language}` : ''}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={isDownloading}
                          onClick={() => handleDownloadArchiveBook(hit)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] disabled:opacity-50 shrink-0"
                        >
                          {isDownloading ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Download className="w-3.5 h-3.5" />
                          )}
                          <span>Yuklab olish</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Book Cards Grid */}
          {filteredBooks.length === 0 ? (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6 text-center text-sm text-[var(--text-muted)] space-y-2">
              <p>«{searchQuery}» bo'yicha mahalliy kutubxonada kitob topilmadi.</p>
              <p className="text-xs">
                Yuqoridagi <strong>Onlayn kutubxonadan izlash</strong> tugmasini bosib Archive.org dan to'liq nusxasini yuklab olishingiz mumkin.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredBooks.map((book) => {
                const prog = readerProgress[book.id];
                const completedCount = prog?.completedChapters.length ?? 0;
                const isSelected = selectedBook?.id === book.id;
                const isCached = savedOfflineIds.has(book.id);

                return (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => openBookPreview(book)}
                    className={`text-left rounded-2xl border p-5 transition-colors flex flex-col justify-between gap-3 ${
                      isSelected
                        ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)]'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[var(--accent-text)]">
                          {book.categoryLabel}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)] font-mono">
                          <FileText className="w-3 h-3" />
                          {book.chaptersCount} qism · ~{book.totalPagesEstimate} sah.
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[var(--text-primary)]">{book.title}</h3>
                      <div className="text-xs font-medium text-[var(--text-secondary)]">
                        {book.author} · {book.originNote}
                      </div>
                      <p className="text-xs text-[var(--text-muted)] line-clamp-2 leading-relaxed">
                        {book.summary}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-xs">
                      <span className="text-[var(--text-muted)]">
                        {completedCount > 0
                          ? `${completedCount}/${book.chaptersCount} qism o'qildi`
                          : isCached
                            ? 'Oflayn saqlangan'
                            : "To'liq o'qish uchun bosing"}
                      </span>
                      <span className="font-semibold text-[var(--accent-text)]">
                        {loadingBookId === book.id ? 'Yuklanmoqda...' : 'Ochish →'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Daily Book Reading Log Inputs */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">Bugungi mutolaa qaydnomasi</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="md:col-span-1 block space-y-1.5">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Kitob nomi</span>
            <input
              type="text"
              value={data.bookTitle}
              maxLength={120}
              onChange={(e) => onChange({ ...data, bookTitle: e.target.value })}
              placeholder="Masalan: Saodat asri qissalari"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              O'qilgan sahifalar
            </span>
            <input
              type="number"
              min={0}
              max={2000}
              value={data.pagesRead}
              onChange={(e) =>
                onChange({
                  ...data,
                  pagesRead: Math.max(0, Math.min(2000, Number(e.target.value) || 0)),
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Sarflangan vaqt (daqiqa)
            </span>
            <input
              type="number"
              min={0}
              max={1440}
              value={data.minutesRead}
              onChange={(e) =>
                onChange({
                  ...data,
                  minutesRead: Math.max(0, Math.min(1440, Number(e.target.value) || 0)),
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            Kitobdan olingan asosiy foydalar va iqtiboslar
          </span>
          <textarea
            rows={4}
            maxLength={600}
            value={data.notes}
            onChange={(e) => onChange({ ...data, notes: e.target.value })}
            placeholder="Bugun o'qigan sahifalaringizdan sizga eng kuchli ta'sir qilgan fikrni yozib qo'ying..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
          />
        </label>
      </div>
    </div>
  );
}
