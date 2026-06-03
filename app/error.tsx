"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-screen-md flex-col items-center px-4 py-20 text-center">
      <h1 className="text-3xl font-bold">Đã xảy ra lỗi</h1>
      <p className="mt-2 text-sm text-zinc-500">{error.message || "Vui lòng thử lại sau."}</p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        Thử lại
      </button>
    </div>
  );
}
