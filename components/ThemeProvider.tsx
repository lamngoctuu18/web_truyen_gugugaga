"use client";

import { useEffect } from "react";
import { DEFAULT_SETTINGS, STORAGE_KEYS } from "@/lib/storage";
import type { ReaderSettings } from "@/lib/types";

function applyTheme(theme: ReaderSettings["theme"]) {
  const root = document.documentElement;
  const isDark =
    theme === "dark" ||
    (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  root.classList.toggle("dark", isDark);
}

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const read = (): ReaderSettings => {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.settings);
        if (!raw) return DEFAULT_SETTINGS;
        return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<ReaderSettings>) };
      } catch {
        return DEFAULT_SETTINGS;
      }
    };
    applyTheme(read().theme);

    const onStorage = (e: StorageEvent) => {
      if (e.key && e.key !== STORAGE_KEYS.settings) return;
      applyTheme(read().theme);
    };
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const onMql = () => applyTheme(read().theme);
    window.addEventListener("storage", onStorage);
    mql.addEventListener("change", onMql);
    return () => {
      window.removeEventListener("storage", onStorage);
      mql.removeEventListener("change", onMql);
    };
  }, []);

  return <>{children}</>;
}
