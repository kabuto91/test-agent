import { NextRequest, NextResponse } from "next/server";

const JUJIN_API_BASE = "https://api.juejin.cn";

function getJuejinCookie(request: NextRequest): string | null {
  return request.headers.get("x-juejin-cookie");
}

function buildHeaders(cookie: string | null) {
  return {
    ...(cookie ? { Cookie: cookie } : {}),
    Origin: "https://juejin.cn",
    Referer: "https://juejin.cn/",
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  };
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;
  const pathname = "/" + path.join("/");
  const qs = request.nextUrl.searchParams.toString();
  const url = `${JUJIN_API_BASE}${pathname}${qs ? "?" + qs : ""}`;
  const cookie = getJuejinCookie(request);

  const res = await fetch(url, { headers: buildHeaders(cookie) });

  const data = await res.json();
  return NextResponse.json(data);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;
  const pathname = "/" + path.join("/");
  const url = `${JUJIN_API_BASE}${pathname}`;
  const cookie = getJuejinCookie(request);
  const body = await request.json();

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...buildHeaders(cookie),
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  return NextResponse.json(data);
}
