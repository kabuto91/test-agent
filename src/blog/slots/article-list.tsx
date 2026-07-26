import type { SlotProps } from "./types";
import type { Article } from "@/blog/sources/types";
import { ArticleCardSlot } from "./article-card";

type ArticleListData = {
  articles: Article[];
  total: number;
};

export function ArticleListSlot({ data, skin }: SlotProps<ArticleListData>) {
  const t = skin.tokens;
  const template = skin.layout.home.template;
  const cardVariant = skin.slots["article-card"].variant;

  if (data.articles.length === 0) {
    return (
      <p className="py-16 text-center text-sm" style={{ color: t.colors.base.muted }}>
        暂无文章
      </p>
    );
  }

  if (template === "timeline" || cardVariant === "timeline") {
    return (
      <div className="py-4">
        <div className="relative pl-0">
          {data.articles.map((article) => (
            <ArticleCardSlot key={article.id} data={article} skin={skin} />
          ))}
        </div>
      </div>
    );
  }

  if (template === "masonry") {
    return (
      <div className="columns-1 gap-6 sm:columns-2 lg:columns-3" style={{ gap: t.spacing.gap.md }}>
        {data.articles.map((article) => (
          <div key={article.id} className="mb-6 break-inside-avoid">
            <ArticleCardSlot key={article.id} data={article} skin={skin} />
          </div>
        ))}
      </div>
    );
  }

  if (template === "card-grid" || cardVariant === "featured") {
    const [first, ...rest] = data.articles;
    return (
      <div className="space-y-8">
        {first && (
          <div className="max-w-3xl mx-auto">
            <ArticleCardSlot data={first} skin={skin} />
          </div>
        )}
        <div
          className="grid grid-cols-1 gap-6 md:grid-cols-2"
          style={{ gap: t.spacing.gap.md }}
        >
          {rest.slice(0, 4).map((article) => (
            <ArticleCardSlot key={article.id} data={article} skin={skin} />
          ))}
        </div>
        {rest.length > 4 && (
          <div
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
            style={{ gap: t.spacing.gap.md }}
          >
            {rest.slice(4).map((article) => (
              <ArticleCardSlot key={article.id} data={article} skin={skin} />
            ))}
          </div>
        )}
      </div>
    );
  }

  const columns = skin.layout.home.columns;
  const gridCols: Record<number, string> = {
    1: "grid-cols-1",
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  };

  return (
    <div className={gridCols[columns]} style={{ gap: t.spacing.gap.md }}>
      {data.articles.map((article) => (
        <ArticleCardSlot key={article.id} data={article} skin={skin} />
      ))}
    </div>
  );
}
