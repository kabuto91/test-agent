import type { Article, Category, Tag } from "@/blog/sources/types";
import type { SkinConfig } from "@/blog/skin/types";
import { HeroSlot } from "@/blog/slots/hero";
import { ArticleListSlot } from "@/blog/slots/article-list";
import { SidebarSlot } from "@/blog/slots/sidebar";
import { PaginationSlot } from "@/blog/slots/pagination";
import { getLayoutClass } from "@/blog/skin/compiler";

type Props = {
  skin: SkinConfig;
  articles: Article[];
  total: number;
  page: number;
  hasMore: boolean;
  categories: Category[];
  tags: Tag[];
};

export function HomeLayout({
  skin,
  articles,
  total,
  page,
  hasMore,
  categories,
  tags,
}: Props) {
  const t = skin.tokens;
  const template = skin.layout.home.template;
  const sidebarPos = skin.slots.sidebar.position;
  const hasSidebar = sidebarPos !== "none";

  if (template === "landing") {
    return (
      <div>
        {skin.layout.home.hero && (
          <HeroSlot
            data={{ title: "My Blog", description: "分享技术与思考" }}
            skin={skin}
          />
        )}
        <div
          className="mx-auto"
          style={{
            maxWidth: t.spacing.container.maxWidth,
            padding: `0 ${t.spacing.container.padding}`,
          }}
        >
          <div className="py-16 text-center">
            <h2
              style={{
                fontFamily: t.typography.heading.family,
                fontSize: "1.75rem",
                fontWeight: t.typography.heading.weight,
                color: t.colors.base.text,
              }}
              className="mb-2"
            >
              最新文章
            </h2>
            <div
              className="mx-auto mb-8 h-1 w-12 rounded-full"
              style={{ background: t.colors.primary.DEFAULT }}
            />
          </div>
          <ArticleListSlot data={{ articles, total }} skin={skin} />
          <PaginationSlot
            data={{ current: page, total, hasMore }}
            skin={skin}
          />
        </div>
      </div>
    );
  }

  if (template === "timeline") {
    return (
      <div
        className="mx-auto"
        style={{
          maxWidth: t.spacing.container.maxWidth,
          padding: `0 ${t.spacing.container.padding}`,
        }}
      >
        {skin.layout.home.hero && (
          <HeroSlot
            data={{ title: "My Blog", description: "分享技术与思考" }}
            skin={skin}
          />
        )}
        <div className="mx-auto max-w-3xl" style={{ paddingBottom: t.spacing.section.bottom }}>
          <ArticleListSlot data={{ articles, total }} skin={skin} />
          <PaginationSlot
            data={{ current: page, total, hasMore }}
            skin={skin}
          />
        </div>
      </div>
    );
  }

  if (template === "centered") {
    return (
      <div
        className="mx-auto max-w-2xl"
        style={{ padding: `0 ${t.spacing.container.padding}` }}
      >
        {skin.layout.home.hero && (
          <HeroSlot
            data={{ title: "My Blog", description: "分享技术与思考" }}
            skin={skin}
          />
        )}
        <div style={{ paddingBottom: t.spacing.section.bottom }}>
          <ArticleListSlot data={{ articles, total }} skin={skin} />
          <PaginationSlot
            data={{ current: page, total, hasMore }}
            skin={skin}
          />
        </div>
      </div>
    );
  }

  if (template === "split-hero") {
    return (
      <div>
        <HeroSlot
          data={{ title: "My Blog", description: "分享技术与思考" }}
          skin={skin}
        />
        <div
          className="mx-auto"
          style={{
            maxWidth: t.spacing.container.maxWidth,
            padding: `0 ${t.spacing.container.padding}`,
          }}
        >
          <div className="py-12" style={{ paddingBottom: t.spacing.section.bottom }}>
            <ArticleListSlot data={{ articles, total }} skin={skin} />
            <PaginationSlot
              data={{ current: page, total, hasMore }}
              skin={skin}
            />
          </div>
        </div>
      </div>
    );
  }

  if (template === "card-grid" || template === "masonry") {
    return (
      <div
        className="mx-auto"
        style={{
          maxWidth: t.spacing.container.maxWidth,
          padding: `0 ${t.spacing.container.padding}`,
        }}
      >
        {skin.layout.home.hero && (
          <HeroSlot
            data={{ title: "My Blog", description: "分享技术与思考" }}
            skin={skin}
          />
        )}
        <div style={{ paddingBottom: t.spacing.section.bottom }}>
          <ArticleListSlot data={{ articles, total }} skin={skin} />
          <PaginationSlot
            data={{ current: page, total, hasMore }}
            skin={skin}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className="mx-auto"
      style={{
        maxWidth: t.spacing.container.maxWidth,
        padding: `0 ${t.spacing.container.padding}`,
      }}
    >
      {skin.layout.home.hero && (
        <HeroSlot
          data={{ title: "My Blog", description: "分享技术与思考" }}
          skin={skin}
        />
      )}

      <div
        className={getLayoutClass(template)}
        style={{
          gap: t.spacing.gap.lg,
          paddingBottom: t.spacing.section.bottom,
          "--blog-sidebar-width": skin.layout.home.sidebarWidth ?? "18rem",
        } as React.CSSProperties}
      >
        <div className="min-w-0">
          <ArticleListSlot data={{ articles, total }} skin={skin} />
          <PaginationSlot
            data={{ current: page, total, hasMore }}
            skin={skin}
          />
        </div>

        {hasSidebar && (
          <aside>
            <SidebarSlot
              data={{ categories, tags, recentArticles: articles.slice(0, 5) }}
              skin={skin}
            />
          </aside>
        )}
      </div>
    </div>
  );
}
