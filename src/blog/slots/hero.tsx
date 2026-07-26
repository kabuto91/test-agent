import type { SlotProps, HeroData } from "./types";

export function HeroSlot({ data, skin }: SlotProps<HeroData>) {
  const t = skin.tokens;
  const s = skin.slots.hero;
  const align = s.align ?? "center";
  const alignClass = align === "left" ? "text-left" : align === "right" ? "text-right" : "text-center";

  if (s.style === "full-screen") {
    return (
      <section
        className={`relative flex items-center ${alignClass}`}
        style={{
          minHeight: "100vh",
          background: `linear-gradient(135deg, ${t.colors.primary.DEFAULT}, ${t.colors.accent.DEFAULT})`,
          color: "#fff",
          padding: `6rem ${t.spacing.container.padding}`,
        }}
      >
        {s.overlay && (
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse at center, transparent 0%, ${t.colors.primary.DEFAULT}40 100%)`,
            }}
          />
        )}
        <div
          className="relative mx-auto"
          style={{
            maxWidth: t.spacing.container.maxWidth,
            paddingLeft: align === "left" ? "2rem" : undefined,
          }}
        >
          <h1
            style={{
              fontFamily: t.typography.heading.family,
              fontWeight: t.typography.heading.weight,
              fontSize: `clamp(2.5rem, 6vw, ${t.typography.heading.scale[0]}rem)`,
              lineHeight: 1.1,
              letterSpacing: t.typography.heading.letterSpacing ?? "normal",
              textTransform: t.typography.heading.transform ?? "none",
            }}
            className="mb-6 max-w-3xl"
          >
            {data.title}
          </h1>
          <p
            className="mx-auto max-w-xl text-lg"
            style={{
              fontFamily: t.typography.body.family,
              lineHeight: t.typography.body.lineHeight,
              opacity: 0.85,
            }}
          >
            {data.description}
          </p>
          {s.showSearch && (
            <div className={`mt-8 ${align === "center" ? "flex justify-center" : ""}`}>
              <input
                type="text"
                placeholder="搜索文章..."
                className="w-full max-w-md rounded-full border-none px-6 py-3 text-sm text-gray-900 outline-none"
                style={{ borderRadius: t.effects.radius.full }}
              />
            </div>
          )}
        </div>
      </section>
    );
  }

  if (s.style === "split") {
    return (
      <section
        className="flex min-h-[32rem] flex-col md:flex-row"
        style={{
          background: t.colors.base.bg,
          padding: `0 ${t.spacing.container.padding}`,
        }}
      >
        <div
          className="flex flex-1 flex-col justify-center py-16"
          style={{ paddingRight: align === "center" ? undefined : "0" }}
        >
          <div className={`${alignClass} mx-auto w-full max-w-xl`}>
            <h1
              style={{
                fontFamily: t.typography.heading.family,
                fontWeight: t.typography.heading.weight,
                fontSize: `clamp(2rem, 5vw, ${t.typography.heading.scale[0]}rem)`,
                lineHeight: 1.15,
                color: t.colors.base.text,
              }}
              className="mb-4"
            >
              {data.title}
            </h1>
            <p style={{ color: t.colors.base.muted, fontSize: t.typography.body.size }}>
              {data.description}
            </p>
          </div>
        </div>
        <div
          className="flex-1 rounded-2xl"
          style={{
            background: `linear-gradient(135deg, ${t.colors.primary.light}, ${t.colors.primary.DEFAULT})`,
            borderRadius: t.effects.radius.lg,
            minHeight: "20rem",
            margin: "2rem 0",
          }}
        />
      </section>
    );
  }

  if (s.style === "card") {
    return (
      <section
        className="py-12"
        style={{ background: t.colors.base.bg, padding: `${t.spacing.section.top} ${t.spacing.container.padding}` }}
      >
        <div
          className="mx-auto max-w-3xl rounded-2xl p-8 md:p-12"
          style={{
            background: `linear-gradient(135deg, ${t.colors.surface.card}, ${t.colors.primary.light})`,
            borderRadius: t.effects.radius.lg,
            boxShadow: t.effects.shadow.elevated,
            textAlign: alignClass === "text-center" ? "center" : "left",
          }}
        >
          <h1
            style={{
              fontFamily: t.typography.heading.family,
              fontWeight: t.typography.heading.weight,
              fontSize: `clamp(1.8rem, 4vw, 2.5rem)`,
              color: t.colors.base.text,
            }}
            className="mb-3"
          >
            {data.title}
          </h1>
          <p className="mx-auto max-w-lg" style={{ color: t.colors.base.muted }}>
            {data.description}
          </p>
        </div>
      </section>
    );
  }

  const bgGradient = s.style === "gradient"
    ? `linear-gradient(135deg, ${t.colors.primary.DEFAULT}, ${t.colors.accent.DEFAULT})`
    : s.style === "pattern"
      ? `linear-gradient(180deg, ${t.colors.primary.light} 0%, ${t.colors.base.bg} 100%)`
      : t.colors.base.bg;

  return (
    <section
      className={`py-16 ${alignClass}`}
      style={{
        background: bgGradient,
        color: s.style === "minimal" ? t.colors.base.text : "#ffffff",
        padding: `${t.spacing.section.top} ${t.spacing.container.padding}`,
      }}
    >
      <div className="mx-auto" style={{ maxWidth: t.spacing.container.maxWidth }}>
        <h1
          style={{
            fontFamily: t.typography.heading.family,
            fontWeight: t.typography.heading.weight,
            fontSize: `clamp(2rem, 5vw, ${t.typography.heading.scale[0]}rem)`,
            lineHeight: 1.15,
            letterSpacing: t.typography.heading.letterSpacing ?? "normal",
          }}
          className="mb-4"
        >
          {data.title}
        </h1>
        <p
          className="mx-auto max-w-2xl"
          style={{
            fontSize: t.typography.body.size,
            opacity: s.style === "minimal" ? 0.6 : 0.85,
          }}
        >
          {data.description}
        </p>
      </div>
    </section>
  );
}
