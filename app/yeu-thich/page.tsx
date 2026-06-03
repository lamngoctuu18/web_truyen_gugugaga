"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart, X } from "lucide-react";
import { STORAGE_KEYS, getFavorites, toggleFavorite } from "@/lib/storage";
import type { FavoriteEntry } from "@/lib/types";

export default function FavoritesPage() {
  const [items, setItems] = useState<FavoriteEntry[]>([]);

  useEffect(() => {
    const refresh = () => setItems(getFavorites());
    refresh();
    const onStorage = (e: StorageEvent) => {
      if (e.key && e.key !== STORAGE_KEYS.favorites) return;
      refresh();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return (
    <div className="mx-auto max-w-screen-2xl px-3 py-6 sm:px-4">
      <h1 className="mb-5 flex items-center gap-2 text-2xl font-bold">
        <Heart className="h-5 w-5 text-red-500" /> Yêu thích
      </h1>

      {items.length === 0 && (
        <p className="rounded-lg border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500 dark:border-zinc-700">
          Chưa có truyện yêu thích.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {items.map((f) => (
          <div
            key={f.comicSlug}
            className="group relative overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
          >
            <Link href={`/truyen-tranh/${f.comicSlug}`}>
              <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                {f.thumbnail && (
                  <Image src={f.thumbnail} alt={f.comicName} fill sizes="200px" className="object-cover" />
                )}
              </div>
              <div className="p-2.5">
                <h3 className="line-clamp-2 text-sm font-semibold">{f.comicName}</h3>
              </div>
            </Link>
            <button
              type="button"
              aria-label="Bỏ yêu thích"
              onClick={() => toggleFavorite(f)}
              className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
