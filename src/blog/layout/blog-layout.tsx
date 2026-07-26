import { getActiveSkin, getSkin } from "@/blog/skin/registry";
import { SkinProvider } from "@/blog/features/skin-provider";
import { HeaderSlot } from "@/blog/slots/header";
import { FooterSlot } from "@/blog/slots/footer";

type Props = {
  children: React.ReactNode;
  previewSkinId?: string;
};

export function BlogLayout({ children, previewSkinId }: Props) {
  const skin = previewSkinId ? getSkin(previewSkinId) : getActiveSkin();
  const resolved = skin ?? getActiveSkin() ?? getSkin("minimal");
  if (!resolved) {
    return <div className="p-8 text-center text-red-500">没有可用的皮肤配置</div>;
  }

  const t = resolved.tokens;

  return (
    <SkinProvider skin={resolved}>
      <div
        className="flex min-h-screen flex-col"
        style={{
          background: t.colors.base.bg,
          color: t.colors.base.text,
          fontFamily: t.typography.body.family,
        }}
      >
        <HeaderSlot data={{ items: [] }} skin={resolved} />
        <main className="flex-1" style={{ paddingTop: t.spacing.section.top }}>
          {children}
        </main>
        <FooterSlot
          data={{ siteName: "My Blog", since: 2026 }}
          skin={resolved}
        />
      </div>
    </SkinProvider>
  );
}
