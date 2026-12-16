import type { FormattedBookChapter } from './bookFormatter';

export interface StoredFullBook {
  id: string;
  title: string;
  author: string;
  originNote: string;
  category: 'manaviy' | 'mumtoz' | 'jahon';
  categoryLabel: string;
  totalPagesEstimate: number;
  summary: string;
  keyTakeaway: string;
  chapters: FormattedBookChapter[];
  source: 'bundled' | 'archive' | 'uploaded';
  savedAt: string;
}

const DB_NAME = 'mizan_books_idb';
const DB_VERSION = 1;
const STORE_NAME = 'books';

function openBooksDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB mavjud emas'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB xatosi'));
  });
}

export async function saveFullBookOffline(book: StoredFullBook): Promise<void> {
  try {
    const db = await openBooksDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(book);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Graceful no-op in environments without IndexedDB
  }
}

export async function getOfflineBookById(id: string): Promise<StoredFullBook | null> {
  try {
    const db = await openBooksDb();
    const res = await new Promise<StoredFullBook | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve((req.result as StoredFullBook) ?? null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return res;
  } catch {
    return null;
  }
}

export async function listOfflineBooks(): Promise<StoredFullBook[]> {
  try {
    const db = await openBooksDb();
    const res = await new Promise<StoredFullBook[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? (req.result as StoredFullBook[]) : []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return res;
  } catch {
    return [];
  }
}
