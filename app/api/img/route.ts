import { NextRequest } from "next/server";

const ALLOWED_HOSTS = ["otruyenapi.com", "otruyencdn.com"];

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url");
  if (!url) return new Response("missing url", { status: 400 });

  let target: URL;
  try {
    target = new URL(url);
  } catch {
    return new Response("invalid url", { status: 400 });
  }

  const host = target.hostname;
  const ok = ALLOWED_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
  if (!ok) return new Response("forbidden host", { status: 403 });

  const res = await fetch(target.toString(), {
    headers: { "user-agent": "Mozilla/5.0", referer: "https://otruyenapi.com/" },
    next: { revalidate: 86400 },
  });

  if (!res.ok) return new Response("upstream error", { status: res.status });

  return new Response(res.body, {
    headers: {
      "content-type": res.headers.get("content-type") ?? "image/jpeg",
      "cache-control": "public, max-age=86400, immutable",
      "access-control-allow-origin": "*",
    },
  });
}
