"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Users, FileText, Palette, ChevronLeft, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useJuejinStore } from "@/stores/juejin-store";
import { ThemeToggle } from "@/components/theme-toggle";
import { CookieRenewalDialog } from "@/components/cookie-renewal-dialog";
import { useState } from "react";

const navItems = [
  { href: "/admin/users", label: "用户管理", icon: Users },
  { href: "/admin/articles", label: "文章管理", icon: FileText },
  { href: "/admin/theme", label: "主题管理", icon: Palette },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const accounts = useJuejinStore((s) => s.accounts);
  const activeUserId = useJuejinStore((s) => s.activeUserId);
  const activeAccount = activeUserId ? accounts[activeUserId] : null;

  return (
    <div className="flex min-h-screen">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r bg-sidebar transition-transform duration-200 md:static md:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-14 items-center gap-2 border-b px-4 font-heading text-base font-medium">
          <FileText className="size-5 text-sidebar-primary" />
          掘金管理
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50",
                )}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {activeAccount && (
          <div className="border-t p-3">
            <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
              <img
                src={activeAccount.avatar}
                alt={activeAccount.userName}
                className="size-7 rounded-full"
              />
              <span className="truncate text-sm font-medium">
                {activeAccount.userName}
              </span>
            </div>
          </div>
        )}
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex flex-1 flex-col">
        <header className="flex h-14 items-center gap-2 border-b px-4">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="打开菜单"
          >
            <Menu className="size-5" />
          </Button>
          <div className="flex-1" />
          <ThemeToggle />
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>

      <CookieRenewalDialog />
    </div>    
  );
}
