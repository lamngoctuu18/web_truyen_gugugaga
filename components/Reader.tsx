"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ReaderToolbar from "./ReaderToolbar";
import type { ChapterApiData, ChapterServer, ReaderSettings } from "@/lib/types";
import {
  DEFAULT_SETTINGS,
  getSettings,
  markFollowRead,
  upsertHistory
} from "@/lib/storage";
import { chapterSlugFromApi, cn } from "@/lib/utils";

interface Props {
  comicSlug: string;
  comicName: string;
  thumbnail: string;
  chapterSlug: string;
  servers: ChapterServer[];
}

export default function Reader({
  comicSlug,
  comicName,
  thumbnail,
  chapterSlug,
  servers
}: Props) {
  const router = useRouter();
  const [data, setData] = useState<ChapterApiData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState<ReaderSettings>(DEFAULT_SETTINGS);
  const [pageIndex, setPageIndex] = useState(0);
  const lastSavedRef = useRef(0);

  const chapters = useMemo(() => servers?.[0]?.server_data ?? [], [servers]);
  const currentIndex = chapters.findIndex(
    (c) => chapterSlugFromApi(c.chapter_api_data) === chapterSlug
  );
  const prevSlug =
    currentIndex > 0
      ? chapterSlugFromApi(chapters[currentIndex - 1].chapter_api_data)
      : undefined;
  const nextSlug =
    currentIndex >= 0 && currentIndex < chapters.length - 1
      ? chapterSlugFromApi(chapters[currentIndex + 1].chapter_api_data)
      : undefined;

  const chapterApiUrl = chapters[currentIndex]?.chapter_api_data ?? "";

  useEffect(() => setSettings(getSettings()), []);

  useEffect(() => {
    if (!chapterApiUrl) return;
    let aborted = false;
    setLoading(true);
    setError(null);
    setPageIndex(0);
    const proxied = `/api/otruyen/_raw?url=${encodeURIComponent(chapterApiUrl)}`;
    fetch(proxied)
      .then((r) => {
        if (!r.ok) throw new Error(`Lỗi tải chương (${r.status})`);
        return r.json();
      })
      .then((json) => {
        if (aborted) return;
        const d = (json?.data ?? json) as ChapterApiData;
        setData(d);
        setLoading(false);
        const chName = chapters[currentIndex]?.chapter_name ?? "";
        upsertHistory({
          comicSlug,
          comicName,
          thumbnail,
          chapterName: chName,
          chapterSlug,
          chapterApiUrl,
          progress: 0,
          lastReadAt: Date.now()
        });
        markFollowRead(comicSlug, chName);
      })
      .catch((e: Error) => {
        if (aborted) return;
        setError(e.message);
        setLoading(false);
      });
    return () => {
      aborted = true;
    };
  }, [chapterApiUrl, chapterSlug, comicSlug, comicName, thumbnail, currentIndex, chapters]);

  useEffect(() => {
    const onScroll = () => {
      const now = Date.now();
      if (now - lastSavedRef.current < 2000) return;
      lastSavedRef.current = now;
      const max = document.body.scrollHeight - window.innerHeight;
      const progress = max > 0 ? window.scrollY / max : 0;
      const chName = chapters[currentIndex]?.chapter_name ?? "";
      upsertHistory({
        comicSlug,
        comicName,
        thumbnail,
        chapterName: chName,
        chapterSlug,
        chapterApiUrl,
        progress,
        lastReadAt: Date.now()
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [comicSlug, comicName, thumbnail, chapterSlug, chapterApiUrl, currentIndex, chapters]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowLeft" && prevSlug) router.push(`/doc-truyen/${comicSlug}/${prevSlug}`);
      if (e.key === "ArrowRight" && nextSlug) router.push(`/doc-truyen/${comicSlug}/${nextSlug}`);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [comicSlug, prevSlug, nextSlug, router]);

  const images = useMemo(() => {
    if (!data) return [];
    return data.item.chapter_image.map((img) => ({
      ...img,
      src: `${data.domain_cdn}/${data.item.chapter_path}/${img.image_file}`
    }));
  }, [data]);

  const bgClass =
    settings.background === "white"
      ? "reader-bg-white"
      : settings.background === "sepia"
        ? "reader-bg-sepia"
        : "reader-bg-black";

  return (
    <div className={cn("min-h-screen pb-24", bgClass)}>
      <div className="mx-auto max-w-screen-xl px-3 py-3">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 text-sm">
          <div>
            <Link href={`/truyen-tranh/${comicSlug}`} className="font-semibold hover:underline">
              {comicName}
            </Link>
            <span className="mx-2 opacity-60">/</span>
            <span>Chương {chapters[currentIndex]?.chapter_name ?? ""}</span>
          </div>
          <ChapterSelect comicSlug={comicSlug} servers={servers} current={chapterSlug} />
        </div>

        {loading && (
          <div className="py-16 text-center text-sm opacity-70">Đang tải chương...</div>
        )}
        {error && (
          <div className="rounded-md border border-red-500/40 bg-red-500/10 p-4 text-center text-sm text-red-500">
            {error}
          </div>
        )}

        {!loading && !error && images.length > 0 && (
          <div className="flex flex-col items-center">
            {settings.readerMode === "vertical" ? (
              images.map((img) => (
                <img
                  key={img.image_page}
                  src={img.src}
                  alt={`Trang ${img.image_page}`}
                  loading="lazy"
                  style={{ maxWidth: `${settings.imageWidth}px`, width: "100%" }}
                  className="h-auto"
                />
              ))
            ) : (
              <>
                <img
                  src={images[pageIndex]?.src}
                  alt={`Trang ${images[pageIndex]?.image_page}`}
                  style={{ maxWidth: `${settings.imageWidth}px`, width: "100%" }}
                  className="h-auto"
                />
                <div className="mt-4 flex items-center gap-3 text-sm">
                  <button
                    type="button"
                    onClick={() => setPageIndex((i) => Math.max(0, i - 1))}
                    disabled={pageIndex === 0}
                    className="rounded-md border border-current/30 px-3 py-1 disabled:opacity-40"
                  >
                    Trang trước
                  </button>
                  <span>
                    {pageIndex + 1} / {images.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPageIndex((i) => Math.min(images.length - 1, i + 1))}
                    disabled={pageIndex >= images.length - 1}
                    className="rounded-md border border-current/30 px-3 py-1 disabled:opacity-40"
                  >
                    Trang sau
                  </button>
                </div>
              </>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {prevSlug && (
                <Link
                  href={`/doc-truyen/${comicSlug}/${prevSlug}`}
                  className="rounded-md border border-current/30 px-4 py-2 text-sm font-medium hover:bg-current/10"
                >
                  Chương trước
                </Link>
              )}
              <Link
                href={`/truyen-tranh/${comicSlug}`}
                className="rounded-md border border-current/30 px-4 py-2 text-sm font-medium hover:bg-current/10"
              >
                Danh sách chương
              </Link>
              {nextSlug && (
                <Link
                  href={`/doc-truyen/${comicSlug}/${nextSlug}`}
                  className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Chương sau
                </Link>
              )}
            </div>
          </div>
        )}
      </div>

      <ReaderToolbar
        comicSlug={comicSlug}
        prevSlug={prevSlug}
        nextSlug={nextSlug}
        onSettingsChange={setSettings}
      />
    </div>
  );
}

function ChapterSelect({
  comicSlug,
  servers,
  current
}: {
  comicSlug: string;
  servers: ChapterServer[];
  current: string;
}) {
  const router = useRouter();
  const chapters = servers?.[0]?.server_data ?? [];
  return (
    <select
      aria-label="Chọn chương"
      value={current}
      onChange={(e) => router.push(`/doc-truyen/${comicSlug}/${e.target.value}`)}
      className="rounded-md border border-current/30 bg-transparent px-2 py-1 text-sm"
    >
      {chapters
        .slice()
        .reverse()
        .map((c) => {
          const slug = chapterSlugFromApi(c.chapter_api_data);
          return (
            <option key={slug} value={slug} className="bg-zinc-900 text-white">
              Chương {c.chapter_name}
            </option>
          );
        })}
    </select>
  );
}
