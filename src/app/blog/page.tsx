import { getActiveSkin, getSkin } from "@/blog/skin/registry";
import { getAllArticles, getCategories, getTags } from "@/blog/sources/combined";
import { HomeLayout } from "@/blog/layout/home-layout";
import { BlogLayout } from "@/blog/layout/blog-layout";

const PAGE_SIZE = 10;

type Props = {
  searchParams: Promise<{ page?: string; preview?: string }>;
};

export default async function BlogHomePage({ searchParams }: Props) {
  const { page: pageStr, preview } = await searchParams;
  const page = Number(pageStr) || 0;

  const skin = preview ? getSkin(preview) : getActiveSkin();
  const resolved = skin ?? getActiveSkin() ?? getSkin("minimal");

  const [allArticles, categories, tags] = await Promise.all([
    getAllArticles(),
    getCategories(),
    getTags(),
  ]);

  const start = page * PAGE_SIZE;
  const articles = allArticles.slice(start, start + PAGE_SIZE);
  const hasMore = start + PAGE_SIZE < allArticles.length;

  if (!resolved) {
    return <div className="p-8 text-center text-red-500">没有可用的皮肤配置</div>;
  }

  return (
    <BlogLayout previewSkinId={preview}>
      <HomeLayout
        skin={resolved}
        articles={articles}
        total={allArticles.length}
        page={page}
        hasMore={hasMore}
        categories={categories}
        tags={tags}
      />
    </BlogLayout>
  );
}
