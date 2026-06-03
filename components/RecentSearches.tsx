"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Clock, Trash2, X } from "lucide-react";
import { STORAGE_KEYS, clearSearchHistory, getSearchHistory } from "@/lib/storage";

export default function RecentSearches() {
  const [items, setItems] = useState<string[]>([]);

  useEffect(() => {
    const refresh = () => setItems(getSearchHistory());
    refresh();
    const onStorage = (e: StorageEvent) => {
      if (e.key && e.key !== STORAGE_KEYS.searchHistory) return;
      refresh();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  if (!items.length) return null;

  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <Clock className="h-4 w-4" /> Lịch sử tìm kiếm
        </h3>
        <button
          type="button"
          onClick={() => {
            clearSearchHistory();
            setItems([]);
          }}
          className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-red-500"
        >
          <Trash2 className="h-3 w-3" /> Xóa
        </button>
      </div>
      <ul className="flex flex-wrap gap-2">
        {items.map((kw) => (
          <li key={kw}>
            <Link
              href={`/tim-kiem?keyword=${encodeURIComponent(kw)}`}
              className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs text-zinc-700 hover:bg-indigo-50 hover:text-indigo-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              {kw}
              <X className="h-3 w-3 opacity-50" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
