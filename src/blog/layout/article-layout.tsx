import type { Article, Category, Tag } from "@/blog/sources/types";
import type { SkinConfig } from "@/blog/skin/types";
import { ArticleDetailSlot } from "@/blog/slots/article-detail";
import { SidebarSlot } from "@/blog/slots/sidebar";
import { getLayoutClass } from "@/blog/skin/compiler";

type Props = {
  skin: SkinConfig;
  article: Article;
  categories: Category[];
  tags: Tag[];
  recentArticles: Article[];
};

export function ArticleLayout({
  skin,
  article,
  categories,
  tags,
  recentArticles,
}: Props) {
  const t = skin.tokens;
  const template = skin.layout.article.template;
  const sidebarPos = skin.slots.sidebar.position;
  const hasSidebar = sidebarPos !== "none";

  const maxWidths: Record<string, string> = {
    standard: "72rem",
    wide: "80rem",
    minimal: "48rem",
    "full-screen": "100%",
  };

  if (template === "full-screen") {
    return (
      <div>
        <div
          className="relative flex items-center justify-center overflow-hidden"
          style={{
            minHeight: "70vh",
            background: `linear-gradient(135deg, ${t.colors.primary.DEFAULT}, ${t.colors.accent.DEFAULT})`,
            padding: `6rem ${t.spacing.container.padding}`,
          }}
        >
          <div className="relative z-10 max-w-3xl text-center text-white">
            <div className="mb-4 flex items-center justify-center gap-3 text-sm opacity-80">
              <span>{new Date(article.date).toLocaleDateString("zh-CN")}</span>
              <span>{article.category}</span>
            </div>
            <h1
              style={{
                fontFamily: t.typography.heading.family,
                fontWeight: t.typography.heading.weight,
                fontSize: `clamp(2rem, 5vw, ${t.typography.heading.scale[0]}rem)`,
                lineHeight: 1.15,
              }}
            >
              {article.title}
            </h1>
          </div>
        </div>
        <div
          className="mx-auto py-12"
          style={{
            maxWidth: "42rem",
            padding: `4rem ${t.spacing.container.padding}`,
          }}
        >
          <ArticleDetailSlot data={article} skin={skin} />
        </div>
      </div>
    );
  }

  if (template === "minimal") {
    return (
      <div
        className="mx-auto"
        style={{
          maxWidth: maxWidths.minimal,
          padding: `0 ${t.spacing.container.padding}`,
        }}
      >
        <div style={{ paddingBottom: t.spacing.section.bottom }}>
          <ArticleDetailSlot data={article} skin={skin} />
        </div>
      </div>
    );
  }

  return (
    <div
      className="mx-auto"
      style={{
        maxWidth: maxWidths[template] ?? t.spacing.container.maxWidth,
        padding: `0 ${t.spacing.container.padding}`,
      }}
    >
      <div
        className={hasSidebar ? getLayoutClass("sidebar-right") : ""}
        style={{
          gap: t.spacing.gap.lg,
          paddingBottom: t.spacing.section.bottom,
          "--blog-sidebar-width": skin.layout.article.sidebarWidth ?? "18rem",
        } as React.CSSProperties}
      >
        <div className="min-w-0">
          <ArticleDetailSlot data={article} skin={skin} />
        </div>

        {hasSidebar && (
          <aside>
            <SidebarSlot
              data={{ categories, tags, recentArticles }}
              skin={skin}
            />
          </aside>
        )}
      </div>
    </div>
  );
}
