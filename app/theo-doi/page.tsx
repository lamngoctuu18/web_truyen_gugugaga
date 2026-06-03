"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { STORAGE_KEYS, getFollows, toggleFollow } from "@/lib/storage";
import type { FollowEntry } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function FollowsPage() {
  const [items, setItems] = useState<FollowEntry[]>([]);

  useEffect(() => {
    const refresh = () => setItems(getFollows());
    refresh();
    const onStorage = (e: StorageEvent) => {
      if (e.key && e.key !== STORAGE_KEYS.follows) return;
      refresh();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return (
    <div className="mx-auto max-w-screen-xl px-3 py-6 sm:px-4">
      <h1 className="mb-5 flex items-center gap-2 text-2xl font-bold">
        <Star className="h-5 w-5 text-indigo-500" /> Đang theo dõi
      </h1>

      {items.length === 0 && (
        <p className="rounded-lg border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500 dark:border-zinc-700">
          Bạn chưa theo dõi truyện nào.
        </p>
      )}

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.map((f) => {
          const hasNew = f.latestChapter && f.latestChapter !== f.lastReadChapter;
          return (
            <li
              key={f.comicSlug}
              className="flex gap-3 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <Link
                href={`/truyen-tranh/${f.comicSlug}`}
                className="relative h-28 w-20 shrink-0 overflow-hidden rounded-md bg-zinc-100 dark:bg-zinc-800"
              >
                {f.thumbnail && (
                  <Image src={f.thumbnail} alt={f.comicName} fill sizes="80px" className="object-cover" />
                )}
              </Link>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/truyen-tranh/${f.comicSlug}`}
                  className="line-clamp-1 font-semibold hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  {f.comicName}
                </Link>
                <p className="mt-0.5 text-xs text-zinc-500">Theo dõi: {formatDate(f.followedAt)}</p>
                <p className="mt-1 text-sm">
                  Mới nhất: <span className="font-medium">{f.latestChapter || "—"}</span>
                </p>
                {f.lastReadChapter && (
                  <p className="text-xs text-zinc-500">Đã đọc: {f.lastReadChapter}</p>
                )}
                {hasNew && (
                  <span className="mt-1 inline-block rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-semibold text-white">
                    Có chương mới
                  </span>
                )}
                <div className="mt-2 flex gap-2">
                  <Link
                    href={`/truyen-tranh/${f.comicSlug}`}
                    className="rounded-md bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    Xem
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleFollow(f)}
                    className="inline-flex items-center gap-1 rounded-md border border-zinc-300 px-3 py-1 text-xs hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                  >
                    <Trash2 className="h-3 w-3" /> Bỏ theo dõi
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
