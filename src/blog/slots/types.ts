import type { Article, Category, Tag } from "@/blog/sources/types";
import type { SkinConfig } from "@/blog/skin/types";

export type { SkinConfig };
export type SlotProps<T> = {
  data: T;
  skin: SkinConfig;
};

export type NavItem = {
  label: string;
  href: string;
};

export type HeroData = {
  title: string;
  description: string;
};

export type SidebarData = {
  categories: Category[];
  tags: Tag[];
  recentArticles: Article[];
};
