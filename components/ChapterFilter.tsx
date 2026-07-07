"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Filter } from "lucide-react";

const OPTIONS = [
  { label: "Tất cả", value: "" },
  { label: "Dưới 50 chap", value: "under-50" },
  { label: "50 - 100 chap", value: "50-100" },
  { label: "100 - 200 chap", value: "100-200" },
  { label: "Trên 200 chap", value: "over-200" },
];

export default function ChapterFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentVal = searchParams.get("chap") || "";

  const onChange = (val: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (val) {
      params.set("chap", val);
    } else {
      params.delete("chap");
    }
    params.delete("page"); // Reset to page 1
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="mb-6 flex flex-col gap-2.5 rounded-xl border border-zinc-200 bg-white/50 p-4 shadow-sm backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:bg-zinc-900/50">
      <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
        <Filter className="h-4.5 w-4.5 text-indigo-500" />
        <span className="text-sm font-semibold">Số lượng chương:</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {OPTIONS.map((opt) => {
          const active = currentVal === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                active
                  ? "bg-indigo-600 text-white shadow-sm ring-1 ring-indigo-500/20 dark:bg-indigo-500"
                  : "border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
