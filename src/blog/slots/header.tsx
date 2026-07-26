import Link from "next/link";
import type { SlotProps, NavItem } from "./types";

const navItems: NavItem[] = [
  { label: "首页", href: "/blog" },
];

const stickyClasses: Record<string, string> = {
  fixed: "fixed top-0 left-0 right-0 z-50",
  sticky: "sticky top-0 z-50",
  static: "static",
  overlay: "fixed top-0 left-0 right-0 z-50",
  centered: "sticky top-0 z-50",
  minimal: "sticky top-0 z-50",
};

export function HeaderSlot({ skin }: SlotProps<{ items: NavItem[] }>) {
  const t = skin.tokens;
  const v = skin.slots.header.variant;
  const isOverlay = v === "overlay";

  return (
    <header
      className={stickyClasses[v]}
      style={{
        background: isOverlay ? "transparent" : t.colors.surface.header,
        borderBottom: isOverlay || !skin.tokens?.decorations?.headerBorder
          ? "none"
          : `1px solid ${t.colors.base.border}`,
        fontFamily: t.typography.body.family,
      }}
    >
      <div
        className="mx-auto flex items-center"
        style={{
          maxWidth: skin.slots.header.fullWidth ? "100%" : t.spacing.container.maxWidth,
          padding: v === "minimal" ? "0.75rem 1.5rem" : `0 ${t.spacing.container.padding}`,
          height: "3.5rem",
          justifyContent: v === "centered" ? "center" : "space-between",
          flexDirection: v === "centered" ? "column" : "row",
        }}
      >
        <Link
          href="/blog"
          className="text-lg font-bold no-underline"
          style={{
            color: isOverlay ? "#fff" : t.colors.primary.DEFAULT,
            fontFamily: t.typography.heading.family,
            fontWeight: t.typography.heading.weight,
            letterSpacing: t.typography.heading.letterSpacing ?? "normal",
          }}
        >
          My Blog
        </Link>

        {v !== "minimal" && (
          <>
            {v === "centered" && (
              <nav className="mt-1 flex items-center gap-6">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="text-xs font-medium no-underline uppercase tracking-wider transition-opacity hover:opacity-70"
                    style={{ color: isOverlay ? "rgba(255,255,255,0.8)" : t.colors.base.muted }}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            )}
            {v !== "centered" && (
              <nav className="flex items-center gap-6">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="text-sm font-medium no-underline transition-opacity hover:opacity-70"
                    style={{ color: isOverlay ? "rgba(255,255,255,0.85)" : t.colors.base.text }}
                  >
                    {item.label}
                  </Link>
                ))}
                {skin.slots.header.showSearch && (
                  <svg className="size-4" style={{ color: isOverlay ? "rgba(255,255,255,0.6)" : t.colors.base.muted }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                  </svg>
                )}
              </nav>
            )}
          </>
        )}
      </div>
    </header>
  );
}
