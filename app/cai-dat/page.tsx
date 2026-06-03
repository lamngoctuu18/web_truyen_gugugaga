"use client";

import { ChangeEvent, useEffect, useRef, useState } from "react";
import { Download, RefreshCcw, Save, Trash2, Upload } from "lucide-react";
import {
  DEFAULT_SETTINGS,
  clearAll,
  exportAll,
  getSettings,
  importAll,
  setSettings
} from "@/lib/storage";
import type { ReaderSettings } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const [s, setS] = useState<ReaderSettings>(DEFAULT_SETTINGS);
  const [msg, setMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => setS(getSettings()), []);

  const save = (patch: Partial<ReaderSettings>) => {
    const next = { ...s, ...patch };
    setS(next);
    setSettings(next);
  };

  const onExport = () => {
    const blob = new Blob([exportAll()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gugugaga-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const onImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      importAll(text);
      setMsg("Đã nhập dữ liệu thành công.");
      setS(getSettings());
    } catch (err) {
      setMsg(`Lỗi nhập dữ liệu: ${(err as Error).message}`);
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  const tile = (active: boolean) =>
    cn(
      "rounded-md border px-3 py-2 text-sm",
      active
        ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-200"
        : "border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900"
    );

  return (
    <div className="mx-auto max-w-screen-md px-3 py-6 sm:px-4">
      <h1 className="mb-5 text-2xl font-bold">Cài đặt</h1>

      {msg && (
        <p className="mb-4 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300">
          {msg}
        </p>
      )}

      <section className="space-y-6 rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <div>
          <h2 className="mb-2 font-semibold">Giao diện</h2>
          <div className="grid grid-cols-3 gap-2">
            {(["light", "dark", "system"] as const).map((t) => (
              <button key={t} type="button" onClick={() => save({ theme: t })} className={tile(s.theme === t)}>
                {t === "light" ? "Sáng" : t === "dark" ? "Tối" : "Hệ thống"}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-2 font-semibold">Chế độ đọc</h2>
          <div className="grid grid-cols-2 gap-2">
            {(["vertical", "single"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => save({ readerMode: m })}
                className={tile(s.readerMode === m)}
              >
                {m === "vertical" ? "Cuộn dọc" : "Từng trang"}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-2 font-semibold">Chiều rộng ảnh: {s.imageWidth}px</h2>
          <input
            type="range"
            min={400}
            max={1400}
            step={50}
            value={s.imageWidth}
            onChange={(e) => save({ imageWidth: Number(e.target.value) })}
            className="w-full"
          />
        </div>

        <div>
          <h2 className="mb-2 font-semibold">Màu nền</h2>
          <div className="grid grid-cols-3 gap-2">
            {(["white", "black", "sepia"] as const).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => save({ background: b })}
                className={tile(s.background === b)}
              >
                {b === "white" ? "Trắng" : b === "black" ? "Đen" : "Sepia"}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={s.hideHeaderWhenReading}
            onChange={(e) => save({ hideHeaderWhenReading: e.target.checked })}
          />
          Ẩn header khi đọc
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={s.autoScroll}
            onChange={(e) => save({ autoScroll: e.target.checked })}
          />
          Bật tự cuộn (thử nghiệm)
        </label>
      </section>

      <section className="mt-6 rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-3 font-semibold">Dữ liệu</h2>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onExport}
            className="inline-flex items-center gap-1 rounded-md border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            <Download className="h-4 w-4" /> Xuất JSON
          </button>
          <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800">
            <Upload className="h-4 w-4" /> Nhập JSON
            <input ref={fileRef} type="file" accept="application/json" onChange={onImport} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() => {
              setSettings(DEFAULT_SETTINGS);
              setS(DEFAULT_SETTINGS);
            }}
            className="inline-flex items-center gap-1 rounded-md border border-zinc-300 px-3 py-2 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            <RefreshCcw className="h-4 w-4" /> Đặt lại cài đặt
          </button>
          <button
            type="button"
            onClick={() => {
              if (confirm("Xóa toàn bộ dữ liệu (lịch sử, theo dõi, yêu thích, cài đặt)?")) {
                clearAll();
                setS(DEFAULT_SETTINGS);
                setMsg("Đã xóa toàn bộ dữ liệu.");
              }
            }}
            className="inline-flex items-center gap-1 rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-600 hover:bg-red-100 dark:border-red-900/40 dark:bg-red-900/10 dark:text-red-400"
          >
            <Trash2 className="h-4 w-4" /> Xóa toàn bộ dữ liệu
          </button>
        </div>
        <p className="mt-3 text-xs text-zinc-500">
          Dữ liệu được lưu trong trình duyệt (localStorage). Xuất file để sao lưu hoặc đồng bộ giữa các thiết bị.
        </p>
        <div className="mt-3 flex items-center gap-2 text-xs text-zinc-500">
          <Save className="h-3.5 w-3.5" /> Thay đổi được lưu tự động.
        </div>
      </section>
    </div>
  );
}
