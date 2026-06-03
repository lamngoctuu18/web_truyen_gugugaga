"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Heart,
  History,
  Home as HomeIcon,
  ListChecks,
  Menu,
  Search,
  Star,
  Tag,
  X
} from "lucide-react";
import { useState } from "react";
import ThemeToggle from "./ThemeToggle";
import SearchBox from "./SearchBox";

const NAV = [
  { href: "/", label: "Trang chủ", icon: HomeIcon },
  { href: "/danh-sach/truyen-moi", label: "Truyện mới", icon: BookOpen },
  { href: "/danh-sach/dang-phat-hanh", label: "Đang phát hành", icon: ListChecks },
  { href: "/danh-sach/hoan-thanh", label: "Hoàn thành", icon: ListChecks },
  { href: "/the-loai", label: "Thể loại", icon: Tag },
  { href: "/lich-su", label: "Lịch sử", icon: History },
  { href: "/theo-doi", label: "Theo dõi", icon: Star },
  { href: "/yeu-thich", label: "Yêu thích", icon: Heart }
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const router = useRouter();

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-white/80 backdrop-blur dark:border-zinc-800/70 dark:bg-zinc-950/80">
      <div className="mx-auto flex max-w-screen-2xl items-center gap-3 px-3 py-2.5 sm:px-4">
        <Link href="/" className="flex items-center gap-2">
          <img
            src="/gugugagavt.jpg"
            alt="GuguGaga"
            className="h-9 w-9 rounded-full object-cover ring-2 ring-white shadow-sm dark:ring-zinc-800"
          />
          <span className="text-lg font-bold tracking-tight">GuguGaga</span>
        </Link>

        <nav className="ml-4 hidden flex-1 items-center gap-1 xl:flex">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="rounded-md px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden flex-1 max-w-md xl:block">
          <SearchBox />
        </div>

        <div className="ml-auto flex items-center gap-2 xl:ml-2">
          <button
            type="button"
            onClick={() => setMobileSearch((v) => !v)}
            aria-label="Tìm kiếm"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 xl:hidden dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Search className="h-4 w-4" />
          </button>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Mở menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 xl:hidden dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileSearch && (
        <div className="border-t border-zinc-200 bg-white p-3 xl:hidden dark:border-zinc-800 dark:bg-zinc-950">
          <SearchBox onSubmit={() => setMobileSearch(false)} />
        </div>
      )}

      {open && (
        <div className="border-t border-zinc-200 bg-white xl:hidden dark:border-zinc-800 dark:bg-zinc-950">
          <nav className="mx-auto grid max-w-screen-2xl gap-1 p-3">
            {NAV.map((n) => {
              const Icon = n.icon;
              return (
                <button
                  key={n.href}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    router.push(n.href);
                  }}
                  className="flex items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-medium text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <Icon className="h-4 w-4" />
                  {n.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
