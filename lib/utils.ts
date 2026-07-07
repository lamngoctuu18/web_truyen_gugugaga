import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const IMG_CDN = "https://img.otruyenapi.com";
export const API_BASE = "https://otruyenapi.com/v1/api";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function thumbUrl(thumb: string, base?: string): string {
  if (!thumb) return "";
  if (thumb.startsWith("http")) return thumb;
  const cdn = base || IMG_CDN;
  return `${cdn}/uploads/comics/${thumb}`;
}

export function formatDate(input: string | number | Date): string {
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function statusLabel(status?: string): string {
  switch (status) {
    case "ongoing":
      return "Đang phát hành";
    case "completed":
      return "Hoàn thành";
    case "coming_soon":
      return "Sắp ra mắt";
    default:
      return status || "";
  }
}

export function listTypeLabel(t: string): string {
  switch (t) {
    case "truyen-moi":
      return "Truyện mới cập nhật";
    case "dang-phat-hanh":
      return "Đang phát hành";
    case "hoan-thanh":
      return "Hoàn thành";
    case "sap-ra-mat":
      return "Sắp ra mắt";
    default:
      return t;
  }
}

export function chapterSlugFromApi(url: string): string {
  const parts = url.split("/").filter(Boolean);
  return parts[parts.length - 1] || "";
}

export function getChapterCount(chaptersLatest?: { chapter_name: string }[] | null): number {
  if (!chaptersLatest || chaptersLatest.length === 0) return 0;
  const counts = chaptersLatest
    .map((c) => parseFloat(c.chapter_name))
    .filter((n) => !isNaN(n));
  return counts.length > 0 ? Math.max(...counts) : 0;
}

