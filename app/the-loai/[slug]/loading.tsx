import { GridSkeleton, Skeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-screen-2xl px-3 py-6 sm:px-4">
      <Skeleton className="mb-5 h-7 w-72" />
      <GridSkeleton count={18} />
    </div>
  );
}
