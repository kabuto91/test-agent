"use client";

import { useState } from "react";
import { Palette, Sparkles, Trash2, Check, ExternalLink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

type SkinMeta = {
  id: string;
  name: string;
  description: string;
  createdAt: string;
};

async function fetchSkins(): Promise<{ skins: SkinMeta[] }> {
  const res = await fetch("/api/themes/index");
  return res.json();
}

export default function ThemeAdminPage() {
  const [skins, setSkins] = useState<SkinMeta[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  useState(() => {
    fetchSkins().then((data) => {
      setSkins(data.skins ?? []);
      if (data.skins.length > 0) setActiveId(data.skins[0].id);
    }).catch(() => setError("加载主题列表失败"));
  });

  const activate = async (id: string) => {
    const res = await fetch(`/api/themes/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ _action: "activate" }),
    });
    if (res.ok) setActiveId(id);
  };

  const remove = async (id: string) => {
    const res = await fetch(`/api/themes/${id}`, { method: "DELETE" });
    if (res.ok) setSkins((prev) => prev.filter((s) => s.id !== id));
  };

  const generate = async () => {
    if (!prompt.trim()) return;
    setGenerating(true);
    setError("");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 130000);

    try {
      const res = await fetch("/api/themes/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim() }),
        signal: controller.signal,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? data.detail?.map((d: {message: string}) => d.message).join("; ") ?? "生成失败");
        return;
      }
      setPrompt("");
      const updated = await fetchSkins();
      setSkins(updated.skins ?? []);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") {
        setError("请求超时（超过 130 秒），AI 模型可能响应较慢，请重试");
      } else {
        setError("网络错误，请重试");
      }
    } finally {
      clearTimeout(timeout);
      setGenerating(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-heading text-xl font-medium">主题管理</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          管理博客主题，或用 AI 生成新主题
        </p>
      </div>

      {error && (
        <p className="rounded-lg border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="size-4" />
            AI 生成主题
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            placeholder="描述你想要的博客风格...&#10;例如：一个温暖的手写风格博客，米色背景，圆角卡片，柔和阴影"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={4}
          />
          <Button onClick={generate} disabled={generating || !prompt.trim()}>
            {generating ? (
              <>
                <Loader2 className="mr-1.5 size-4 animate-spin" />
                生成中...
              </>
            ) : (
              <>
                <Sparkles className="mr-1.5 size-4" />
                生成主题
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Palette className="size-4" />
            已安装主题
          </CardTitle>
        </CardHeader>
        <CardContent>
          {skins.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              暂无主题
            </p>
          ) : (
            <div className="space-y-2">
              {skins.map((skin) => (
                <div
                  key={skin.id}
                  className="flex items-center justify-between rounded-lg border p-3 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium">
                        {skin.name}
                      </span>
                      {activeId === skin.id && (
                        <span className="flex items-center gap-0.5 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                          <Check className="size-3" />
                          使用中
                        </span>
                      )}
                    </div>
                    {skin.description && (
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {skin.description}
                      </p>
                    )}
                  </div>
                  <div className="ml-4 flex items-center gap-1.5">
                    <a
                      href={`/blog?preview=${skin.id}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Button variant="ghost" size="icon" title="预览">
                        <ExternalLink className="size-4" />
                      </Button>
                    </a>
                    {activeId !== skin.id && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => activate(skin.id)}
                      >
                        应用
                      </Button>
                    )}
                    {!["minimal", "magazine", "diary", "classic", "mosaic", "reader", "pitch"].includes(skin.id) && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => remove(skin.id)}
                        title="删除"
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
