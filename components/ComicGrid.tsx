import ComicCard from "./ComicCard";
import type { ComicItem } from "@/lib/types";

export default function ComicGrid({
  items,
  cdn
}: {
  items: ComicItem[];
  cdn?: string;
}) {
  if (!items?.length) {
    return (
      <div className="rounded-lg border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
        Không có truyện nào.
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {items.map((c) => (
        <ComicCard key={c._id ?? c.slug} comic={c} cdn={cdn} />
      ))}
    </div>
  );
}
