export type Article = {
  id: string;
  title: string;
  excerpt: string;
  content?: string;
  coverImage?: string;
  date: string;
  category: string;
  tags: string[];
  url: string;
  source: "juejin" | "markdown" | "local";
  viewCount?: number;
  diggCount?: number;
  commentCount?: number;
};

export type Category = {
  name: string;
  count: number;
};

export type Tag = {
  name: string;
  count: number;
};

export type ArticleListParams = {
  cursor?: number;
  limit?: number;
  category?: string;
  tag?: string;
};

export interface ArticleSource {
  name: string;
  getArticles(params?: ArticleListParams): Promise<Article[]>;
  getArticle(id: string): Promise<Article | null>;
  getCategories(): Promise<Category[]>;
  getTags(): Promise<Tag[]>;
}
