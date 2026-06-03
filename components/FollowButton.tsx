"use client";

import { Star } from "lucide-react";
import { useEffect, useState } from "react";
import { STORAGE_KEYS, isFollowed, toggleFollow } from "@/lib/storage";
import type { FollowEntry } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function FollowButton({ entry }: { entry: FollowEntry }) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    setActive(isFollowed(entry.comicSlug));
    const onStorage = (e: StorageEvent) => {
      if (e.key && e.key !== STORAGE_KEYS.follows) return;
      setActive(isFollowed(entry.comicSlug));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [entry.comicSlug]);

  return (
    <button
      type="button"
      onClick={() => setActive(toggleFollow(entry))}
      aria-pressed={active}
      aria-label={active ? "Bỏ theo dõi" : "Theo dõi"}
      className={cn(
        "inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition",
        active
          ? "border-indigo-500 bg-indigo-500 text-white hover:bg-indigo-600"
          : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
      )}
    >
      <Star className={cn("h-4 w-4", active && "fill-current")} />
      {active ? "Đang theo dõi" : "Theo dõi"}
    </button>
  );
}
