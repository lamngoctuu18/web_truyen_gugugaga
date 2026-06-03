import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, User } from "lucide-react";
import { getComicDetail } from "@/lib/api";
import ChapterList from "@/components/ChapterList";
import FavoriteButton from "@/components/FavoriteButton";
import FollowButton from "@/components/FollowButton";
import { chapterSlugFromApi, statusLabel, thumbUrl } from "@/lib/utils";

export const revalidate = 120;

export async function generateMetadata({ params }: { params: { slug: string } }) {
  try {
    const data = await getComicDetail(params.slug);
    return {
      title: `${data.item.name} - GuguGaga`,
      description: data.seoOnPage?.descriptionHead
    };
  } catch {
    return { title: "Chi tiết truyện - GuguGaga" };
  }
}

export default async function ComicDetailPage({ params }: { params: { slug: string } }) {
  const data = await getComicDetail(params.slug).catch(() => null);
  if (!data?.item) notFound();
  const c = data.item;
  const cdn = data.APP_DOMAIN_CDN_IMAGE;
  const chapters = c.chapters?.[0]?.server_data ?? [];
  const firstChapter = chapters[0];
  const latestChapter = chapters[chapters.length - 1];

  return (
    <div className="mx-auto max-w-screen-2xl px-3 py-6 sm:px-4">
      <div className="grid gap-6 md:grid-cols-[260px_1fr]">
        <div className="mx-auto w-full max-w-xs md:mx-0">
          <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 shadow dark:border-zinc-800 dark:bg-zinc-800">
            {c.thumb_url && (
              <Image
                src={thumbUrl(c.thumb_url, cdn)}
                alt={c.name}
                fill
                sizes="260px"
                className="object-cover"
                priority
              />
            )}
          </div>
        </div>

        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">{c.name}</h1>
          {c.origin_name && c.origin_name.length > 0 && (
            <p className="mt-1 text-sm text-zinc-500">Tên khác: {c.origin_name.join(", ")}</p>
          )}

          <dl className="mt-4 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-zinc-400" />
              <dt className="text-zinc-500">Tác giả:</dt>
              <dd className="font-medium">{c.author?.length ? c.author.join(", ") : "Đang cập nhật"}</dd>
            </div>
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-zinc-400" />
              <dt className="text-zinc-500">Trạng thái:</dt>
              <dd className="font-medium">{statusLabel(c.status) || "—"}</dd>
            </div>
          </dl>

          {c.category && c.category.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {c.category.map((g) => (
                <Link
                  key={g.slug}
                  href={`/the-loai/${g.slug}`}
                  className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 hover:border-indigo-500 hover:text-indigo-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  {g.name}
                </Link>
              ))}
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-2">
            {firstChapter && (
              <Link
                href={`/doc-truyen/${c.slug}/${chapterSlugFromApi(firstChapter.chapter_api_data)}`}
                className="inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Đọc từ đầu
              </Link>
            )}
            {latestChapter && (
              <Link
                href={`/doc-truyen/${c.slug}/${chapterSlugFromApi(latestChapter.chapter_api_data)}`}
                className="inline-flex items-center rounded-lg border border-indigo-500 px-4 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30"
              >
                Đọc chương mới nhất
              </Link>
            )}
            <FollowButton
              entry={{
                comicSlug: c.slug,
                comicName: c.name,
                thumbnail: thumbUrl(c.thumb_url, cdn),
                latestChapter: latestChapter?.chapter_name ?? "",
                lastReadChapter: "",
                followedAt: Date.now()
              }}
            />
            <FavoriteButton
              entry={{
                comicSlug: c.slug,
                comicName: c.name,
                thumbnail: thumbUrl(c.thumb_url, cdn),
                favoritedAt: Date.now()
              }}
            />
          </div>

          {c.content && (
            <div className="mt-6">
              <h2 className="mb-2 text-lg font-bold">Nội dung</h2>
              <div
                className="prose prose-sm max-w-none text-zinc-700 dark:prose-invert dark:text-zinc-300"
                dangerouslySetInnerHTML={{ __html: c.content }}
              />
            </div>
          )}
        </div>
      </div>

      <div className="mt-8">
        <ChapterList comicSlug={c.slug} servers={c.chapters ?? []} />
      </div>
    </div>
  );
}
