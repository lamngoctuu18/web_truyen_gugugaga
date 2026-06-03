import {
  ApiResponse,
  CategoriesData,
  ChapterApiData,
  DetailData,
  HomeData,
  ListData
} from "./types";
import { API_BASE } from "./utils";

const REVALIDATE = 300;

async function get<T>(path: string, opts: { revalidate?: number } = {}): Promise<T> {
  const url = path.startsWith("http") ? path : `${API_BASE}${path}`;
  const res = await fetch(url, {
    next: { revalidate: opts.revalidate ?? REVALIDATE },
    headers: { Accept: "application/json" }
  });
  if (!res.ok) throw new Error(`API error ${res.status} for ${url}`);
  const json = (await res.json()) as ApiResponse<T>;
  return json.data;
}

export async function getHome(): Promise<HomeData> {
  return get<HomeData>("/home");
}

export async function getCategories(): Promise<CategoriesData> {
  return get<CategoriesData>("/the-loai");
}

export async function getByCategory(slug: string, page = 1): Promise<ListData> {
  return get<ListData>(`/the-loai/${slug}?page=${page}`);
}

export async function getList(type: string, page = 1): Promise<ListData> {
  return get<ListData>(`/danh-sach/${type}?page=${page}`);
}

export async function searchComics(keyword: string): Promise<ListData> {
  return get<ListData>(`/tim-kiem?keyword=${encodeURIComponent(keyword)}`, { revalidate: 60 });
}

export async function getComicDetail(slug: string): Promise<DetailData> {
  return get<DetailData>(`/truyen-tranh/${slug}`, { revalidate: 120 });
}

export async function getChapterByUrl(apiUrl: string): Promise<ChapterApiData> {
  return get<ChapterApiData>(apiUrl, { revalidate: 3600 });
}
