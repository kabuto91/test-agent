import { create } from "zustand";

export type Theme = "light" | "dark" | "system";

type ThemeState = {
  theme: Theme;
  resolvedTheme: "light" | "dark";
};

type ThemeActions = {
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
};

export type ThemeStore = ThemeState & ThemeActions;

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function resolveTheme(theme: Theme): "light" | "dark" {
  return theme === "system" ? getSystemTheme() : theme;
}

function applyTheme(resolved: "light" | "dark") {
  document.documentElement.classList.toggle("dark", resolved === "dark");
}

export const useThemeStore = create<ThemeStore>((set, get) => ({
  theme: "system",
  resolvedTheme: "light",

  setTheme: (theme) => {
    const resolved = resolveTheme(theme);
    applyTheme(resolved);
    try {
      localStorage.setItem("ui-theme", theme);
    } catch {}
    set({ theme, resolvedTheme: resolved });
  },

  toggleTheme: () => {
    const { resolvedTheme } = get();
    const newTheme = resolvedTheme === "dark" ? "light" : "dark";
    get().setTheme(newTheme);
  },
}));

export function initTheme() {
  const stored =
    typeof window !== "undefined"
      ? (localStorage.getItem("ui-theme") as Theme | null)
      : null;
  const theme = stored ?? "system";
  const resolved = resolveTheme(theme);
  applyTheme(resolved);
  useThemeStore.setState({ theme, resolvedTheme: resolved });

  if (theme === "system") {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => {
      const r = getSystemTheme();
      applyTheme(r);
      useThemeStore.setState({ resolvedTheme: r });
    };
    mediaQuery.addEventListener("change", handler);
  }
}
