import Link from "next/link";
import { getHome } from "@/lib/api";
import ComicGrid from "@/components/ComicGrid";
import ContinueReading from "@/components/ContinueReading";
import HeroCarousel from "@/components/HeroCarousel";

export const revalidate = 300;

export default async function HomePage() {
  const data = await getHome();
  const cdn = data.APP_DOMAIN_CDN_IMAGE ?? "https://img.otruyenapi.com";
  const items = data.items ?? [];
  const featured = items.slice(0, 12);

  return (
    <>
      <HeroCarousel comics={featured} cdn={cdn} />

      <div className="mx-auto max-w-screen-2xl px-3 py-6 sm:px-4">
        <ContinueReading />

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold">Truyện mới cập nhật</h2>
            <Link
              href="/danh-sach/truyen-moi"
              className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Xem tất cả
            </Link>
          </div>
          <ComicGrid items={items} cdn={cdn} />
        </section>
      </div>
    </>
  );
}
