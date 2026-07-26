import { juejinApi } from "@/lib/juejin-api";
import { useJuejinStore } from "@/stores/juejin-store";
import type { Article, ArticleSource } from "./types";

type JuejinArticle = {
  article_id: string;
  title: string;
  brief_content: string;
  status: number;
  ctime: string;
  view_count: number;
  digg_count: number;
  comment_count: number;
  category_name: string;
  tags: { tag_name: string }[];
};

type ArticleListResp = {
  data: JuejinArticle[];
};

function mapArticle(a: JuejinArticle): Article {
  return {
    id: a.article_id,
    title: a.title || "无标题",
    excerpt: a.brief_content || "",
    date: new Date(Number(a.ctime) * 1000).toISOString(),
    category: a.category_name || "未分类",
    tags: a.tags?.map((t) => t.tag_name) ?? [],
    url: `https://juejin.cn/post/${a.article_id}`,
    source: "juejin",
    viewCount: a.view_count,
    diggCount: a.digg_count,
    commentCount: a.comment_count,
  };
}

function getActiveUserId(): string | null {
  if (typeof window === "undefined") return null;
  return useJuejinStore.getState().activeUserId;
}

export const juejinSource: ArticleSource = {
  name: "掘金",

  async getArticles(params) {
    const userId = getActiveUserId();
    if (!userId) return [];

    const cursor = params?.cursor ?? 0;
    const data = await juejinApi<ArticleListResp>(
      "content_api/v1/article/query_list",
      {
        method: "POST",
        body: {
          user_id: userId,
          cursor: cursor.toString(),
          sort_type: 2,
        },
      },
    );
    return (data.data ?? []).map(mapArticle);
  },

  async getArticle(id) {
    const userId = getActiveUserId();
    if (!userId) return null;

    try {
      const data = await juejinApi<{ data: JuejinArticle }>(
        "content_api/v1/article/detail",
        {
          method: "POST",
          body: { article_id: id, user_id: userId },
        },
      );
      return data.data ? mapArticle(data.data) : null;
    } catch {
      const articles = await this.getArticles({ limit: 100 });
      return articles.find((a) => a.id === id) ?? null;
    }
  },

  async getCategories() {
    const userId = getActiveUserId();
    if (!userId) return [];

    const data = await juejinApi<{ data: { category_name: string }[] }>(
      "content_api/v1/article/query_list",
      {
        method: "POST",
        body: { user_id: userId, cursor: "0", sort_type: 2 },
      },
    );
    const map = new Map<string, number>();
    for (const item of data.data ?? []) {
      const c = item.category_name || "未分类";
      map.set(c, (map.get(c) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  },

  async getTags() {
    const userId = getActiveUserId();
    if (!userId) return [];

    const data = await juejinApi<ArticleListResp>(
      "content_api/v1/article/query_list",
      {
        method: "POST",
        body: { user_id: userId, cursor: "0", sort_type: 2 },
      },
    );
    const map = new Map<string, number>();
    for (const item of data.data ?? []) {
      for (const tag of item.tags ?? []) {
        map.set(tag.tag_name, (map.get(tag.tag_name) ?? 0) + 1);
      }
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  },
};
