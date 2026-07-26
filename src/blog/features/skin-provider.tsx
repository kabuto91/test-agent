"use client";

import { useEffect } from "react";
import { compileSkin } from "@/blog/skin/compiler";
import type { SkinConfig } from "@/blog/skin/types";

export function SkinProvider({
  skin,
  children,
}: {
  skin: SkinConfig;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const { styleTag } = compileSkin(skin);
    const style = document.createElement("style");
    style.textContent = styleTag;
    style.id = "blog-skin";
    document.head.appendChild(style);
    return () => {
      const existing = document.getElementById("blog-skin");
      existing?.remove();
    };
  }, [skin]);

  return <>{children}</>;
}
