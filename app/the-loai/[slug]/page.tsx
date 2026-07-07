import { getByCategory } from "@/lib/api";
import ComicGrid from "@/components/ComicGrid";
import Pagination from "@/components/Pagination";
import ChapterFilter from "@/components/ChapterFilter";
import { getChapterCount } from "@/lib/utils";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: { slug: string } }) {
  return { title: `Thể loại: ${params.slug} - GuguGaga` };
}

export default async function CategoryPage({
  params,
  searchParams
}: {
  params: { slug: string };
  searchParams: { page?: string; chap?: string };
}) {
  const page = Math.max(1, parseInt(searchParams.page ?? "1", 10) || 1);
  const data = await getByCategory(params.slug, page);
  const pagination = data.params?.pagination;
  const title = data.seoOnPage?.titleHead ?? `Thể loại: ${params.slug}`;

  let items = data.items ?? [];
  const chapFilter = searchParams.chap;
  if (chapFilter) {
    items = items.filter((item) => {
      const count = getChapterCount(item.chaptersLatest);
      if (chapFilter === "under-50") return count < 50;
      if (chapFilter === "50-100") return count >= 50 && count <= 100;
      if (chapFilter === "100-200") return count >= 100 && count <= 200;
      if (chapFilter === "over-200") return count > 200;
      return true;
    });
  }

  return (
    <div className="mx-auto max-w-screen-2xl px-3 py-6 sm:px-4">
      <h1 className="mb-5 text-2xl font-bold">{title}</h1>

      <ChapterFilter />

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-200 py-16 text-center text-sm text-zinc-500 dark:border-zinc-800">
          Không tìm thấy truyện nào thuộc khoảng chương này trên trang hiện tại.
        </div>
      ) : (
        <ComicGrid items={items} cdn={data.APP_DOMAIN_CDN_IMAGE} />
      )}

      {pagination && (
        <Pagination
          basePath={`/the-loai/${params.slug}${chapFilter ? `?chap=${chapFilter}` : ""}`}
          page={pagination.currentPage || page}
          totalItems={pagination.totalItems}
          perPage={pagination.totalItemsPerPage}
        />
      )}
    </div>
  );
}

