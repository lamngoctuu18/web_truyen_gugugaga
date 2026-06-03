import { Skeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-screen-2xl px-3 py-6 sm:px-4">
      <div className="grid gap-6 md:grid-cols-[260px_1fr]">
        <Skeleton className="aspect-[2/3] w-full max-w-xs rounded-xl" />
        <div className="space-y-3">
          <Skeleton className="h-7 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-2/5" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
      <Skeleton className="mt-8 h-80 w-full rounded-lg" />
    </div>
  );
}
