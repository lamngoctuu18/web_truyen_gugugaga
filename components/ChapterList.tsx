"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Clock, Search } from "lucide-react";
import type { ChapterServer } from "@/lib/types";
import { chapterSlugFromApi } from "@/lib/utils";

function formatChapterTime(raw?: string): string {
  if (!raw) return "";
  // API trả về ISO string hoặc Unix timestamp (số giây)
  const num = Number(raw);
  const d = isNaN(num) ? new Date(raw) : new Date(num * 1000);
  if (isNaN(d.getTime())) return "";
  const diff = Date.now() - d.getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Vừa xong";
  if (m < 60) return `${m} phút trước`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} giờ trước`;
  const days = Math.floor(h / 24);
  if (days < 30) return `${days} ngày trước`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} tháng trước`;
  return d.toLocaleDateString("vi-VN");
}

export default function ChapterList({
  comicSlug,
  servers
}: {
  comicSlug: string;
  servers: ChapterServer[];
}) {
  const allChapters = useMemo(
    () => (servers?.[0]?.server_data ?? []).slice().reverse(),
    [servers]
  );
  const [q, setQ] = useState("");

  const filtered = q
    ? allChapters.filter((c) =>
        c.chapter_name.toLowerCase().includes(q.toLowerCase())
      )
    : allChapters;

  return (
    <div className="rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-col gap-2 border-b border-zinc-200 p-3 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <h2 className="text-lg font-bold">Danh sách chương ({allChapters.length})</h2>
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm chương..."
            className="w-full rounded-md border border-zinc-200 bg-white py-1.5 pl-8 pr-2 text-sm outline-none ring-indigo-500/40 focus:ring-2 sm:w-56 dark:border-zinc-800 dark:bg-zinc-950"
          />
        </div>
      </div>
      <ul className="max-h-[480px] overflow-auto scrollbar-thin">
        {filtered.length === 0 && (
          <li className="p-4 text-center text-sm text-zinc-500">Không có chương nào.</li>
        )}
        {filtered.map((c) => {
          const slug = chapterSlugFromApi(c.chapter_api_data);
          const time = formatChapterTime(c.chapter_time);
          return (
            <li key={c.chapter_api_data} className="border-b border-zinc-100 last:border-0 dark:border-zinc-800">
              <Link
                href={`/doc-truyen/${comicSlug}/${slug}`}
                className="flex items-center justify-between px-4 py-2.5 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800"
              >
                <span className="font-medium">Chương {c.chapter_name}</span>
                <div className="ml-3 flex shrink-0 items-center gap-3">
                  {c.chapter_title && (
                    <span className="line-clamp-1 max-w-[120px] text-xs text-zinc-500">
                      {c.chapter_title}
                    </span>
                  )}
                  {time && (
                    <span className="flex items-center gap-1 whitespace-nowrap text-xs text-zinc-400">
                      <Clock className="h-3 w-3" />
                      {time}
                    </span>
                  )}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
