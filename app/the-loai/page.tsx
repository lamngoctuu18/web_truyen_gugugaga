import Link from "next/link";
import { Tag } from "lucide-react";
import { getCategories } from "@/lib/api";

export const revalidate = 600;
export const metadata = { title: "Thể loại - GuguGaga" };

export default async function CategoriesPage() {
  const data = await getCategories();
  return (
    <div className="mx-auto max-w-screen-2xl px-3 py-6 sm:px-4">
      <h1 className="mb-5 flex items-center gap-2 text-2xl font-bold">
        <Tag className="h-5 w-5 text-indigo-500" /> Thể loại
      </h1>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {data.items.map((c) => (
          <Link
            key={c.slug}
            href={`/the-loai/${c.slug}`}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-center text-sm font-medium transition hover:border-indigo-500 hover:bg-indigo-50 hover:text-indigo-700 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-indigo-900/30 dark:hover:text-indigo-200"
          >
            {c.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
