import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const articles = await prisma.article.findMany({
    select: {
      id: true,
      title: true,
      excerpt: true,
      coverImage: true,
      category: true,
      tags: true,
      createdAt: true,
      juejinId: true,
      juejinViewCount: true,
      juejinDiggCount: true,
      juejinCommentCount: true,
      source: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ data: articles });
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const {
    title,
    content,
    excerpt,
    coverImage,
    category,
    tags,
    juejinId,
    csdnId,
    source,
  } = body;

  if (!title || !content) {
    return NextResponse.json(
      { error: "标题和内容不能为空" },
      { status: 400 },
    );
  }

  const tagsStr = JSON.stringify(tags ?? []);

  const article = await prisma.article.create({
    data: {
      title,
      content,
      excerpt: excerpt ?? null,
      coverImage: coverImage ?? null,
      category: category ?? "未分类",
      tags: tagsStr,
      juejinId: juejinId ?? null,
      csdnId: csdnId ?? null,
      source: source ?? "local",
    },
  });

  return NextResponse.json({ data: article }, { status: 201 });
}
