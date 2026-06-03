"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BookOpen, Clock, LayoutGrid, Sparkles, Tag } from "lucide-react";
import type { ComicItem } from "@/lib/types";
import { darken, extractDominantColor, withAlpha } from "@/lib/extractColor";

interface Props {
  comics: ComicItem[];
  cdn: string;
}

const INTERVAL = 5000;
const CARD_W = 185;
const CARD_W_SM = 140;
const GAP = 20;
const MAX_VISIBLE_SIDE = 2;
const FALLBACK = "rgb(91, 33, 182)";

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
  const pool = useMemo(() => comics.slice(0, 10), [comics]);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [colors, setColors] = useState<Record<string, string>>({});
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const handler = () => setIsMobile(mq.matches);
    handler();
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      for (const c of pool) {
        if (cancelled) return;
        if (!c.thumb_url) continue;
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
    if (paused || pool.length <= 1) return;
    const t = setInterval(() => setActive((p) => (p + 1) % pool.length), INTERVAL);
    return () => clearInterval(t);
  }, [paused, pool.length]);

  const activeComic = pool[active];
  const accent = (activeComic && colors[activeComic.slug]) || FALLBACK;
  const accentTintStrong = withAlpha(darken(accent, 0.55), 0.28);
  const accentTintSoft = withAlpha(darken(accent, 1.1), 0.18);

  const step = (isMobile ? CARD_W_SM : CARD_W) + GAP;
  const cardW = isMobile ? CARD_W_SM : CARD_W;
  const cardH = Math.round(cardW * (3 / 2));

  const originName = activeComic?.origin_name?.filter(Boolean).join(" / ");
  const latestChapter = activeComic?.chaptersLatest?.[0]?.chapter_name;
  const categories = activeComic?.category?.slice(0, 4) ?? [];

  return (
    <section className="w-full px-2 py-4 sm:px-4 sm:py-6">
      <div
        className="relative mx-auto max-w-[1600px] overflow-hidden rounded-[28px] border border-white/20 shadow-2xl shadow-black/40 backdrop-blur-md backdrop-saturate-150 transition-colors duration-[1200ms] ease-out md:rounded-[36px]"
        style={{ backgroundColor: accentTintStrong }}
      >
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-[1200ms]"
          style={{
            background: `radial-gradient(circle at 15% 20%, ${accentTintSoft}, transparent 55%), radial-gradient(circle at 90% 90%, ${accentTintStrong}, transparent 60%)`,
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.10),transparent_55%),radial-gradient(circle_at_bottom_right,rgba(0,0,0,0.20),transparent_70%)]" />

        <div className="relative grid items-center gap-10 px-6 py-10 md:px-14 md:py-14 lg:grid-cols-[1.05fr_1fr]">
          <div className="relative z-10 min-h-[420px]">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md">
              <Sparkles className="h-4 w-4" /> GuguGaga · Truyện nổi bật
            </div>

            {activeComic && (
              <div key={activeComic.slug} className="hero-fade-up">
                <h1 className="line-clamp-2 max-w-2xl pb-1 text-3xl font-black leading-[1.3] tracking-tight text-white drop-shadow-lg md:text-5xl md:leading-[1.25] lg:text-6xl lg:leading-[1.2]">
                  {activeComic.name}
                </h1>

                {originName && (
                  <p className="mt-2 line-clamp-1 max-w-2xl text-base italic text-white/70 md:text-lg">
                    {originName}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold md:text-sm">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/90 px-3 py-1 text-emerald-950">
                    <BookOpen className="h-3.5 w-3.5" /> {formatStatus(activeComic.status)}
                  </span>
                  {latestChapter && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-white backdrop-blur-md">
                      Chapter {latestChapter}
                    </span>
                  )}
                  {activeComic.updatedAt && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-white/85 backdrop-blur-md">
                      <Clock className="h-3.5 w-3.5" /> {formatUpdated(activeComic.updatedAt)}
                    </span>
                  )}
                </div>

                {categories.length > 0 && (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Tag className="h-4 w-4 text-white/60" />
                    {categories.map((c) => (
                      <Link
                        key={c.slug}
                        href={`/the-loai/${c.slug}`}
                        className="rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-medium text-white/85 transition hover:bg-white/15"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                )}

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href={`/truyen-tranh/${activeComic.slug}`}
                    className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 font-bold text-zinc-900 shadow-lg shadow-black/30 transition hover:-translate-y-1 hover:bg-zinc-100"
                  >
                    Đọc ngay <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/danh-sach/truyen-moi"
                    className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-6 py-3.5 font-bold text-white backdrop-blur-md transition hover:-translate-y-1 hover:bg-white/20"
                  >
                    <LayoutGrid className="h-4 w-4" /> Khám phá thêm
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div
            className="relative"
            style={{ height: cardH + 80 }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="absolute inset-x-0 top-0" style={{ height: cardH }}>
              {pool.map((comic, i) => {
                const rawOffset = (i - active + pool.length) % pool.length;
                const rel = rawOffset > pool.length / 2 ? rawOffset - pool.length : rawOffset;
                const abs = Math.abs(rel);
                const hidden = abs > MAX_VISIBLE_SIDE;
                const scale = hidden ? 0.7 : 1 - abs * 0.1;
                const opacity = hidden ? 0 : 1 - abs * 0.25;
                const blur = abs >= 2 ? 2 : 0;
                const zIndex = 20 - abs;

                return (
                  <Link
                    key={comic.slug}
                    href={`/truyen-tranh/${comic.slug}`}
                    aria-hidden={hidden}
                    tabIndex={hidden ? -1 : 0}
                    onMouseEnter={() => setActive(i)}
                    className="absolute left-1/2 top-1/2 overflow-hidden rounded-2xl border border-white/15 bg-black/30 shadow-2xl shadow-black/40 will-change-transform"
                    style={{
                      width: cardW,
                      height: cardH,
                      transform: `translate(calc(-50% + ${rel * step}px), -50%) scale(${scale})`,
                      opacity,
                      filter: blur ? `blur(${blur}px)` : undefined,
                      zIndex,
                      transition:
                        "transform 800ms cubic-bezier(0.22, 1, 0.36, 1), opacity 800ms ease, filter 800ms ease",
                      pointerEvents: hidden ? "none" : undefined,
                    }}
                  >
                    {comic.thumb_url && (
                      <img
                        src={`${cdn}/uploads/comics/${comic.thumb_url}`}
                        alt={comic.name}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    )}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-3">
                      <p className="line-clamp-2 text-sm font-bold text-white">{comic.name}</p>
                    </div>
                  </Link>
                );
              })}
            </div>

            {pool.length > 1 && (
              <div className="absolute inset-x-0 bottom-0 flex justify-center gap-2">
                {pool.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActive(i)}
                    aria-label={`Chuyển đến truyện ${i + 1}`}
                    className={`h-2 rounded-full transition-all duration-500 ${
                      i === active ? "w-8 bg-white" : "w-2 bg-white/40 hover:bg-white/70"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
