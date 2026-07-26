import { prismaSource } from "./prisma-adapter";
import { juejinSource } from "./juejin-adapter";
import type { Article, Category, Tag } from "./types";

export async function getAllArticles(): Promise<Article[]> {
  const [local, jj] = await Promise.all([
    prismaSource.getArticles(),
    juejinSource.getArticles().catch(() => [] as Article[]),
  ]);
  const merged = [...local, ...jj];
  merged.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  return merged;
}

export async function getArticle(id: string): Promise<Article | null> {
  const local = await prismaSource.getArticle(id).catch(() => null);
  if (local) return local;
  const jj = await juejinSource.getArticle(id).catch(() => null);
  return jj;
}

export async function getCategories(): Promise<Category[]> {
  const [local, jj] = await Promise.all([
    prismaSource.getCategories(),
    juejinSource.getCategories().catch(() => [] as Category[]),
  ]);
  const map = new Map<string, number>();
  for (const c of [...local, ...jj]) {
    map.set(c.name, (map.get(c.name) ?? 0) + c.count);
  }
  return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
}

export async function getTags(): Promise<Tag[]> {
  const [local, jj] = await Promise.all([
    prismaSource.getTags(),
    juejinSource.getTags().catch(() => [] as Tag[]),
  ]);
  const map = new Map<string, number>();
  for (const t of [...local, ...jj]) {
    map.set(t.name, (map.get(t.name) ?? 0) + t.count);
  }
  return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
}
