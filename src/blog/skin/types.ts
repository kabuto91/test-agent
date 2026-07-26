import { z } from "zod";

const colorPalette = z.object({
  bg: z.string(),
  text: z.string(),
  muted: z.string(),
  border: z.string(),
});

const colorWithHover = z.object({
  DEFAULT: z.string(),
  hover: z.string(),
});

const surfaceColors = z.object({
  card: z.string(),
  sidebar: z.string(),
  header: z.string(),
  footer: z.string(),
});

export const SkinConfigSchema = z.object({
  id: z.string().optional(),
  name: z.string().optional(),
  description: z.string().optional(),

  tokens: z.object({
    colors: z.object({
      base: colorPalette,
      primary: colorWithHover.extend({ light: z.string() }),
      accent: colorWithHover,
      surface: surfaceColors,
    }),
    typography: z.object({
      heading: z.object({
        family: z.string(),
        weight: z.number(),
        scale: z.array(z.number()),
        letterSpacing: z.string().optional(),
        transform: z.enum(["none", "uppercase", "lowercase", "capitalize"]).optional(),
      }),
      body: z.object({
        family: z.string(),
        size: z.string(),
        lineHeight: z.number(),
      }),
      mono: z.object({ family: z.string() }),
    }),
    spacing: z.object({
      container: z.object({ maxWidth: z.string(), padding: z.string() }),
      gap: z.object({ xs: z.string(), sm: z.string(), md: z.string(), lg: z.string() }),
      section: z.object({ top: z.string(), bottom: z.string() }),
    }),
    effects: z.object({
      radius: z.object({ sm: z.string(), md: z.string(), lg: z.string(), full: z.string() }),
      shadow: z.object({ card: z.string(), elevated: z.string() }),
      blur: z.string().optional(),
      borderWidth: z.string().optional(),
      borderStyle: z.enum(["solid", "dashed", "dotted", "double", "none"]).optional(),
    }),
    decorations: z.object({
      dividerStyle: z.enum(["none", "solid", "gradient", "dashed", "dotted"]).optional(),
      dividerHeight: z.string().optional(),
      heroOverlay: z.boolean().optional(),
      cardBorder: z.boolean().optional(),
      headerBorder: z.boolean().optional(),
    }).optional(),
  }),

  layout: z.object({
    home: z.object({
      template: z.enum([
        "sidebar-right", "sidebar-left", "full-width",
        "card-grid", "timeline", "split-hero", "masonry", "centered", "landing",
      ]),
      hero: z.boolean(),
      columns: z.union([z.literal(1), z.literal(2), z.literal(3)]),
      sidebarWidth: z.string().optional(),
      contentWidth: z.string().optional(),
    }),
    article: z.object({
      template: z.enum(["standard", "wide", "minimal", "full-screen"]),
      showToc: z.boolean(),
      sidebarWidth: z.string().optional(),
    }),
  }),

  slots: z.object({
    header: z.object({
      variant: z.enum(["sticky", "static", "fixed", "overlay", "centered", "minimal"]),
      fullWidth: z.boolean().optional(),
      transparent: z.boolean().optional(),
      showSearch: z.boolean().optional(),
    }),
    "article-card": z.object({
      variant: z.enum(["card", "row", "overlay", "minimal", "timeline", "featured"]),
      showImage: z.boolean(),
      showExcerpt: z.boolean(),
      imageAspectRatio: z.string().optional(),
      border: z.boolean().optional(),
      hoverEffect: z.enum(["none", "lift", "glow", "scale", "border"]).optional(),
    }),
    sidebar: z.object({
      position: z.enum(["left", "right", "none"]),
      variant: z.enum(["card", "minimal", "sticky", "bordered"]).optional(),
      sections: z.array(z.string()).default([]),
    }),
    hero: z.object({
      style: z.enum(["minimal", "gradient", "pattern", "full-screen", "split", "card"]),
      showSearch: z.boolean().default(false),
      height: z.string().optional(),
      align: z.enum(["left", "center", "right"]).optional(),
      overlay: z.boolean().optional(),
    }),
    footer: z.object({
      variant: z.enum(["simple", "detailed", "social", "newsletter", "minimal"]),
      border: z.boolean().optional(),
    }),
    pagination: z.object({
      variant: z.enum(["numbers", "prev-next", "load-more", "infinite"]).optional(),
      align: z.enum(["left", "center", "right"]).optional(),
    }).optional(),
  }),

  css: z.string().optional(),
});

export type SkinConfig = z.infer<typeof SkinConfigSchema>;

export type SkinMeta = {
  id: string;
  name: string;
  description: string;
  createdAt: string;
};

export type SkinIndex = {
  activeSkinId: string;
  skins: SkinMeta[];
};

const slotShapes = SkinConfigSchema.shape.slots.shape;
export const HOME_TEMPLATES = SkinConfigSchema.shape.layout.shape.home.shape.template.options;
export const ARTICLE_TEMPLATES = SkinConfigSchema.shape.layout.shape.article.shape.template.options;
export const HEADER_VARIANTS = slotShapes.header.shape.variant.options;
export const CARD_VARIANTS = slotShapes["article-card"].shape.variant.options;
export const HERO_STYLES = slotShapes.hero.shape.style.options;
export const FOOTER_VARIANTS = slotShapes.footer.shape.variant.options;
