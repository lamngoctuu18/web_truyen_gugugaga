import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-zinc-200 bg-white py-6 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
      <div className="mx-auto flex max-w-screen-2xl flex-col items-center justify-between gap-2 px-4 sm:flex-row">
        <p>&copy; {new Date().getFullYear()} GuguGaga. Dùng cho mục đích cá nhân.</p>
        <p>
          Dữ liệu từ{" "}
          <Link
            className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            href="https://otruyenapi.com"
            target="_blank"
            rel="noreferrer"
          >
            OTruyen API
          </Link>
          .
        </p>
      </div>
    </footer>
  );
}
