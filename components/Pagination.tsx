import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Pagination({
  basePath,
  page,
  totalItems,
  perPage
}: {
  basePath: string;
  page: number;
  totalItems: number;
  perPage: number;
}) {
  const total = Math.max(1, Math.ceil(totalItems / Math.max(1, perPage)));
  if (total <= 1) return null;

  const window = 2;
  const pages: (number | "...")[] = [];
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || (i >= page - window && i <= page + window)) pages.push(i);
    else if (pages[pages.length - 1] !== "...") pages.push("...");
  }

  const href = (p: number) =>
    `${basePath}${basePath.includes("?") ? "&" : "?"}page=${p}`;

  return (
    <nav className="mt-6 flex flex-wrap items-center justify-center gap-1.5" aria-label="Phân trang">
      <Link
        href={href(Math.max(1, page - 1))}
        aria-disabled={page <= 1}
        className={cn(
          "inline-flex h-9 items-center gap-1 rounded-md border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900",
          page <= 1 && "pointer-events-none opacity-50"
        )}
      >
        <ChevronLeft className="h-4 w-4" /> Trước
      </Link>
      {pages.map((p, idx) =>
        p === "..." ? (
          <span key={`d${idx}`} className="px-2 text-zinc-500">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={href(p)}
            className={cn(
              "inline-flex h-9 min-w-9 items-center justify-center rounded-md border px-3 text-sm",
              p === page
                ? "border-indigo-500 bg-indigo-500 text-white"
                : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            )}
          >
            {p}
          </Link>
        )
      )}
      <Link
        href={href(Math.min(total, page + 1))}
        aria-disabled={page >= total}
        className={cn(
          "inline-flex h-9 items-center gap-1 rounded-md border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900",
          page >= total && "pointer-events-none opacity-50"
        )}
      >
        Sau <ChevronRight className="h-4 w-4" />
      </Link>
    </nav>
  );
}
