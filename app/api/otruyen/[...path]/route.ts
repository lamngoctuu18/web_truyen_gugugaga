import { NextRequest, NextResponse } from "next/server";
import { API_BASE } from "@/lib/utils";

export const revalidate = 300;

export async function GET(
  req: NextRequest,
  { params }: { params: { path: string[] } }
) {
  const segments = params.path ?? [];
  const url = new URL(req.url);

  let target: string;
  if (segments[0] === "_raw") {
    const raw = url.searchParams.get("url");
    if (!raw) return NextResponse.json({ error: "missing url" }, { status: 400 });
    try {
      const u = new URL(raw);
      if (!u.hostname.endsWith("otruyencdn.com") && !u.hostname.endsWith("otruyenapi.com")) {
        return NextResponse.json({ error: "host not allowed" }, { status: 400 });
      }
      target = raw;
    } catch {
      return NextResponse.json({ error: "invalid url" }, { status: 400 });
    }
  } else {
    const query = url.search;
    target = `${API_BASE}/${segments.join("/")}${query}`;
  }

  try {
    const res = await fetch(target, {
      next: { revalidate: 300 },
      headers: { Accept: "application/json" }
    });
    const text = await res.text();
    return new NextResponse(text, {
      status: res.status,
      headers: {
        "Content-Type": res.headers.get("content-type") ?? "application/json",
        "Cache-Control": "public, max-age=60, s-maxage=300"
      }
    });
  } catch (e) {
    return NextResponse.json(
      { error: "upstream fetch failed", message: (e as Error).message },
      { status: 502 }
    );
  }
}
