import { prisma } from "@/lib/prisma";
import type { Article, ArticleSource } from "./types";

function toArticle(record: {
  id: string;
  title: string;
  content: string;
  excerpt: string | null;
  coverImage: string | null;
  category: string;
  tags: string;
  createdAt: Date;
  juejinId: string | null;
  juejinViewCount: number | null;
  juejinDiggCount: number | null;
  juejinCommentCount: number | null;
  source: string;
}): Article {
  const tags: string[] = JSON.parse(record.tags);
  const baseUrl = record.juejinId
    ? `https://juejin.cn/post/${record.juejinId}`
    : `/blog/${record.id}`;

  return {
    id: record.id,
    title: record.title,
    excerpt: record.excerpt ?? record.content.slice(0, 200).replace(/<[^>]*>/g, "").replace(/[#*`]/g, ""),
    content: record.content,
    coverImage: record.coverImage ?? undefined,
    date: record.createdAt.toISOString(),
    category: record.category,
    tags,
    url: baseUrl,
    source: (record.source === "juejin" || record.source === "markdown" || record.source === "local" ? record.source : "local") as "juejin" | "markdown" | "local",
    viewCount: record.juejinViewCount ?? undefined,
    diggCount: record.juejinDiggCount ?? undefined,
    commentCount: record.juejinCommentCount ?? undefined,
  };
}

export const prismaSource: ArticleSource = {
  name: "本地文章",

  async getArticles() {
    const rows = await prisma.article.findMany({ orderBy: { createdAt: "desc" } });
    return rows.map(toArticle);
  },

  async getArticle(id: string) {
    const row = await prisma.article.findUnique({ where: { id } });
    return row ? toArticle(row) : null;
  },

  async getCategories() {
    const rows = await prisma.article.findMany({ select: { category: true } });
    const map = new Map<string, number>();
    for (const { category } of rows) {
      map.set(category, (map.get(category) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  },

  async getTags() {
    const rows = await prisma.article.findMany({ select: { tags: true } });
    const map = new Map<string, number>();
    for (const { tags } of rows) {
      const parsed: string[] = JSON.parse(tags);
      for (const tag of parsed) {
        map.set(tag, (map.get(tag) ?? 0) + 1);
      }
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  },
};
