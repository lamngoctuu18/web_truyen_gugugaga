import { notFound } from "next/navigation";
import { getComicDetail } from "@/lib/api";
import Reader from "@/components/Reader";
import { thumbUrl } from "@/lib/utils";

export const revalidate = 120;

export async function generateMetadata({
  params
}: {
  params: { comicSlug: string; chapterSlug: string };
}) {
  return { title: `Đọc truyện ${params.comicSlug} - GuguGaga` };
}

export default async function ReaderPage({
  params
}: {
  params: { comicSlug: string; chapterSlug: string };
}) {
  const data = await getComicDetail(params.comicSlug).catch(() => null);
  if (!data?.item) notFound();
  const c = data.item;
  return (
    <Reader
      comicSlug={c.slug}
      comicName={c.name}
      thumbnail={thumbUrl(c.thumb_url, data.APP_DOMAIN_CDN_IMAGE)}
      chapterSlug={params.chapterSlug}
      servers={c.chapters ?? []}
    />
  );
}
