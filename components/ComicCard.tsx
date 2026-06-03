import Image from "next/image";
import Link from "next/link";
import { Clock } from "lucide-react";
import type { ComicItem } from "@/lib/types";
import { statusLabel, thumbUrl } from "@/lib/utils";

export default function ComicCard({
  comic,
  cdn
}: {
  comic: ComicItem;
  cdn?: string;
}) {
  const latest = comic.chaptersLatest?.[0]?.chapter_name;
  const status = comic.status;

  return (
    <Link
      href={`/truyen-tranh/${comic.slug}`}
      className="group block overflow-hidden rounded-lg border border-zinc-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
        {comic.thumb_url ? (
          <Image
            src={thumbUrl(comic.thumb_url, cdn)}
            alt={comic.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : null}
        {status && (
          <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur">
            {statusLabel(status)}
          </span>
        )}
        {comic.sub_docquyen && (
          <span className="absolute right-2 top-2 rounded-full bg-indigo-500 px-2 py-0.5 text-[10px] font-semibold text-white">
            Độc quyền
          </span>
        )}
      </div>
      <div className="p-2.5">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-zinc-900 group-hover:text-indigo-600 dark:text-zinc-100 dark:group-hover:text-indigo-400">
          {comic.name}
        </h3>
        {latest && (
          <p className="mt-1 flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
            <Clock className="h-3 w-3" />
            <span className="truncate">Chương {latest}</span>
          </p>
        )}
      </div>
    </Link>
  );
}
