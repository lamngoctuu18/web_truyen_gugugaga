"use client";

import { Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { STORAGE_KEYS, isFavorited, toggleFavorite } from "@/lib/storage";
import type { FavoriteEntry } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function FavoriteButton({ entry }: { entry: FavoriteEntry }) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    setActive(isFavorited(entry.comicSlug));
    const onStorage = (e: StorageEvent) => {
      if (e.key && e.key !== STORAGE_KEYS.favorites) return;
      setActive(isFavorited(entry.comicSlug));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [entry.comicSlug]);

  return (
    <button
      type="button"
      onClick={() => setActive(toggleFavorite(entry))}
      aria-pressed={active}
      aria-label={active ? "Bỏ yêu thích" : "Yêu thích"}
      className={cn(
        "inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition",
        active
          ? "border-red-500 bg-red-500 text-white hover:bg-red-600"
          : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
      )}
    >
      <Heart className={cn("h-4 w-4", active && "fill-current")} />
      {active ? "Đã yêu thích" : "Yêu thích"}
    </button>
  );
}
