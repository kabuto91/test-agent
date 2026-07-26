import Link from "next/link";
import type { SlotProps } from "./types";

type FooterData = {
  siteName: string;
  since: number;
};

export function FooterSlot({ data, skin }: SlotProps<FooterData>) {
  const t = skin.tokens;
  const v = skin.slots.footer.variant;

  return (
    <footer
      style={{
        background: t.colors.surface.footer,
        borderTop: skin.slots.footer.border !== false ? `1px solid ${t.colors.base.border}` : "none",
        fontFamily: t.typography.body.family,
      }}
    >
      <div
        className="mx-auto"
        style={{
          maxWidth: t.spacing.container.maxWidth,
          padding: v === "minimal"
            ? "1.5rem"
            : `${t.spacing.section.bottom} ${t.spacing.container.padding}`,
        }}
      >
        {v === "detailed" && (
          <div className="mb-8 grid gap-8 md:grid-cols-3">
            <div>
              <h4
                className="mb-3 text-sm font-semibold"
                style={{ fontFamily: t.typography.heading.family, color: t.colors.base.text }}
              >
                {data.siteName}
              </h4>
              <p className="text-sm" style={{ color: t.colors.base.muted }}>
                分享技术与思考
              </p>
            </div>
            <div>
              <h4
                className="mb-3 text-sm font-semibold"
                style={{ fontFamily: t.typography.heading.family, color: t.colors.base.text }}
              >
                导航
              </h4>
              <div className="space-y-1.5 text-sm" style={{ color: t.colors.base.muted }}>
                <Link href="/blog" className="block no-underline hover:underline">首页</Link>
              </div>
            </div>
            <div>
              <h4
                className="mb-3 text-sm font-semibold"
                style={{ fontFamily: t.typography.heading.family, color: t.colors.base.text }}
              >
                联系
              </h4>
              <div className="space-y-1.5 text-sm" style={{ color: t.colors.base.muted }}>
                <span className="block">GitHub</span>
                <span className="block">Twitter</span>
              </div>
            </div>
          </div>
        )}

        {v === "social" && (
          <div className="mb-6 flex justify-center gap-6">
            {["GitHub", "Twitter", "RSS"].map((name) => (
              <span
                key={name}
                className="text-sm transition-opacity hover:opacity-60"
                style={{ color: t.colors.base.muted }}
              >
                {name}
              </span>
            ))}
          </div>
        )}

        {v === "newsletter" && (
          <div className="mb-8 text-center">
            <h4
              className="mb-2 text-sm font-semibold"
              style={{ fontFamily: t.typography.heading.family, color: t.colors.base.text }}
            >
              订阅更新
            </h4>
            <div className="mx-auto flex max-w-md gap-2">
              <input
                type="email"
                placeholder="输入邮箱"
                className="flex-1 rounded-lg border px-4 py-2 text-sm outline-none"
                style={{
                  borderColor: t.colors.base.border,
                  background: t.colors.base.bg,
                  color: t.colors.base.text,
                  borderRadius: t.effects.radius.md,
                }}
              />
              <button
                className="rounded-lg px-4 py-2 text-sm font-medium text-white"
                style={{ background: t.colors.primary.DEFAULT, borderRadius: t.effects.radius.md }}
              >
                订阅
              </button>
            </div>
          </div>
        )}

        {v !== "minimal" && v !== "social" && v !== "newsletter" && (
          <div className="grid gap-8 md:grid-cols-3">
            {v === "detailed" ? null : (
              <>
                <div>
                  <h4
                    className="mb-3 text-sm font-semibold"
                    style={{ fontFamily: t.typography.heading.family, color: t.colors.base.text }}
                  >
                    {data.siteName}
                  </h4>
                  <p className="text-sm" style={{ color: t.colors.base.muted }}>
                    分享技术与思考
                  </p>
                </div>
                <div>
                  <h4
                    className="mb-3 text-sm font-semibold"
                    style={{ fontFamily: t.typography.heading.family, color: t.colors.base.text }}
                  >
                    导航
                  </h4>
                  <div className="space-y-1.5 text-sm" style={{ color: t.colors.base.muted }}>
                    <Link href="/blog" className="block no-underline hover:underline">首页</Link>
                  </div>
                </div>
                <div>
                  <h4
                    className="mb-3 text-sm font-semibold"
                    style={{ fontFamily: t.typography.heading.family, color: t.colors.base.text }}
                  >
                    联系
                  </h4>
                  <div className="space-y-1.5 text-sm" style={{ color: t.colors.base.muted }}>
                    <span className="block">GitHub</span>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        <div
          className="text-center text-xs"
          style={{
            color: t.colors.base.muted,
            paddingTop: v === "minimal" ? 0 : "1.5rem",
          }}
        >
          &copy; {data.since}-{new Date().getFullYear()} {data.siteName}
        </div>
      </div>
    </footer>
  );
}
