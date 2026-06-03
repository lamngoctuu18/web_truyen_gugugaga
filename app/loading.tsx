import { GridSkeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-screen-2xl px-3 py-6 sm:px-4">
      <div className="mb-8 h-48 animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
      <GridSkeleton count={18} />
    </div>
  );
}
