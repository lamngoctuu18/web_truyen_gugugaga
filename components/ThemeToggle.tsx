"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { DEFAULT_SETTINGS, STORAGE_KEYS, getSettings, setSettings } from "@/lib/storage";
import type { ReaderTheme } from "@/lib/types";

export default function ThemeToggle() {
  const [theme, setThemeState] = useState<ReaderTheme>("system");

  useEffect(() => {
    setThemeState(getSettings().theme);
    const onStorage = (e: StorageEvent) => {
      if (e.key && e.key !== STORAGE_KEYS.settings) return;
      setThemeState(getSettings().theme);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const cycle = () => {
    const order: ReaderTheme[] = ["light", "dark", "system"];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    const s = { ...DEFAULT_SETTINGS, ...getSettings(), theme: next };
    setSettings(s);
    setThemeState(next);
  };

  const Icon = theme === "light" ? Sun : theme === "dark" ? Moon : Monitor;

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={`Chế độ giao diện: ${theme}`}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}
