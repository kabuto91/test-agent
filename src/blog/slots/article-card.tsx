import Link from "next/link";
import type { SlotProps } from "./types";
import type { Article } from "@/blog/sources/types";

type ArticleCardSkin = SlotProps<Article>;

export function ArticleCardSlot({ data, skin }: ArticleCardSkin) {
  const t = skin.tokens;
  const v = skin.slots["article-card"];
  const hover = v.hoverEffect ?? "none";

  const hoverClasses: Record<string, string> = {
    none: "",
    lift: "hover:-translate-y-1 transition-transform duration-200",
    glow: "transition-shadow duration-200",
    scale: "hover:scale-[1.02] transition-transform duration-200",
    border: "transition-colors duration-200",
  };

  if (v.variant === "overlay") {
    return (
      <Link
        href={data.url}
        className={`group relative block overflow-hidden no-underline ${hoverClasses[hover]}`}
        style={{ borderRadius: t.effects.radius.lg }}
      >
        <div
          className="aspect-[16/10] bg-cover bg-center"
          style={{
            backgroundImage: data.coverImage ? `url(${data.coverImage})` : undefined,
            background: data.coverImage ? undefined : `linear-gradient(135deg, ${t.colors.primary.light}, ${t.colors.primary.DEFAULT})`,
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(0deg, rgba(0,0,0,0.8) 0%, transparent 60%)",
          }}
        />
        <div className="absolute bottom-0 p-5 text-white">
          <div className="mb-1 flex items-center gap-2 text-xs opacity-70">
            <span>{new Date(data.date).toLocaleDateString("zh-CN")}</span>
            <span>{data.category}</span>
          </div>
          <h3 className="text-lg font-bold leading-tight">{data.title}</h3>
        </div>
      </Link>
    );
  }

  if (v.variant === "minimal") {
    return (
      <Link
        href={data.url}
        className="group block border-b pb-4 no-underline"
        style={{ borderColor: t.colors.base.border }}
      >
        <div className="flex items-baseline justify-between gap-4">
          <h3
            className="group-hover:text-[var(--blog-primary)] text-base font-medium leading-snug transition-colors"
            style={{ color: t.colors.base.text, fontFamily: t.typography.heading.family }}
          >
            {data.title}
          </h3>
          <span className="shrink-0 text-xs" style={{ color: t.colors.base.muted }}>
            {new Date(data.date).toLocaleDateString("zh-CN")}
          </span>
        </div>
        {v.showExcerpt && data.excerpt && (
          <p className="mt-1 line-clamp-1 text-sm" style={{ color: t.colors.base.muted }}>
            {data.excerpt}
          </p>
        )}
      </Link>
    );
  }

  if (v.variant === "timeline") {
    return (
      <div className="relative flex gap-5 pb-8 pl-8">
        <div
          className="absolute left-0 top-2 size-3 rounded-full"
          style={{ background: t.colors.primary.DEFAULT }}
        />
        <div
          className="absolute bottom-0 left-[5px] top-4 w-px"
          style={{ background: t.colors.base.border }}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 text-xs" style={{ color: t.colors.base.muted }}>
            <span>{new Date(data.date).toLocaleDateString("zh-CN")}</span>
            <span className="rounded-full px-2 py-0.5" style={{ background: t.colors.primary.light, color: t.colors.primary.DEFAULT }}>
              {data.category}
            </span>
          </div>
          <Link href={data.url} className="mt-1 block no-underline">
            <h3
              className="text-base font-semibold leading-snug transition-colors hover:opacity-70"
              style={{ color: t.colors.base.text, fontFamily: t.typography.heading.family }}
            >
              {data.title}
            </h3>
          </Link>
        </div>
      </div>
    );
  }

  if (v.variant === "row") {
    return (
      <Link
        href={data.url}
        className={`group flex gap-5 no-underline ${hoverClasses[hover]}`}
        style={{ borderRadius: t.effects.radius.lg }}
      >
        {v.showImage && (
          <div
            className="aspect-square w-24 shrink-0 rounded-lg bg-cover bg-center md:w-32"
            style={{
              backgroundImage: data.coverImage ? `url(${data.coverImage})` : undefined,
              background: data.coverImage ? undefined : `linear-gradient(135deg, ${t.colors.primary.light}, ${t.colors.primary.DEFAULT})`,
              borderRadius: t.effects.radius.md,
            }}
          />
        )}
        <div className="flex flex-1 flex-col justify-center gap-1.5 min-w-0">
          <h3
            className="group-hover:text-[var(--blog-primary)] text-base font-semibold leading-snug transition-colors line-clamp-2"
            style={{ color: t.colors.base.text, fontFamily: t.typography.heading.family }}
          >
            {data.title}
          </h3>
          {v.showExcerpt && data.excerpt && (
            <p className="line-clamp-2 text-sm" style={{ color: t.colors.base.muted }}>
              {data.excerpt}
            </p>
          )}
          <div className="flex items-center gap-3 text-xs" style={{ color: t.colors.base.muted }}>
            <span>{new Date(data.date).toLocaleDateString("zh-CN")}</span>
            <span>{data.category}</span>
          </div>
        </div>
      </Link>
    );
  }

  if (v.variant === "featured") {
    return (
      <Link
        href={data.url}
        className={`group block overflow-hidden no-underline ${hoverClasses[hover]}`}
        style={{
          background: t.colors.surface.card,
          borderRadius: t.effects.radius.lg,
          boxShadow: t.effects.shadow.elevated,
        }}
      >
        {v.showImage && (
          <div
            className="aspect-[21/9] bg-cover bg-center"
            style={{
              backgroundImage: data.coverImage ? `url(${data.coverImage})` : undefined,
              background: data.coverImage ? undefined : `linear-gradient(135deg, ${t.colors.primary.DEFAULT}, ${t.colors.accent.DEFAULT})`,
            }}
          />
        )}
        <div className="p-6">
          <div className="mb-2 flex items-center gap-2 text-xs" style={{ color: t.colors.base.muted }}>
            <span>{new Date(data.date).toLocaleDateString("zh-CN")}</span>
            <span
              className="rounded-full px-2.5 py-0.5 text-[10px] font-medium"
              style={{ background: t.colors.primary.light, color: t.colors.primary.DEFAULT }}
            >
              {data.category}
            </span>
          </div>
          <h2
            className="group-hover:text-[var(--blog-primary)] mb-2 text-xl font-bold leading-tight transition-colors"
            style={{ color: t.colors.base.text, fontFamily: t.typography.heading.family }}
          >
            {data.title}
          </h2>
          {v.showExcerpt && data.excerpt && (
            <p className="line-clamp-2 text-sm" style={{ color: t.colors.base.muted }}>
              {data.excerpt}
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {data.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full px-2.5 py-0.5 text-[11px]"
                style={{ background: t.colors.base.border, color: t.colors.base.muted, borderRadius: t.effects.radius.full }}
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={data.url}
      className={`group block overflow-hidden no-underline ${hoverClasses[hover]}`}
      style={{
        background: t.colors.surface.card,
        borderRadius: t.effects.radius.lg,
        boxShadow: v.border ? "none" : t.effects.shadow.card,
        border: v.border ? `1px solid ${t.colors.base.border}` : "none",
      }}
    >
      {v.showImage && (
        <div
          className="aspect-[16/10] bg-cover bg-center"
          style={{
            backgroundImage: data.coverImage ? `url(${data.coverImage})` : undefined,
            background: data.coverImage ? undefined : `linear-gradient(135deg, ${t.colors.primary.light}, ${t.colors.primary.DEFAULT})`,
            borderRadius: v.border ? `${t.effects.radius.lg} ${t.effects.radius.lg} 0 0` : undefined,
          }}
        />
      )}
      <div className="p-5">
        <div className="mb-2 flex items-center gap-2 text-xs" style={{ color: t.colors.base.muted }}>
          <span>{new Date(data.date).toLocaleDateString("zh-CN")}</span>
          <span
            className="rounded-full px-2 py-0.5 text-[10px]"
            style={{ background: t.colors.primary.light, color: t.colors.primary.DEFAULT, borderRadius: t.effects.radius.full }}
          >
            {data.category}
          </span>
        </div>
        <h2
          className="group-hover:text-[var(--blog-primary)] mb-1.5 text-base font-semibold leading-snug transition-colors line-clamp-2"
          style={{ color: t.colors.base.text, fontFamily: t.typography.heading.family }}
        >
          {data.title}
        </h2>
        {v.showExcerpt && data.excerpt && (
          <p className="line-clamp-2 text-sm" style={{ color: t.colors.base.muted }}>
            {data.excerpt}
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {data.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full px-2.5 py-0.5 text-[11px]"
              style={{ background: t.colors.base.border, color: t.colors.base.muted, borderRadius: t.effects.radius.full }}
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
