import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const article = await prisma.article.findUnique({ where: { id } });
  if (!article) {
    return NextResponse.json({ error: "文章不存在" }, { status: 404 });
  }
  return NextResponse.json({ data: article });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "文章不存在" }, { status: 404 });
  }

  const body = await request.json();
  const { title, content, excerpt, coverImage, category, tags, juejinId, csdnId, source } = body;

  const article = await prisma.article.update({
    where: { id },
    data: {
      ...(title !== undefined && { title }),
      ...(content !== undefined && { content }),
      ...(excerpt !== undefined && { excerpt }),
      ...(coverImage !== undefined && { coverImage }),
      ...(category !== undefined && { category }),
      ...(tags !== undefined && { tags: JSON.stringify(tags) }),
      ...(juejinId !== undefined && { juejinId }),
      ...(csdnId !== undefined && { csdnId }),
      ...(source !== undefined && { source }),
    },
  });

  return NextResponse.json({ data: article });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "文章不存在" }, { status: 404 });
  }

  await prisma.article.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
