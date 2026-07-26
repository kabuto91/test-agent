import type { SlotProps, SidebarData } from "./types";

export function SidebarSlot({ data, skin }: SlotProps<SidebarData>) {
  const t = skin.tokens;
  const sections = skin.slots.sidebar.sections;
  const variant = skin.slots.sidebar.variant ?? "card";

  const containerStyle: React.CSSProperties = variant === "minimal"
    ? { fontFamily: t.typography.body.family }
    : variant === "sticky"
      ? { position: "sticky", top: "5rem", fontFamily: t.typography.body.family }
      : {
        background: t.colors.surface.sidebar,
        borderRadius: t.effects.radius.lg,
        padding: "1.5rem",
        fontFamily: t.typography.body.family,
        boxShadow: variant === "bordered" ? "none" : undefined,
        border: variant === "bordered" ? `1px solid ${t.colors.base.border}` : "none",
      };

  const sectionTitleStyle: React.CSSProperties = {
    fontFamily: t.typography.heading.family,
    fontWeight: t.typography.heading.weight,
    fontSize: variant === "minimal" ? "0.75rem" : "0.875rem",
    color: t.colors.base.text,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  };

  return (
    <aside className={variant === "sticky" ? "sticky top-20" : ""} style={containerStyle}>
      {sections.includes("categories") && data.categories.length > 0 && (
        <div className={variant === "minimal" ? "mb-6" : "mb-6"}>
          <h3 className="mb-3" style={sectionTitleStyle}>
            分类
          </h3>
          <div className="space-y-1.5">
            {data.categories.map((cat) => (
              <a
                key={cat.name}
                href={`/blog/categories/${cat.name}`}
                className="flex items-center justify-between text-sm no-underline transition-opacity hover:opacity-70"
                style={{ color: t.colors.base.muted, padding: variant === "card" ? "0.25rem 0" : "0.15rem 0" }}
              >
                <span>{cat.name}</span>
                <span
                  className="rounded-full px-2 py-0.5 text-[11px]"
                  style={{ background: t.colors.base.border, borderRadius: t.effects.radius.full }}
                >
                  {cat.count}
                </span>
              </a>
            ))}
          </div>
        </div>
      )}

      {sections.includes("tags") && data.tags.length > 0 && (
        <div className={variant === "minimal" ? "mb-6" : "mb-6"}>
          <h3 className="mb-3" style={sectionTitleStyle}>
            标签
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {data.tags.map((tag) => (
              <a
                key={tag.name}
                href={`/blog/tags/${tag.name}`}
                className="rounded-full px-3 py-1 text-xs no-underline transition-colors hover:opacity-70"
                style={{
                  background: variant === "minimal" ? "transparent" : t.colors.base.border,
                  color: t.colors.base.muted,
                  borderRadius: t.effects.radius.full,
                  padding: variant === "minimal" ? "0.15rem 0.25rem" : "0.25rem 0.75rem",
                }}
              >
                {tag.name}
              </a>
            ))}
          </div>
        </div>
      )}

      {sections.includes("recent") && data.recentArticles.length > 0 && (
        <div>
          <h3 className="mb-3" style={sectionTitleStyle}>
            近期文章
          </h3>
          <div className="space-y-2.5">
            {data.recentArticles.slice(0, 5).map((article) => (
              <a
                key={article.id}
                href={article.url}
                className={`block text-sm no-underline transition-opacity hover:opacity-70 ${variant === "minimal" ? "border-b pb-2 last:border-0" : ""}`}
                style={{
                  color: t.colors.base.text,
                  borderColor: t.colors.base.border,
                }}
              >
                <span className="line-clamp-2 leading-snug">{article.title}</span>
                <span className="mt-0.5 block text-xs" style={{ color: t.colors.base.muted }}>
                  {new Date(article.date).toLocaleDateString("zh-CN")}
                </span>
              </a>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
