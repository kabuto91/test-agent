import type { SkinConfig } from "./types";

type CompiledSkin = {
  cssVars: Record<string, string>;
  styleTag: string;
};

export function compileSkin(skin: SkinConfig): CompiledSkin {
  const t = skin.tokens;
  const dec = t.decorations;

  const cssVars: Record<string, string> = {
    "--blog-bg": t.colors.base.bg,
    "--blog-text": t.colors.base.text,
    "--blog-muted": t.colors.base.muted,
    "--blog-border": t.colors.base.border,
    "--blog-primary": t.colors.primary.DEFAULT,
    "--blog-primary-hover": t.colors.primary.hover,
    "--blog-primary-light": t.colors.primary.light,
    "--blog-accent": t.colors.accent.DEFAULT,
    "--blog-accent-hover": t.colors.accent.hover,
    "--blog-surface-card": t.colors.surface.card,
    "--blog-surface-sidebar": t.colors.surface.sidebar,
    "--blog-surface-header": t.colors.surface.header,
    "--blog-surface-footer": t.colors.surface.footer,
    "--blog-font-heading": t.typography.heading.family,
    "--blog-font-body": t.typography.body.family,
    "--blog-font-mono": t.typography.mono.family,
    "--blog-body-size": t.typography.body.size,
    "--blog-body-lineheight": String(t.typography.body.lineHeight),
    "--blog-heading-weight": String(t.typography.heading.weight),
    "--blog-heading-scale-0": `${t.typography.heading.scale[0]}rem`,
    "--blog-heading-scale-1": `${t.typography.heading.scale[1]}rem`,
    "--blog-heading-scale-2": `${t.typography.heading.scale[2]}rem`,
    "--blog-container-max": t.spacing.container.maxWidth,
    "--blog-container-padding": t.spacing.container.padding,
    "--blog-section-top": t.spacing.section.top,
    "--blog-section-bottom": t.spacing.section.bottom,
    "--blog-radius-sm": t.effects.radius.sm,
    "--blog-radius-md": t.effects.radius.md,
    "--blog-radius-lg": t.effects.radius.lg,
    "--blog-radius-full": t.effects.radius.full,
    "--blog-shadow-card": t.effects.shadow.card,
    "--blog-shadow-elevated": t.effects.shadow.elevated,
    "--blog-gap-sm": t.spacing.gap.sm,
    "--blog-gap-md": t.spacing.gap.md,
    "--blog-gap-lg": t.spacing.gap.lg,
  };

  if (t.effects.blur) cssVars["--blog-blur"] = t.effects.blur;
  if (t.effects.borderWidth) cssVars["--blog-border-width"] = t.effects.borderWidth;
  if (dec?.dividerStyle && dec.dividerStyle !== "none") {
    cssVars["--blog-divider-style"] = dec.dividerStyle;
    cssVars["--blog-divider-height"] = dec.dividerHeight ?? "1px";
  }

  let extraCss = "";
  if (skin.css) extraCss = skin.css;

  const styleTag = `:root {\n${Object.entries(cssVars)
    .map(([key, val]) => `  ${key}: ${val};`)
    .join("\n")}\n}\n${extraCss}`;

  return { cssVars, styleTag };
}

export function getLayoutClass(template: string): string {
  const map: Record<string, string> = {
    "sidebar-right": "lg:grid-cols-[1fr_var(--blog-sidebar-width,18rem)]",
    "sidebar-left": "lg:grid-cols-[var(--blog-sidebar-width,18rem)_1fr] lg:[&>aside]:order-first",
    "full-width": "",
    magazine: "lg:grid-cols-[1fr_var(--blog-sidebar-width,18rem)]",
    "card-grid": "",
    timeline: "",
    "split-hero": "",
    masonry: "",
    centered: "max-w-2xl mx-auto",
    landing: "",
  };
  return map[template] ?? "";
}
