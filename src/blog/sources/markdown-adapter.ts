import fs from "fs";
import path from "path";
import type { Article, ArticleSource } from "./types";

const CONTENT_DIR = path.join(process.cwd(), "content/articles");

type Frontmatter = {
  title: string;
  date: string;
  category?: string;
  tags?: string[];
  coverImage?: string;
  excerpt?: string;
};

function parseFrontmatter(raw: string): { frontmatter: Frontmatter; content: string } {
  const frontmatter: Frontmatter = { title: "", date: "" };
  let content = raw;

  if (raw.startsWith("---")) {
    const end = raw.indexOf("---", 3);
    if (end !== -1) {
      const fmRaw = raw.slice(3, end).trim();
      content = raw.slice(end + 3).trim();
      for (const line of fmRaw.split("\n")) {
        const colonIdx = line.indexOf(":");
        if (colonIdx === -1) continue;
        const key = line.slice(0, colonIdx).trim();
        let value: unknown = line.slice(colonIdx + 1).trim();
        if (key === "tags") {
          const str = String(value);
          try {
            value = JSON.parse(str.replace(/'/g, '"'));
          } catch {
            value = str.split(",").map((s: string) => s.trim());
          }
        }
        (frontmatter as Record<string, unknown>)[key] = value;
      }
    }
  }

  return { frontmatter, content };
}

export const markdownSource: ArticleSource = {
  name: "本地文章",

  async getArticles() {
    if (!fs.existsSync(CONTENT_DIR)) return [];

    const files = fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".md"));
    const articles: Article[] = [];

    for (const file of files) {
      const raw = fs.readFileSync(path.join(CONTENT_DIR, file), "utf-8");
      const { frontmatter, content } = parseFrontmatter(raw);
      articles.push({
        id: file.replace(/\.md$/, ""),
        title: frontmatter.title || file,
        excerpt: frontmatter.excerpt || content.slice(0, 200).replace(/[#*`]/g, ""),
        content,
        coverImage: frontmatter.coverImage,
        date: frontmatter.date || new Date().toISOString(),
        category: frontmatter.category || "未分类",
        tags: frontmatter.tags ?? [],
        url: `/blog/${file.replace(/\.md$/, "")}`,
        source: "markdown",
      });
    }

    articles.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return articles;
  },

  async getArticle(id) {
    const filePath = path.join(CONTENT_DIR, `${id}.md`);
    if (!fs.existsSync(filePath)) return null;

    const raw = fs.readFileSync(filePath, "utf-8");
    const { frontmatter, content } = parseFrontmatter(raw);
    return {
      id,
      title: frontmatter.title || id,
      excerpt: frontmatter.excerpt || content.slice(0, 200).replace(/[#*`]/g, ""),
      content,
      coverImage: frontmatter.coverImage,
      date: frontmatter.date || new Date().toISOString(),
      category: frontmatter.category || "未分类",
      tags: frontmatter.tags ?? [],
      url: `/blog/${id}`,
      source: "markdown",
    };
  },

  async getCategories() {
    const articles = await this.getArticles();
    const map = new Map<string, number>();
    for (const a of articles) {
      map.set(a.category, (map.get(a.category) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  },

  async getTags() {
    const articles = await this.getArticles();
    const map = new Map<string, number>();
    for (const a of articles) {
      for (const tag of a.tags) {
        map.set(tag, (map.get(tag) ?? 0) + 1);
      }
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  },
};
