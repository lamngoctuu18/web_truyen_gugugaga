"use client";

import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Settings,
  X
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { DEFAULT_SETTINGS, getSettings, setSettings } from "@/lib/storage";
import type { ReaderSettings } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Props {
  comicSlug: string;
  prevSlug?: string;
  nextSlug?: string;
  onSettingsChange?: (s: ReaderSettings) => void;
}

export default function ReaderToolbar({
  comicSlug,
  prevSlug,
  nextSlug,
  onSettingsChange
}: Props) {
  const [open, setOpen] = useState(false);
  const [settings, setLocal] = useState<ReaderSettings>(DEFAULT_SETTINGS);

  useEffect(() => setLocal(getSettings()), []);

  const update = (patch: Partial<ReaderSettings>) => {
    const next = { ...settings, ...patch };
    setLocal(next);
    setSettings(next);
    onSettingsChange?.(next);
  };

  const scrollTop = () => window.scrollTo({ top: 0, behavior: "smooth" });
  const scrollBottom = () =>
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });

  const btn =
    "inline-flex h-10 w-10 items-center justify-center rounded-full bg-zinc-900/85 text-white shadow-lg backdrop-blur transition hover:bg-indigo-600 disabled:opacity-40 dark:bg-zinc-800/90";

  return (
    <>
      <div className="fixed bottom-4 right-4 z-40 flex flex-col gap-2">
        <button type="button" aria-label="Lên đầu" onClick={scrollTop} className={btn}>
          <ArrowUp className="h-4 w-4" />
        </button>
        <button type="button" aria-label="Xuống cuối" onClick={scrollBottom} className={btn}>
          <ArrowDown className="h-4 w-4" />
        </button>
        <Link
          aria-label="Chương trước"
          href={prevSlug ? `/doc-truyen/${comicSlug}/${prevSlug}` : "#"}
          className={cn(btn, !prevSlug && "pointer-events-none opacity-40")}
        >
          <ChevronLeft className="h-4 w-4" />
        </Link>
        <Link
          aria-label="Chương sau"
          href={nextSlug ? `/doc-truyen/${comicSlug}/${nextSlug}` : "#"}
          className={cn(btn, !nextSlug && "pointer-events-none opacity-40")}
        >
          <ChevronRight className="h-4 w-4" />
        </Link>
        <button
          type="button"
          aria-label="Cài đặt"
          onClick={() => setOpen(true)}
          className={btn}
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute right-0 top-0 h-full w-[88vw] max-w-sm overflow-y-auto bg-white p-5 shadow-xl dark:bg-zinc-950">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold">Cài đặt trình đọc</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Đóng"
                className="rounded-md p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 text-sm">
              <div>
                <label className="mb-1 block font-medium">Giao diện</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["light", "dark", "system"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => update({ theme: t })}
                      className={cn(
                        "rounded-md border px-2 py-1.5",
                        settings.theme === t
                          ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-200"
                          : "border-zinc-200 dark:border-zinc-700"
                      )}
                    >
                      {t === "light" ? "Sáng" : t === "dark" ? "Tối" : "Hệ thống"}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block font-medium">Chế độ đọc</label>
                <div className="grid grid-cols-2 gap-2">
                  {(["vertical", "single"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => update({ readerMode: m })}
                      className={cn(
                        "rounded-md border px-2 py-1.5",
                        settings.readerMode === m
                          ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-200"
                          : "border-zinc-200 dark:border-zinc-700"
                      )}
                    >
                      {m === "vertical" ? "Cuộn dọc" : "Từng trang"}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block font-medium">
                  Chiều rộng ảnh: {settings.imageWidth}px
                </label>
                <input
                  type="range"
                  min={400}
                  max={1400}
                  step={50}
                  value={settings.imageWidth}
                  onChange={(e) => update({ imageWidth: Number(e.target.value) })}
                  className="w-full"
                />
              </div>

              <div>
                <label className="mb-1 block font-medium">Màu nền</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["white", "black", "sepia"] as const).map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => update({ background: b })}
                      className={cn(
                        "rounded-md border px-2 py-1.5",
                        settings.background === b
                          ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-200"
                          : "border-zinc-200 dark:border-zinc-700"
                      )}
                    >
                      {b === "white" ? "Trắng" : b === "black" ? "Đen" : "Sepia"}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settings.hideHeaderWhenReading}
                  onChange={(e) => update({ hideHeaderWhenReading: e.target.checked })}
                />
                Ẩn header khi đọc
              </label>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
