import type { SlotProps } from "./types";

type PaginationData = {
  current: number;
  total: number;
  hasMore: boolean;
};

export function PaginationSlot({ data, skin }: SlotProps<PaginationData>) {
  const t = skin.tokens;
  const variant = skin.slots.pagination?.variant ?? "prev-next";
  const align = skin.slots.pagination?.align ?? "center";
  const alignClass = align === "left" ? "justify-start" : align === "right" ? "justify-end" : "justify-center";

  if (!data.hasMore && data.current === 0) return null;

  if (variant === "load-more") {
    return (
      <div className={`flex ${alignClass} py-8`}>
        {data.hasMore ? (
          <a
            href={`/blog?page=${data.current + 1}`}
            className="rounded-lg px-8 py-3 text-sm font-medium no-underline transition-all hover:opacity-90"
            style={{
              background: t.colors.primary.DEFAULT,
              color: "#fff",
              borderRadius: t.effects.radius.md,
            }}
          >
            加载更多文章
          </a>
        ) : (
          <p className="text-sm" style={{ color: t.colors.base.muted }}>
            已经到底了
          </p>
        )}
      </div>
    );
  }

  if (variant === "numbers") {
    const totalPages = Math.ceil(data.total / 10);
    const pages = Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
      if (totalPages <= 7) return i;
      const start = Math.max(0, Math.min(data.current - 3, totalPages - 7));
      return start + i;
    });

    return (
      <div className={`flex ${alignClass} items-center gap-1.5 py-8`}>
        {data.current > 0 && (
          <a
            href={`/blog?page=${data.current - 1}`}
            className="rounded-lg px-3 py-1.5 text-sm no-underline transition-colors hover:opacity-70"
            style={{ color: t.colors.base.muted }}
          >
            ‹
          </a>
        )}
        {pages.map((p) => (
          <a
            key={p}
            href={`/blog?page=${p}`}
            className="rounded-lg px-3 py-1.5 text-sm no-underline transition-colors"
            style={{
              background: p === data.current ? t.colors.primary.DEFAULT : "transparent",
              color: p === data.current ? "#fff" : t.colors.base.muted,
              borderRadius: t.effects.radius.md,
            }}
          >
            {p + 1}
          </a>
        ))}
        {data.hasMore && (
          <a
            href={`/blog?page=${data.current + 1}`}
            className="rounded-lg px-3 py-1.5 text-sm no-underline transition-colors hover:opacity-70"
            style={{ color: t.colors.base.muted }}
          >
            ›
          </a>
        )}
      </div>
    );
  }

  return (
    <div className={`flex ${alignClass} items-center gap-4 py-8`}>
      {data.current > 0 && (
        <a
          href={`/blog?page=${data.current - 1}`}
          className="rounded-lg px-5 py-2.5 text-sm font-medium no-underline transition-colors hover:opacity-80"
          style={{
            background: t.colors.surface.card,
            color: t.colors.base.text,
            border: `1px solid ${t.colors.base.border}`,
            borderRadius: t.effects.radius.md,
          }}
        >
          上一页
        </a>
      )}
      <span className="text-sm" style={{ color: t.colors.base.muted }}>
        第 {data.current + 1} 页 / 共 {Math.ceil(data.total / 10)} 页
      </span>
      {data.hasMore && (
        <a
          href={`/blog?page=${data.current + 1}`}
          className="rounded-lg px-5 py-2.5 text-sm font-medium no-underline transition-colors hover:opacity-80"
          style={{
            background: t.colors.primary.DEFAULT,
            color: "#fff",
            borderRadius: t.effects.radius.md,
          }}
        >
          下一页
        </a>
      )}
    </div>
  );
}
