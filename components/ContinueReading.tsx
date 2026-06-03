"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Image from "next/image";
import { History, X } from "lucide-react";
import { STORAGE_KEYS, getHistory, removeHistory } from "@/lib/storage";
import type { HistoryEntry } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function ContinueReading() {
  const [items, setItems] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    const refresh = () => setItems(getHistory().slice(0, 8));
    refresh();
    const onStorage = (e: StorageEvent) => {
      if (e.key && e.key !== STORAGE_KEYS.history) return;
      refresh();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  if (!items.length) return null;

  return (
    <section className="mb-8">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <History className="h-5 w-5 text-indigo-500" /> Đọc gần đây
        </h2>
        <Link href="/lich-su" className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400">
          Xem tất cả
        </Link>
      </div>
      <div className="scrollbar-thin flex gap-3 overflow-x-auto pb-2">
        {items.map((h) => (
          <div
            key={h.comicSlug}
            className="group relative flex w-44 shrink-0 flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
          >
            <Link href={`/doc-truyen/${h.comicSlug}/${h.chapterSlug}`}>
              <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                {h.thumbnail && (
                  <Image src={h.thumbnail} alt={h.comicName} fill sizes="180px" className="object-cover" />
                )}
              </div>
            </Link>
            <button
              type="button"
              aria-label="Xóa"
              onClick={() => {
                removeHistory(h.comicSlug);
                setItems(getHistory().slice(0, 8));
              }}
              className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100"
            >
              <X className="h-3 w-3" />
            </button>
            <div className="p-2">
              <Link
                href={`/truyen-tranh/${h.comicSlug}`}
                className="line-clamp-1 text-sm font-semibold hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                {h.comicName}
              </Link>
              <p className="mt-0.5 line-clamp-1 text-xs text-zinc-500 dark:text-zinc-400">
                Chương {h.chapterName}
              </p>
              <p className="mt-0.5 text-[10px] text-zinc-400">{formatDate(h.lastReadAt)}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
