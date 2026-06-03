"use client";

import Link from "next/link";
import { Clock, Loader2, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  FormEvent,
  KeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { clearSearchHistory, getSearchHistory, pushSearchHistory } from "@/lib/storage";
import type { ComicItem } from "@/lib/types";

interface Props {
  defaultValue?: string;
  onSubmit?: () => void;
}

interface Suggestion {
  slug: string;
  name: string;
  thumb_url?: string;
  status?: string;
  origin_name?: string[];
  category?: { name: string; slug: string }[];
  chaptersLatest?: { chapter_name: string }[];
}

const CDN = "https://img.otruyenapi.com";
const DEBOUNCE_MS = 220;
const MAX_RESULTS = 8;

function statusLabel(s?: string): string {
  if (s === "ongoing") return "Đang tiến hành";
  if (s === "completed") return "Hoàn thành";
  if (s === "coming_soon" || s === "coming-soon") return "Sắp ra mắt";
  return s ?? "";
}

export default function SearchBox({ defaultValue = "", onSubmit }: Props) {
  const [value, setValue] = useState(defaultValue);
  const [results, setResults] = useState<Suggestion[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const aborter = useRef<AbortController | null>(null);

  useEffect(() => setValue(defaultValue), [defaultValue]);
  useEffect(() => setRecent(getSearchHistory()), []);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const fetchSuggestions = useCallback(async (keyword: string) => {
    aborter.current?.abort();
    const ctrl = new AbortController();
    aborter.current = ctrl;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/otruyen/tim-kiem?keyword=${encodeURIComponent(keyword)}`,
        { signal: ctrl.signal }
      );
      if (!res.ok) throw new Error("search failed");
      const json = await res.json();
      const items: Suggestion[] = (json?.data?.items ?? []).slice(0, MAX_RESULTS);
      setResults(items);
    } catch (err) {
      if ((err as { name?: string })?.name !== "AbortError") setResults([]);
    } finally {
      if (!ctrl.signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const k = value.trim();
    if (k.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    const t = setTimeout(() => fetchSuggestions(k), DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [value, fetchSuggestions]);

  const items = useMemo(() => {
    if (value.trim().length >= 2) return results;
    return [];
  }, [value, results]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const k = value.trim();
    if (!k) return;
    pushSearchHistory(k);
    setRecent(getSearchHistory());
    setOpen(false);
    router.push(`/tim-kiem?keyword=${encodeURIComponent(k)}`);
    onSubmit?.();
  };

  const goTo = (slug: string) => {
    pushSearchHistory(value.trim() || slug);
    setOpen(false);
    router.push(`/truyen-tranh/${slug}`);
    onSubmit?.();
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!open) return;
    const list = items.length ? items.length : recent.length;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => (h + 1) % Math.max(1, list));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => (h - 1 + list) % Math.max(1, list));
    } else if (e.key === "Enter" && highlight >= 0) {
      if (items[highlight]) {
        e.preventDefault();
        goTo(items[highlight].slug);
      } else if (recent[highlight]) {
        e.preventDefault();
        setValue(recent[highlight]);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const showDropdown = open && (items.length > 0 || loading || recent.length > 0 || value.trim().length >= 2);

  return (
    <div ref={wrapperRef} className="relative w-full">
      <form onSubmit={submit} className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          type="text"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setOpen(true);
            setHighlight(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          placeholder="Tìm truyện theo tên..."
          aria-label="Tìm kiếm truyện"
          autoComplete="off"
          className="w-full rounded-lg border border-zinc-200 bg-white py-2 pl-9 pr-9 text-sm outline-none ring-indigo-500/40 transition placeholder:text-zinc-400 focus:ring-2 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              setValue("");
              setResults([]);
            }}
            aria-label="Xóa"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </form>

      {showDropdown && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-xl border border-zinc-200 bg-white/95 shadow-2xl shadow-black/20 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/95">
          {loading && (
            <div className="flex items-center gap-2 px-4 py-3 text-sm text-zinc-500">
              <Loader2 className="h-4 w-4 animate-spin" /> Đang tìm…
            </div>
          )}

          {!loading && value.trim().length >= 2 && items.length === 0 && (
            <div className="px-4 py-6 text-center text-sm text-zinc-500">
              Không tìm thấy truyện nào khớp với <span className="font-semibold">"{value.trim()}"</span>
            </div>
          )}

          {!loading && items.length > 0 && (
            <ul className="py-1">
              {items.map((it, idx) => {
                const cats = it.category?.slice(0, 3) ?? [];
                const latest = it.chaptersLatest?.[0]?.chapter_name;
                return (
                  <li key={it.slug}>
                    <button
                      type="button"
                      onMouseEnter={() => setHighlight(idx)}
                      onClick={() => goTo(it.slug)}
                      className={`flex w-full items-start gap-3 px-3 py-2.5 text-left transition ${
                        idx === highlight
                          ? "bg-indigo-50 dark:bg-indigo-500/10"
                          : "hover:bg-zinc-50 dark:hover:bg-zinc-900"
                      }`}
                    >
                      {it.thumb_url && (
                        <img
                          src={`${CDN}/uploads/comics/${it.thumb_url}`}
                          alt={it.name}
                          className="h-16 w-12 shrink-0 rounded-md object-cover"
                          loading="lazy"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {it.name}
                        </p>
                        {it.origin_name?.[0] && (
                          <p className="line-clamp-1 text-xs italic text-zinc-500">
                            {it.origin_name.join(" / ")}
                          </p>
                        )}
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                          {it.status && (
                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                              {statusLabel(it.status)}
                            </span>
                          )}
                          {latest && (
                            <span className="rounded-full bg-indigo-100 px-2 py-0.5 font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                              Chap {latest}
                            </span>
                          )}
                          {cats.map((c) => (
                            <span
                              key={c.slug}
                              className="rounded-full bg-zinc-100 px-2 py-0.5 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                            >
                              {c.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}

              <li className="border-t border-zinc-100 dark:border-zinc-800">
                <Link
                  href={`/tim-kiem?keyword=${encodeURIComponent(value.trim())}`}
                  onClick={() => {
                    pushSearchHistory(value.trim());
                    setOpen(false);
                    onSubmit?.();
                  }}
                  className="block px-4 py-2.5 text-center text-sm font-semibold text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-500/10"
                >
                  Xem tất cả kết quả cho "{value.trim()}"
                </Link>
              </li>
            </ul>
          )}

          {!loading && value.trim().length < 2 && recent.length > 0 && (
            <div className="py-1">
              <div className="flex items-center justify-between px-4 py-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" /> Tìm gần đây
                </span>
                <button
                  type="button"
                  onClick={() => {
                    clearSearchHistory();
                    setRecent([]);
                  }}
                  className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                >
                  Xóa
                </button>
              </div>
              <ul>
                {recent.map((k, idx) => (
                  <li key={k}>
                    <button
                      type="button"
                      onMouseEnter={() => setHighlight(idx)}
                      onClick={() => {
                        setValue(k);
                        pushSearchHistory(k);
                        setOpen(false);
                        router.push(`/tim-kiem?keyword=${encodeURIComponent(k)}`);
                        onSubmit?.();
                      }}
                      className={`flex w-full items-center gap-2 px-4 py-2 text-left text-sm transition ${
                        idx === highlight
                          ? "bg-indigo-50 dark:bg-indigo-500/10"
                          : "hover:bg-zinc-50 dark:hover:bg-zinc-900"
                      }`}
                    >
                      <Search className="h-3.5 w-3.5 text-zinc-400" />
                      <span className="line-clamp-1 text-zinc-700 dark:text-zinc-200">{k}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
