import type {
  FavoriteEntry,
  FollowEntry,
  HistoryEntry,
  ReaderSettings
} from "./types";

const isBrowser = (): boolean => typeof window !== "undefined";

export const STORAGE_KEYS = {
  settings: "reader_settings",
  history: "reader_history",
  follows: "reader_follows",
  favorites: "reader_favorites",
  searchHistory: "reader_search_history"
} as const;

export const DEFAULT_SETTINGS: ReaderSettings = {
  theme: "system",
  readerMode: "vertical",
  imageWidth: 800,
  background: "black",
  autoScroll: false,
  hideHeaderWhenReading: false
};

export function readJSON<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJSON<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new StorageEvent("storage", { key }));
  } catch {
    // ignore quota errors
  }
}

export function removeKey(key: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(key);
    window.dispatchEvent(new StorageEvent("storage", { key }));
  } catch {
    // ignore
  }
}

export function getSettings(): ReaderSettings {
  return { ...DEFAULT_SETTINGS, ...readJSON<Partial<ReaderSettings>>(STORAGE_KEYS.settings, {}) };
}

export function setSettings(s: ReaderSettings): void {
  writeJSON(STORAGE_KEYS.settings, s);
}

export function getHistory(): HistoryEntry[] {
  return readJSON<HistoryEntry[]>(STORAGE_KEYS.history, []);
}

export function upsertHistory(entry: HistoryEntry): void {
  const list = getHistory().filter((h) => h.comicSlug !== entry.comicSlug);
  list.unshift(entry);
  writeJSON(STORAGE_KEYS.history, list.slice(0, 200));
}

export function removeHistory(comicSlug: string): void {
  writeJSON(
    STORAGE_KEYS.history,
    getHistory().filter((h) => h.comicSlug !== comicSlug)
  );
}

export function clearHistory(): void {
  writeJSON(STORAGE_KEYS.history, []);
}

export function findHistory(comicSlug: string): HistoryEntry | undefined {
  return getHistory().find((h) => h.comicSlug === comicSlug);
}

export function getFollows(): FollowEntry[] {
  return readJSON<FollowEntry[]>(STORAGE_KEYS.follows, []);
}

export function isFollowed(slug: string): boolean {
  return getFollows().some((f) => f.comicSlug === slug);
}

export function toggleFollow(entry: FollowEntry): boolean {
  const list = getFollows();
  const exists = list.some((f) => f.comicSlug === entry.comicSlug);
  const next = exists
    ? list.filter((f) => f.comicSlug !== entry.comicSlug)
    : [entry, ...list];
  writeJSON(STORAGE_KEYS.follows, next);
  return !exists;
}

export function updateFollowLatest(slug: string, latestChapter: string): void {
  const list = getFollows().map((f) =>
    f.comicSlug === slug ? { ...f, latestChapter } : f
  );
  writeJSON(STORAGE_KEYS.follows, list);
}

export function markFollowRead(slug: string, chapterName: string): void {
  const list = getFollows().map((f) =>
    f.comicSlug === slug ? { ...f, lastReadChapter: chapterName } : f
  );
  writeJSON(STORAGE_KEYS.follows, list);
}

export function getFavorites(): FavoriteEntry[] {
  return readJSON<FavoriteEntry[]>(STORAGE_KEYS.favorites, []);
}

export function isFavorited(slug: string): boolean {
  return getFavorites().some((f) => f.comicSlug === slug);
}

export function toggleFavorite(entry: FavoriteEntry): boolean {
  const list = getFavorites();
  const exists = list.some((f) => f.comicSlug === entry.comicSlug);
  const next = exists
    ? list.filter((f) => f.comicSlug !== entry.comicSlug)
    : [entry, ...list];
  writeJSON(STORAGE_KEYS.favorites, next);
  return !exists;
}

export function getSearchHistory(): string[] {
  return readJSON<string[]>(STORAGE_KEYS.searchHistory, []);
}

export function pushSearchHistory(keyword: string): void {
  const trimmed = keyword.trim();
  if (!trimmed) return;
  const list = [trimmed, ...getSearchHistory().filter((k) => k !== trimmed)].slice(0, 10);
  writeJSON(STORAGE_KEYS.searchHistory, list);
}

export function clearSearchHistory(): void {
  writeJSON(STORAGE_KEYS.searchHistory, []);
}

export function exportAll(): string {
  return JSON.stringify(
    {
      settings: getSettings(),
      history: getHistory(),
      follows: getFollows(),
      favorites: getFavorites(),
      searchHistory: getSearchHistory()
    },
    null,
    2
  );
}

export function importAll(json: string): void {
  const parsed = JSON.parse(json) as Partial<{
    settings: ReaderSettings;
    history: HistoryEntry[];
    follows: FollowEntry[];
    favorites: FavoriteEntry[];
    searchHistory: string[];
  }>;
  if (parsed.settings) writeJSON(STORAGE_KEYS.settings, parsed.settings);
  if (parsed.history) writeJSON(STORAGE_KEYS.history, parsed.history);
  if (parsed.follows) writeJSON(STORAGE_KEYS.follows, parsed.follows);
  if (parsed.favorites) writeJSON(STORAGE_KEYS.favorites, parsed.favorites);
  if (parsed.searchHistory) writeJSON(STORAGE_KEYS.searchHistory, parsed.searchHistory);
}

export function clearAll(): void {
  Object.values(STORAGE_KEYS).forEach(removeKey);
}
