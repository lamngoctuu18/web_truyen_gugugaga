"use client";

import Link from "next/link";
import { TouchEvent, useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Clock, Info, Play, Sparkles, Tag } from "lucide-react";
import type { ComicItem, HistoryEntry } from "@/lib/types";
import { darken, extractDominantColor, withAlpha } from "@/lib/extractColor";
import { getHistory } from "@/lib/storage";

interface Props {
  comics: ComicItem[];
  cdn: string;
}

const INTERVAL = 6000;
const FALLBACK = "rgb(91, 33, 182)";
const SWIPE_THRESHOLD = 50;

function formatStatus(s?: string): string {
  if (!s) return "Đang cập nhật";
  if (s === "ongoing") return "Đang tiến hành";
  if (s === "completed") return "Hoàn thành";
  if (s === "coming_soon" || s === "coming-soon") return "Sắp ra mắt";
  return s;
}

function formatUpdated(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const diff = Date.now() - d.getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m} phút trước`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} giờ trước`;
  const days = Math.floor(h / 24);
  if (days < 30) return `${days} ngày trước`;
  return d.toLocaleDateString("vi-VN");
}

export default function HeroCarousel({ comics, cdn }: Props) {
  const pool = useMemo(() => comics.slice(0, 8), [comics]);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [colors, setColors] = useState<Record<string, string>>({});
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [progress, setProgress] = useState(0);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      for (const c of pool) {
        if (cancelled || !c.thumb_url) continue;
        const proxied = `/api/img?url=${encodeURIComponent(`${cdn}/uploads/comics/${c.thumb_url}`)}`;
        const color = await extractDominantColor(proxied);
        if (cancelled) return;
        setColors((prev) => ({ ...prev, [c.slug]: color }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pool, cdn]);

  useEffect(() => {
    setProgress(0);
    if (paused || pool.length <= 1) return;
    const start = Date.now();
    const tick = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, (elapsed / INTERVAL) * 100);
      setProgress(pct);
      if (elapsed >= INTERVAL) {
        setActive((p) => (p + 1) % pool.length);
      }
    }, 80);
    return () => clearInterval(tick);
  }, [active, paused, pool.length]);

  const onTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: TouchEvent) => {
    if (touchStartX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > SWIPE_THRESHOLD && pool.length > 1) {
      setActive((p) =>
        dx < 0 ? (p + 1) % pool.length : (p - 1 + pool.length) % pool.length
      );
    }
    touchStartX.current = null;
  };

  const activeComic = pool[active];
  const accent = (activeComic && colors[activeComic.slug]) || FALLBACK;
  const glow = withAlpha(accent, 0.5);
  const accentDeep = darken(accent, 0.4);

  const originName = activeComic?.origin_name?.filter(Boolean).join(" / ");
  const latestChapter = activeComic?.chaptersLatest?.[0]?.chapter_name;
  const categories = activeComic?.category?.slice(0, 4) ?? [];
  const historyEntry = activeComic ? history.find((h) => h.comicSlug === activeComic.slug) : undefined;

  const coverUrl = (c?: ComicItem) =>
    c?.thumb_url ? `${cdn}/uploads/comics/${c.thumb_url}` : "";

  return (
    <section
      className="relative w-full"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="mx-auto max-w-[1600px] px-2 py-4 sm:px-4 sm:py-6">
        <div
          className="relative h-[580px] overflow-hidden rounded-[24px] border border-white/10 bg-black shadow-2xl shadow-black/50 sm:h-[540px] md:h-[560px] md:rounded-[36px] lg:h-[600px]"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {/* Background covers crossfade */}
          <div className="absolute inset-0">
            {pool.map((c, i) => (
              <div
                key={c.slug}
                className="absolute inset-0 bg-cover bg-center transition-opacity duration-[1200ms] ease-out"
                style={{
                  backgroundImage: `url('${coverUrl(c)}')`,
                  opacity: i === active ? 1 : 0,
                  transform: "scale(1.08)",
                  filter: "blur(8px) saturate(120%)",
                }}
              />
            ))}
          </div>

          {/* Netflix-style overlays */}
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/85 to-black/20 lg:via-black/75 lg:to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-black/40" />

          {/* Bottom violet glow for depth (mobile esp.) */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-purple-500/20 to-transparent"
          />

          {/* Accent radial glow */}
          <div
            aria-hidden
            className="pointer-events-none absolute -right-32 top-1/2 hidden h-[640px] w-[640px] -translate-y-1/2 rounded-full opacity-75 blur-3xl transition-all duration-[1200ms] lg:block"
            style={{ background: glow }}
          />

          {/* Content */}
          <div className="relative grid h-full grid-cols-1 gap-6 px-5 pb-36 pt-5 sm:px-8 sm:pb-32 sm:pt-8 md:px-12 md:pb-32 md:pt-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:gap-4 lg:px-14 lg:pb-32">
            {/* Left: text */}
            <div className="relative z-10 flex h-full flex-col justify-start pt-1 lg:justify-center lg:pt-0">
              <div className="mb-2.5 inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white/90 backdrop-blur-sm sm:mb-4 sm:px-3.5 sm:py-1.5 sm:text-xs">
                <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> Truyện nổi bật
              </div>

              {activeComic && (
                <div key={activeComic.slug} className="hero-fade-up">
                  <h1 className="line-clamp-2 max-w-2xl pb-1 text-2xl font-black leading-[1.15] tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.6)] sm:text-3xl md:text-4xl lg:text-5xl">
                    {activeComic.name}
                  </h1>

                  {originName && (
                    <p className="mt-1 line-clamp-1 max-w-xl text-xs italic text-white/65 sm:text-sm md:text-base">
                      {originName}
                    </p>
                  )}

                  {/* Mobile cover — between title and CTA */}
                  {activeComic.thumb_url && (
                    <Link
                      href={`/truyen-tranh/${activeComic.slug}`}
                      className="hero-fade-in mx-auto mt-5 mb-0 block lg:hidden"
                      style={{ width: 120, height: 170 }}
                    >
                      <div
                        className="relative h-full w-full overflow-hidden rounded-xl border border-white/20"
                        style={{
                          boxShadow: `0 0 40px ${withAlpha(accent, 0.4)}, 0 20px 40px rgba(0,0,0,0.6)`,
                        }}
                      >
                        <img
                          src={coverUrl(activeComic)}
                          alt={activeComic.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </Link>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-white/85 sm:gap-x-4 sm:text-sm">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <BookOpen className="h-3.5 w-3.5 text-emerald-400 sm:h-4 sm:w-4" /> {formatStatus(activeComic.status)}
                    </span>
                    {latestChapter && (
                      <>
                        <span className="text-white/30">•</span>
                        <span className="font-semibold">Chapter {latestChapter}</span>
                      </>
                    )}
                    {activeComic.updatedAt && (
                      <>
                        <span className="hidden text-white/30 sm:inline">•</span>
                        <span className="hidden items-center gap-1 text-white/65 sm:inline-flex">
                          <Clock className="h-3.5 w-3.5" /> {formatUpdated(activeComic.updatedAt)}
                        </span>
                      </>
                    )}
                  </div>

                  {categories.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <Tag className="hidden h-3.5 w-3.5 text-white/50 sm:inline-block" />
                      {categories.map((c) => (
                        <Link
                          key={c.slug}
                          href={`/the-loai/${c.slug}`}
                          className="rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-white/85 transition hover:bg-white/15 sm:px-2.5 sm:py-1 sm:text-xs"
                        >
                          {c.name}
                        </Link>
                      ))}
                    </div>
                  )}

                  {historyEntry && (
                    <div className="mt-4 max-w-md">
                      <div className="mb-1.5 flex items-center justify-between text-xs text-white/70">
                        <span>Đã đọc Chapter {historyEntry.chapterName}</span>
                        <span className="font-semibold">{Math.round(historyEntry.progress)}%</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.max(2, Math.min(100, historyEntry.progress))}%`,
                            background: `linear-gradient(90deg, ${accent}, white)`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="mt-4 flex w-full gap-2 sm:mt-6 sm:gap-3">
                    <Link
                      href={
                        historyEntry
                          ? `/doc-truyen/${activeComic.slug}/${historyEntry.chapterSlug}`
                          : `/truyen-tranh/${activeComic.slug}`
                      }
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-fuchsia-900/40 transition hover:-translate-y-0.5 hover:shadow-fuchsia-900/60 sm:flex-none sm:px-7 sm:py-3.5 sm:text-base"
                    >
                      <Play className="h-4 w-4 fill-white sm:h-5 sm:w-5" />
                      {historyEntry ? "Đọc tiếp" : "Đọc ngay"}
                    </Link>
                    <Link
                      href={`/truyen-tranh/${activeComic.slug}`}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/20 sm:flex-none sm:px-6 sm:py-3.5 sm:text-base"
                    >
                      <Info className="h-4 w-4 sm:h-5 sm:w-5" /> Chi tiết
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Right: large featured cover (desktop only) */}
            <div className="relative hidden h-full items-center justify-center lg:flex">
              {activeComic && (
                <Link
                  key={activeComic.slug}
                  href={`/truyen-tranh/${activeComic.slug}`}
                  className="hero-fade-in group relative block"
                >
                  <div
                    aria-hidden
                    className="absolute -inset-12 rounded-full opacity-80 blur-3xl"
                    style={{ background: glow }}
                  />
                  <div
                    aria-hidden
                    className="absolute -inset-5 rounded-3xl opacity-60 blur-2xl"
                    style={{ background: accentDeep }}
                  />
                  <div className="relative h-[440px] w-[310px] overflow-hidden rounded-2xl border border-white/20 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.7)] transition-all duration-500 group-hover:-translate-y-2 group-hover:scale-[1.05] xl:h-[460px] xl:w-[325px]">
                    {activeComic.thumb_url && (
                      <img
                        src={coverUrl(activeComic)}
                        alt={activeComic.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-4">
                      <p className="line-clamp-2 text-sm font-bold text-white">{activeComic.name}</p>
                    </div>
                  </div>
                </Link>
              )}
            </div>
          </div>

          {/* Bottom thumbnail strip + progress bar */}
          {pool.length > 1 && (
            <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-4 pb-5 pt-10 md:px-12">
              <div className="flex items-end justify-start gap-2.5 overflow-x-auto pb-2 sm:gap-3 [&::-webkit-scrollbar]:hidden">
                {pool.map((c, i) => {
                  const isActive = i === active;
                  return (
                    <button
                      key={c.slug}
                      onClick={() => setActive(i)}
                      aria-label={`Chọn ${c.name}`}
                      className="relative shrink-0 overflow-hidden rounded-lg transition-all duration-300"
                      style={{
                        width: isActive ? 68 : 58,
                        height: isActive ? 95 : 80,
                        transform: isActive ? "scale(1.05)" : "scale(1)",
                        border: isActive ? `2px solid ${accent}` : "2px solid rgba(255,255,255,0.15)",
                        boxShadow: isActive ? `0 8px 20px -6px ${withAlpha(accent, 0.6)}` : "none",
                        opacity: isActive ? 1 : 0.5,
                      }}
                    >
                      {c.thumb_url && (
                        <img
                          src={coverUrl(c)}
                          alt={c.name}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Netflix-style auto-progress bar */}
              <div className="mt-3 h-0.5 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${progress}%`,
                    background: `linear-gradient(90deg, ${accent}, white)`,
                    transition: progress === 0 ? "none" : "width 80ms linear",
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
