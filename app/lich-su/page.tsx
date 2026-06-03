"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { History as HistoryIcon, Trash2 } from "lucide-react";
import {
  STORAGE_KEYS,
  clearHistory,
  getHistory,
  removeHistory
} from "@/lib/storage";
import type { HistoryEntry } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    const refresh = () => setItems(getHistory());
    refresh();
    const onStorage = (e: StorageEvent) => {
      if (e.key && e.key !== STORAGE_KEYS.history) return;
      refresh();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return (
    <div className="mx-auto max-w-screen-xl px-3 py-6 sm:px-4">
      <div className="mb-5 flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <HistoryIcon className="h-5 w-5 text-indigo-500" /> Lịch sử đọc
        </h1>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => {
              if (confirm("Xóa toàn bộ lịch sử?")) clearHistory();
            }}
            className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-sm text-red-600 hover:bg-red-100 dark:border-red-900/40 dark:bg-red-900/10 dark:text-red-400"
          >
            <Trash2 className="h-4 w-4" /> Xóa tất cả
          </button>
        )}
      </div>

      {items.length === 0 && (
        <p className="rounded-lg border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500 dark:border-zinc-700">
          Chưa có lịch sử đọc.
        </p>
      )}

      <ul className="space-y-2">
        {items.map((h) => (
          <li
            key={h.comicSlug}
            className="flex gap-3 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <Link
              href={`/truyen-tranh/${h.comicSlug}`}
              className="relative h-24 w-16 shrink-0 overflow-hidden rounded-md bg-zinc-100 dark:bg-zinc-800"
            >
              {h.thumbnail && (
                <Image src={h.thumbnail} alt={h.comicName} fill sizes="64px" className="object-cover" />
              )}
            </Link>
            <div className="min-w-0 flex-1">
              <Link
                href={`/truyen-tranh/${h.comicSlug}`}
                className="line-clamp-1 font-semibold hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                {h.comicName}
              </Link>
              <p className="mt-0.5 text-sm text-zinc-500">Chương {h.chapterName}</p>
              <p className="mt-0.5 text-xs text-zinc-400">{formatDate(h.lastReadAt)}</p>
              <div className="mt-2 flex gap-2">
                <Link
                  href={`/doc-truyen/${h.comicSlug}/${h.chapterSlug}`}
                  className="rounded-md bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Đọc tiếp
                </Link>
                <button
                  type="button"
                  onClick={() => removeHistory(h.comicSlug)}
                  className="rounded-md border border-zinc-300 px-3 py-1 text-xs hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                >
                  Xóa
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
