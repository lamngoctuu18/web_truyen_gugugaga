export interface SeoOnPage {
  titleHead?: string;
  descriptionHead?: string;
  og_type?: string;
  og_image?: string[];
}

export interface Category {
  id?: string;
  name: string;
  slug: string;
}

export interface ChapterItem {
  filename?: string;
  chapter_name: string;
  chapter_title?: string;
  chapter_api_data: string;
  chapter_time?: string;
}

export interface ChapterServer {
  server_name: string;
  server_data: ChapterItem[];
}

export interface ComicItem {
  _id?: string;
  name: string;
  slug: string;
  origin_name?: string[];
  status?: string;
  thumb_url: string;
  sub_docquyen?: boolean;
  category?: Category[];
  updatedAt?: string;
  chaptersLatest?: { chapter_name: string; chapter_title?: string; chapter_api_data?: string; filename?: string }[];
}

export interface ComicDetail extends ComicItem {
  content?: string;
  author?: string[];
  chapters?: ChapterServer[];
}

export interface PaginationInfo {
  totalItems: number;
  totalItemsPerPage: number;
  currentPage: number;
  pageRanges?: number;
}

export interface ApiResponse<T> {
  status: string;
  message: string;
  data: T;
}

export interface HomeData {
  seoOnPage?: SeoOnPage;
  titlePage?: string;
  items: ComicItem[];
  APP_DOMAIN_FRONTEND?: string;
  APP_DOMAIN_CDN_IMAGE?: string;
  params?: { pagination?: PaginationInfo };
}

export interface ListData {
  seoOnPage?: SeoOnPage;
  titlePage?: string;
  items: ComicItem[];
  APP_DOMAIN_CDN_IMAGE?: string;
  params?: {
    type_slug?: string;
    keyword?: string;
    filterCategory?: string[];
    pagination?: PaginationInfo;
  };
}

export interface CategoriesData {
  seoOnPage?: SeoOnPage;
  titlePage?: string;
  items: Category[];
}

export interface DetailData {
  seoOnPage?: SeoOnPage;
  item: ComicDetail;
  APP_DOMAIN_CDN_IMAGE?: string;
}

export interface ChapterImage {
  image_page: number;
  image_file: string;
}

export interface ChapterApiData {
  domain_cdn: string;
  item: {
    _id?: string;
    comic_name: string;
    chapter_name: string;
    chapter_title?: string;
    chapter_path: string;
    chapter_image: ChapterImage[];
  };
}

export type ListType = "truyen-moi" | "dang-phat-hanh" | "hoan-thanh" | "sap-ra-mat";

export type ReaderTheme = "light" | "dark" | "system";
export type ReaderMode = "vertical" | "single";

export interface ReaderSettings {
  theme: ReaderTheme;
  readerMode: ReaderMode;
  imageWidth: number;
  background: "white" | "black" | "sepia";
  autoScroll: boolean;
  hideHeaderWhenReading: boolean;
}

export interface HistoryEntry {
  comicSlug: string;
  comicName: string;
  thumbnail: string;
  chapterName: string;
  chapterSlug: string;
  chapterApiUrl: string;
  progress: number;
  lastReadAt: number;
}

export interface FollowEntry {
  comicSlug: string;
  comicName: string;
  thumbnail: string;
  latestChapter: string;
  lastReadChapter: string;
  followedAt: number;
}

export interface FavoriteEntry {
  comicSlug: string;
  comicName: string;
  thumbnail: string;
  favoritedAt: number;
}
