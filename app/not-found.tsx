import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-screen-md flex-col items-center px-4 py-20 text-center">
      <h1 className="text-6xl font-extrabold text-indigo-600">404</h1>
      <p className="mt-3 text-lg font-semibold">Không tìm thấy trang</p>
      <p className="mt-1 text-sm text-zinc-500">Trang bạn truy cập không tồn tại hoặc đã bị xóa.</p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        Về trang chủ
      </Link>
    </div>
  );
}
