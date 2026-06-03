import { notFound } from "next/navigation";
import { getList } from "@/lib/api";
import ComicGrid from "@/components/ComicGrid";
import Pagination from "@/components/Pagination";
import { listTypeLabel } from "@/lib/utils";

export const revalidate = 300;

const VALID = new Set(["truyen-moi", "dang-phat-hanh", "hoan-thanh", "sap-ra-mat"]);

export async function generateMetadata({ params }: { params: { type: string } }) {
  return { title: `${listTypeLabel(params.type)} - GuguGaga` };
}

export default async function ListPage({
  params,
  searchParams
}: {
  params: { type: string };
  searchParams: { page?: string };
}) {
  if (!VALID.has(params.type)) notFound();
  const page = Math.max(1, parseInt(searchParams.page ?? "1", 10) || 1);
  const data = await getList(params.type, page);
  const pagination = data.params?.pagination;

  return (
    <div className="mx-auto max-w-screen-2xl px-3 py-6 sm:px-4">
      <h1 className="mb-5 text-2xl font-bold">{listTypeLabel(params.type)}</h1>
      <ComicGrid items={data.items ?? []} cdn={data.APP_DOMAIN_CDN_IMAGE} />
      {pagination && (
        <Pagination
          basePath={`/danh-sach/${params.type}`}
          page={pagination.currentPage || page}
          totalItems={pagination.totalItems}
          perPage={pagination.totalItemsPerPage}
        />
      )}
    </div>
  );
}
