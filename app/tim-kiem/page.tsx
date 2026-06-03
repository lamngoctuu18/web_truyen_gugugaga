import { searchComics } from "@/lib/api";
import ComicGrid from "@/components/ComicGrid";
import RecentSearches from "@/components/RecentSearches";
import SearchBox from "@/components/SearchBox";

export const dynamic = "force-dynamic";

export const metadata = { title: "Tìm kiếm - GuguGaga" };

export default async function SearchPage({
  searchParams
}: {
  searchParams: { keyword?: string };
}) {
  const keyword = (searchParams.keyword ?? "").trim();
  const data = keyword ? await searchComics(keyword).catch(() => null) : null;

  return (
    <div className="mx-auto max-w-screen-2xl px-3 py-6 sm:px-4">
      <h1 className="mb-4 text-2xl font-bold">Tìm kiếm</h1>
      <div className="mb-6 max-w-xl">
        <SearchBox defaultValue={keyword} />
      </div>
      <div className="mb-6">
        <RecentSearches />
      </div>
      {keyword && (
        <>
          <p className="mb-3 text-sm text-zinc-500">
            Kết quả cho <span className="font-semibold text-zinc-800 dark:text-zinc-200">{keyword}</span>
            {data?.items && ` (${data.items.length})`}
          </p>
          <ComicGrid items={data?.items ?? []} cdn={data?.APP_DOMAIN_CDN_IMAGE} />
        </>
      )}
    </div>
  );
}
