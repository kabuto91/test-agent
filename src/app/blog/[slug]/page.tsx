import { notFound } from "next/navigation";
import { getActiveSkin, getSkin } from "@/blog/skin/registry";
import { getArticle, getAllArticles, getCategories, getTags } from "@/blog/sources/combined";
import { ArticleLayout } from "@/blog/layout/article-layout";
import { BlogLayout } from "@/blog/layout/blog-layout";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
};

export default async function BlogArticlePage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { preview } = await searchParams;

  const [article, categories, tags, allArticles] = await Promise.all([
    getArticle(slug),
    getCategories(),
    getTags(),
    getAllArticles(),
  ]);

  if (!article) notFound();

  const skin = preview ? getSkin(preview) : getActiveSkin();
  const resolved = skin ?? getActiveSkin() ?? getSkin("minimal");
  if (!resolved) {
    return <div className="p-8 text-center text-red-500">没有可用的皮肤配置</div>;
  }

  return (
    <BlogLayout previewSkinId={preview}>
      <ArticleLayout
        skin={resolved}
        article={article}
        categories={categories}
        tags={tags}
        recentArticles={allArticles.slice(0, 5)}
      />
    </BlogLayout>
  );
}
