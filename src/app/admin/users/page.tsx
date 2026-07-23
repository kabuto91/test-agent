"use client";

import { useState } from "react";
import { Trash2, Check, User, LogIn, RefreshCw, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useJuejinStore } from "@/stores/juejin-store";

export default function UsersPage() {
  const [cookieInput, setCookieInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [renewingId, setRenewingId] = useState<string | null>(null);
  const [renewInput, setRenewInput] = useState("");
  const [renewError, setRenewError] = useState("");

  const accounts = useJuejinStore((s) => s.accounts);
  const activeUserId = useJuejinStore((s) => s.activeUserId);
  const addAccount = useJuejinStore((s) => s.addAccount);
  const removeAccount = useJuejinStore((s) => s.removeAccount);
  const setActiveAccount = useJuejinStore((s) => s.setActiveAccount);
  const updateCookie = useJuejinStore((s) => s.updateCookie);

  const accountList = Object.values(accounts);

  const handleAdd = async () => {
    const trimmed = cookieInput.trim();
    if (!trimmed) return;
    setLoading(true);
    setError("");
    try {
      await addAccount(trimmed);
      setCookieInput("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "添加失败");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (userId: string) => {
    removeAccount(userId);
  };

  const handleRenew = async (userId: string) => {
    if (!renewInput.trim()) return;
    setRenewError("");
    setRenewingId(userId);
    try {
      await updateCookie(userId, renewInput.trim());
      setRenewInput("");
      setRenewingId(null);
    } catch (e) {
      setRenewError(e instanceof Error ? e.message : "续期失败");
    } finally {
      setRenewingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-heading text-xl font-medium">用户管理</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          添加掘金账号，Cookie 会保存在本地浏览器中
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>添加账号</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input
            placeholder="粘贴掘金 Cookie..."
            value={cookieInput}
            onChange={(e) => setCookieInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button onClick={handleAdd} disabled={loading || !cookieInput.trim()}>
            <LogIn className="size-4" />
            {loading ? "验证中..." : "添加并验证"}
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {accountList.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-2 py-10 text-muted-foreground">
              <User className="size-10" />
              <p className="text-sm">暂无账号，请在上面添加</p>
            </CardContent>
          </Card>
        ) : (
          accountList.map((account) => {
            const isActive = account.userId === activeUserId;
            const isRenewing = renewingId === account.userId;
            return (
              <Card key={account.userId} data-active={isActive}>
                <CardContent className="space-y-3 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={account.avatar}
                      alt={account.userName}
                      className="size-10 shrink-0 rounded-full"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {account.userName}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        ID: {account.userId}
                      </p>
                    </div>
                    {isActive && (
                      <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                        <Check className="size-3" />
                        当前
                      </span>
                    )}
                    {account.expired && (
                      <span className="flex items-center gap-1 rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-medium text-destructive">
                        <AlertTriangle className="size-3" />
                        Cookie 已过期
                      </span>
                    )}
                    {!isActive && (
                      <Button
                        variant="outline"
                        size="xs"
                        onClick={() => setActiveAccount(account.userId)}
                      >
                        切换
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => handleDelete(account.userId)}
                      aria-label={`删除 ${account.userName}`}
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>

                  {account.expired && (
                    <div className="flex items-center gap-2 pl-[52px]">
                      <Input
                        placeholder="粘贴新 Cookie 续期..."
                        value={isRenewing ? renewInput : ""}
                        onChange={(e) => {
                          setRenewInput(e.target.value);
                          setRenewError("");
                        }}
                        onKeyDown={(e) =>
                          e.key === "Enter" && handleRenew(account.userId)
                        }
                        size={1}
                        className="h-7 text-xs"
                      />
                      <Button
                        variant="outline"
                        size="xs"
                        onClick={() => handleRenew(account.userId)}
                        disabled={isRenewing || !renewInput.trim()}
                      >
                        <RefreshCw className="size-3" />
                        {isRenewing ? "验证中" : "续期"}
                      </Button>
                    </div>
                  )}
                  {renewError && (
                    <p className="pl-[52px] text-xs text-destructive">
                      {renewError}
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      <details className="rounded-lg border p-3 text-sm text-muted-foreground">
        <summary className="cursor-pointer font-medium">
          如何获取 Cookie？
        </summary>
        <ol className="mt-2 space-y-1 pl-5 list-decimal">
          <li>
            在浏览器中登录{" "}
            <a
              href="https://juejin.cn"
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              juejin.cn
            </a>
          </li>
          <li>按 F12 打开开发者工具</li>
          <li>切换到 Network（网络）选项卡</li>
          <li>刷新页面，任意请求中复制 Request Headers 里的 Cookie 值</li>
        </ol>
      </details>
    </div>
  );
}
