import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const JUJIN_API_BASE = "https://api.juejin.cn";

function buildHeaders(cookie: string | null) {
  return {
    ...(cookie ? { Cookie: cookie } : {}),
    "Content-Type": "application/json",
    Origin: "https://juejin.cn",
    Referer: "https://juejin.cn/",
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  };
}

export async function POST(request: NextRequest) {
  const { articleId } = await request.json();
  const cookie = request.headers.get("x-juejin-cookie");

  if (!cookie) {
    return NextResponse.json({ error: "请先登录掘金账号" }, { status: 401 });
  }

  const article = await prisma.article.findUnique({
    where: { id: articleId },
  });

  if (!article) {
    return NextResponse.json({ error: "文章不存在" }, { status: 404 });
  }

  if (article.juejinId) {
    const res = await fetch(`${JUJIN_API_BASE}/content_api/v1/article/update?aid=2608`, {
      method: "POST",
      headers: buildHeaders(cookie),
      body: JSON.stringify({
        article_id: article.juejinId,
        title: article.title,
        content: article.content,
        brief_content: article.excerpt || article.content.slice(0, 200).replace(/<[^>]*>/g, ""),
        category_id: "",
        tag_ids: [],
        cover_image: article.coverImage ?? "",
      }),
    });

    const data = await res.json();
    if (data.err_no !== 0) {
      return NextResponse.json({ error: data.err_msg ?? "更新失败" }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      url: `https://juejin.cn/post/${article.juejinId}`,
    });
  }

  const res = await fetch(`${JUJIN_API_BASE}/content_api/v1/article/create?aid=2608`, {
    method: "POST",
    headers: buildHeaders(cookie),
    body: JSON.stringify({
      title: article.title,
      content: article.content,
      brief_content: article.excerpt || article.content.slice(0, 200).replace(/<[^>]*>/g, ""),
      category_id: "",
      tag_ids: [],
      cover_image: article.coverImage ?? "",
    }),
  });

  const data = await res.json();
  if (data.err_no !== 0) {
    return NextResponse.json({ error: data.err_msg ?? "发布失败" }, { status: 400 });
  }

  const juejinId = data.data?.article_id;

  if (juejinId) {
    await prisma.article.update({
      where: { id: article.id },
      data: { juejinId, source: "juejin" },
    });
  }

  return NextResponse.json({
    success: true,
    url: `https://juejin.cn/post/${juejinId}`,
  });
}
