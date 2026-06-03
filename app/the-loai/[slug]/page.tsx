import { getByCategory } from "@/lib/api";
import ComicGrid from "@/components/ComicGrid";
import Pagination from "@/components/Pagination";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: { slug: string } }) {
  return { title: `Thể loại: ${params.slug} - GuguGaga` };
}

export default async function CategoryPage({
  params,
  searchParams
}: {
  params: { slug: string };
  searchParams: { page?: string };
}) {
  const page = Math.max(1, parseInt(searchParams.page ?? "1", 10) || 1);
  const data = await getByCategory(params.slug, page);
  const pagination = data.params?.pagination;
  const title = data.seoOnPage?.titleHead ?? `Thể loại: ${params.slug}`;

  return (
    <div className="mx-auto max-w-screen-2xl px-3 py-6 sm:px-4">
      <h1 className="mb-5 text-2xl font-bold">{title}</h1>
      <ComicGrid items={data.items ?? []} cdn={data.APP_DOMAIN_CDN_IMAGE} />
      {pagination && (
        <Pagination
          basePath={`/the-loai/${params.slug}`}
          page={pagination.currentPage || page}
          totalItems={pagination.totalItems}
          perPage={pagination.totalItemsPerPage}
        />
      )}
    </div>
  );
}
