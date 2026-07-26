import type { SlotProps } from "./types";
import type { Article } from "@/blog/sources/types";

export function ArticleDetailSlot({ data, skin }: SlotProps<Article>) {
  const t = skin.tokens;
  const template = skin.layout.article.template;

  return (
    <article>
      {data.coverImage && template !== "minimal" && (
        <div className="mb-8 overflow-hidden rounded-xl">
          <img
            src={data.coverImage}
            alt={data.title}
            className="w-full object-cover"
            style={{
              borderRadius: t.effects.radius.lg,
              maxHeight: template === "full-screen" ? "60vh" : "24rem",
            }}
          />
        </div>
      )}

      <header
        className="mb-8"
        style={{
          textAlign: template === "minimal" ? "center" : "left",
          maxWidth: template === "wide" ? "100%" : "48rem",
          marginLeft: template === "minimal" ? "auto" : undefined,
          marginRight: template === "minimal" ? "auto" : undefined,
        }}
      >
        <div
          className="mb-3 flex flex-wrap items-center gap-3 text-sm"
          style={{ color: t.colors.base.muted, justifyContent: template === "minimal" ? "center" : "flex-start" }}
        >
          <span>{new Date(data.date).toLocaleDateString("zh-CN")}</span>
          <span
            className="rounded-full px-2.5 py-0.5 text-xs font-medium"
            style={{ background: t.colors.primary.light, color: t.colors.primary.DEFAULT, borderRadius: t.effects.radius.full }}
          >
            {data.category}
          </span>
          {data.tags.map((tag) => (
            <span key={tag}>#{tag}</span>
          ))}
        </div>

        <h1
          style={{
            fontFamily: t.typography.heading.family,
            fontWeight: t.typography.heading.weight,
            fontSize: template === "full-screen"
              ? `clamp(2rem, 5vw, ${t.typography.heading.scale[0]}rem)`
              : `clamp(1.5rem, 4vw, ${t.typography.heading.scale[1]}rem)`,
            lineHeight: 1.2,
            color: t.colors.base.text,
            letterSpacing: t.typography.heading.letterSpacing ?? "normal",
            textTransform: t.typography.heading.transform ?? "none",
          }}
        >
          {data.title}
        </h1>
      </header>

      <div
        style={{
          maxWidth: template === "wide" ? "100%" : "42rem",
          margin: "0 auto",
          fontFamily: t.typography.body.family,
          fontSize: t.typography.body.size,
          lineHeight: t.typography.body.lineHeight,
          color: t.colors.base.text,
        }}
      >
        {data.content ? (
          <div
            className="prose prose-lg max-w-none"
            style={{
              "--tw-prose-body": t.colors.base.text,
              "--tw-prose-headings": t.colors.base.text,
              "--tw-prose-links": t.colors.primary.DEFAULT,
              "--tw-prose-bold": t.colors.base.text,
              "--tw-prose-quotes": t.colors.base.muted,
              "--tw-prose-quote-borders": t.colors.primary.DEFAULT,
              "--tw-prose-code": t.colors.base.text,
              "--tw-prose-hr": t.colors.base.border,
              "--tw-prose-th-borders": t.colors.base.border,
              "--tw-prose-td-borders": t.colors.base.border,
            } as React.CSSProperties}
            dangerouslySetInnerHTML={{ __html: data.content }}
          />
        ) : (
          <p style={{ color: t.colors.base.muted }}>{data.excerpt}</p>
        )}
      </div>
    </article>
  );
}
