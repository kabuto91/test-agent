"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  Heart,
  MessageSquare,
  Clock,
  ExternalLink,
  Plus,
  Trash2,
  Pencil,
  Upload,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useJuejinStore } from "@/stores/juejin-store";
import { juejinApi, JuejinAuthError } from "@/lib/juejin-api";

type LocalArticle = {
  id: string;
  title: string;
  excerpt: string | null;
  coverImage: string | null;
  category: string;
  tags: string;
  createdAt: string;
  juejinId: string | null;
  juejinViewCount: number | null;
  juejinDiggCount: number | null;
  juejinCommentCount: number | null;
  source: string;
};

type JuejinArticle = {
  article_id: string;
  title: string;
  brief_content: string;
  status: number;
  ctime: string;
  view_count: number;
  digg_count: number;
  comment_count: number;
  category_name: string;
  tags: { tag_name: string }[];
};

type Tab = "all" | "local" | "juejin";

export default function ArticlesPage() {
  const router = useRouter();
  const activeUserId = useJuejinStore((s) => s.activeUserId);
  const accounts = useJuejinStore((s) => s.accounts);
  const activeAccount = activeUserId ? accounts[activeUserId] : null;

  const [tab, setTab] = useState<Tab>("all");
  const [localArticles, setLocalArticles] = useState<LocalArticle[]>([]);
  const [juejinArticles, setJuejinArticles] = useState<JuejinArticle[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const fetchLocal = useCallback(async () => {
    try {
      const res = await fetch("/api/articles");
      if (!res.ok) return;
      const json = await res.json();
      setLocalArticles(json.data ?? []);
    } catch {
      // ignore
    }
  }, []);

  const fetchJuejin = useCallback(
    async (cursor: number) => {
      if (!activeUserId) return;
      try {
        const data = await juejinApi<{ data: JuejinArticle[] }>(
          "content_api/v1/article/query_list",
          {
            method: "POST",
            body: {
              user_id: activeUserId,
              cursor: cursor.toString(),
              sort_type: 2,
            },
          },
        );
        const list = data.data ?? [];
        if (cursor === 0) {
          setJuejinArticles(list);
        } else {
          setJuejinArticles((prev) => [...prev, ...list]);
        }
        setHasMore(list.length >= 10);
      } catch (e) {
        if (e instanceof JuejinAuthError) {
          setError("Cookie 已过期，请在弹窗中续期");
        } else {
          setError(e instanceof Error ? e.message : "加载失败");
        }
      }
    },
    [activeUserId],
  );

  useEffect(() => {
    fetchLocal();
  }, [fetchLocal]);

  useEffect(() => {
    if (activeUserId) {
      setPage(0);
      fetchJuejin(0);
    }
  }, [activeUserId, fetchJuejin]);

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchJuejin(next * 10);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("确定删除这篇文章？")) return;
    try {
      const res = await fetch(`/api/articles/${id}`, { method: "DELETE" });
      if (res.ok) {
        setLocalArticles((prev) => prev.filter((a) => a.id !== id));
      }
    } catch {
      alert("删除失败");
    }
  };

  const handleImport = async (article: JuejinArticle) => {
    setLoading(true);
    try {
      const detail = await juejinApi<{ data: { article_content?: string; content?: string } }>(
        "content_api/v1/article/detail",
        {
          method: "POST",
          body: { article_id: article.article_id, user_id: activeUserId },
        },
      );

      const content = detail.data?.article_content || detail.data?.content || "";
      const tags = article.tags?.map((t) => t.tag_name) ?? [];

      const res = await fetch("/api/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: article.title || "无标题",
          content,
          excerpt: article.brief_content || "",
          category: article.category_name || "未分类",
          tags,
          juejinId: article.article_id,
          source: "juejin",
          juejinViewCount: article.view_count,
          juejinDiggCount: article.digg_count,
          juejinCommentCount: article.comment_count,
        }),
      });

      if (res.ok) {
        await fetchLocal();
        setTab("local");
      } else {
        const json = await res.json();
        alert(json.error || "导入失败");
      }
    } catch (e) {
      alert(e instanceof Error ? e.message : "导入失败");
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (articleId: string) => {
    setLoading(true);
    try {
      const cookie = useJuejinStore.getState().getActiveCookie();
      if (!cookie) {
        alert("请先登录掘金账号");
        return;
      }

      const res = await fetch("/api/articles/publish", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-juejin-cookie": cookie,
        },
        body: JSON.stringify({ articleId }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        alert(`发布成功！${json.url}`);
        await fetchLocal();
      } else {
        alert(json.error || "发布失败");
      }
    } catch (e) {
      alert(e instanceof Error ? e.message : "发布失败");
    } finally {
      setLoading(false);
    }
  };

  const parsedTags = (tags: string): string[] => {
    try {
      return JSON.parse(tags);
    } catch {
      return [];
    }
  };

  const filteredAll = [
    ...localArticles.map((a) => ({ type: "local" as const, data: a })),
    ...juejinArticles.map((a) => ({ type: "juejin" as const, data: a })),
  ].sort((a, b) => {
    const dateA = a.type === "local"
      ? new Date(a.data.createdAt).getTime()
      : Number((a.data as JuejinArticle).ctime) * 1000;
    const dateB = b.type === "local"
      ? new Date(b.data.createdAt).getTime()
      : Number((b.data as JuejinArticle).ctime) * 1000;
    return dateB - dateA;
  });

  const currentList = tab === "local"
    ? localArticles
    : tab === "juejin"
      ? juejinArticles
      : filteredAll;

  if (!activeUserId) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 text-muted-foreground">
        <Eye className="size-12" />
        <p className="text-sm">请先在用户管理中登录一个掘金账号</p>
        <Link href="/admin/users">
          <Button>去登录</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-xl font-medium">文章管理</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {activeAccount?.userName ?? ""}
          </p>
        </div>
        <Button onClick={() => router.push("/admin/articles/new")}>
          <Plus className="size-4" />
          新建文章
        </Button>
      </div>

      <div className="flex gap-1 rounded-lg bg-muted p-1">
        {(["all", "local", "juejin"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === t
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t === "all" ? "全部" : t === "local" ? "本地文章" : "掘金文章"}
          </button>
        ))}
      </div>

      {error && (
        <p className="rounded-lg border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="space-y-3">
        {loading && (
          <p className="py-10 text-center text-sm text-muted-foreground">
            加载中...
          </p>
        )}

        {!loading && currentList.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">
            {tab === "local" ? "暂无本地文章" : tab === "juejin" ? "暂无掘金文章" : "暂无文章"}
          </p>
        )}

        {tab === "local" &&
          localArticles.map((article) => (
            <Card key={article.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="line-clamp-1 text-sm">
                    <span className="mr-1.5 inline-block rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                      本地
                    </span>
                    {article.title}
                  </CardTitle>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => router.push(`/admin/articles/${article.id}`)}
                      title="编辑"
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => handlePublish(article.id)}
                      disabled={loading}
                      title="发布到掘金"
                    >
                      <Upload className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => handleDelete(article.id)}
                      title="删除"
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="line-clamp-2 text-xs text-muted-foreground">
                  {article.excerpt || "无摘要"}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="size-3.5" />
                    {new Date(article.createdAt).toLocaleDateString("zh-CN")}
                  </span>
                  <span className="rounded bg-muted px-1.5 py-0.5">
                    {article.category}
                  </span>
                  {parsedTags(article.tags).map((tag) => (
                    <span key={tag} className="rounded bg-muted px-1.5 py-0.5">
                      {tag}
                    </span>
                  ))}
                  {article.juejinId && (
                    <a
                      href={`https://juejin.cn/post/${article.juejinId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 text-blue-500 hover:underline"
                    >
                      <ExternalLink className="size-3" />
                      掘金
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}

        {tab === "juejin" &&
          juejinArticles.map((article) => (
            <Card key={article.article_id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="line-clamp-1 text-sm">
                    {article.status === 0 && (
                      <span className="mr-1.5 inline-block rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                        草稿
                      </span>
                    )}
                    <span className="mr-1.5 inline-block rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-medium text-orange-700 dark:bg-orange-900/30 dark:text-orange-300">
                      掘金
                    </span>
                    {article.title || "无标题"}
                  </CardTitle>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => handleImport(article)}
                      disabled={loading}
                      title="导入到本地"
                    >
                      <Download className="size-4" />
                    </Button>
                    <a
                      href={`https://juejin.cn/post/${article.article_id}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Button variant="ghost" size="icon-xs" title="在掘金打开">
                        <ExternalLink className="size-4" />
                      </Button>
                    </a>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {article.brief_content && (
                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {article.brief_content}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Eye className="size-3.5" />
                    {article.view_count}
                  </span>
                  <span className="flex items-center gap-1">
                    <Heart className="size-3.5" />
                    {article.digg_count}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageSquare className="size-3.5" />
                    {article.comment_count}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="size-3.5" />
                    {new Date(Number(article.ctime) * 1000).toLocaleDateString("zh-CN")}
                  </span>
                  <span className="rounded bg-muted px-1.5 py-0.5">
                    {article.category_name}
                  </span>
                  {article.tags?.map((tag) => (
                    <span key={tag.tag_name} className="rounded bg-muted px-1.5 py-0.5">
                      {tag.tag_name}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}

        {tab === "all" &&
          filteredAll.map((item) => {
            if (item.type === "local") {
              const a = item.data;
              return (
                <Card key={a.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="line-clamp-1 text-sm">
                        <span className="mr-1.5 inline-block rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                          本地
                        </span>
                        {a.title}
                      </CardTitle>
                      <div className="flex shrink-0 items-center gap-1">
                        <Button variant="ghost" size="icon-xs" onClick={() => router.push(`/admin/articles/${a.id}`)} title="编辑">
                          <Pencil className="size-4" />
                        </Button>
                        <Button variant="ghost" size="icon-xs" onClick={() => handlePublish(a.id)} disabled={loading} title="发布到掘金">
                          <Upload className="size-4" />
                        </Button>
                        <Button variant="ghost" size="icon-xs" onClick={() => handleDelete(a.id)} title="删除">
                          <Trash2 className="size-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="line-clamp-2 text-xs text-muted-foreground">{a.excerpt || "无摘要"}</p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Clock className="size-3.5" />{new Date(a.createdAt).toLocaleDateString("zh-CN")}</span>
                      <span className="rounded bg-muted px-1.5 py-0.5">{a.category}</span>
                      {parsedTags(a.tags).map((tag) => (
                        <span key={tag} className="rounded bg-muted px-1.5 py-0.5">{tag}</span>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            }
            const a = item.data;
            return (
              <Card key={a.article_id}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="line-clamp-1 text-sm">
                      {a.status === 0 && <span className="mr-1.5 inline-block rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">草稿</span>}
                      <span className="mr-1.5 inline-block rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-medium text-orange-700 dark:bg-orange-900/30 dark:text-orange-300">
                        掘金
                      </span>
                      {a.title || "无标题"}
                    </CardTitle>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button variant="ghost" size="icon-xs" onClick={() => handleImport(a)} disabled={loading} title="导入到本地">
                        <Download className="size-4" />
                      </Button>
                      <a href={`https://juejin.cn/post/${a.article_id}`} target="_blank" rel="noreferrer">
                        <Button variant="ghost" size="icon-xs" title="在掘金打开">
                          <ExternalLink className="size-4" />
                        </Button>
                      </a>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  {a.brief_content && <p className="line-clamp-2 text-xs text-muted-foreground">{a.brief_content}</p>}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Eye className="size-3.5" />{a.view_count}</span>
                    <span className="flex items-center gap-1"><Heart className="size-3.5" />{a.digg_count}</span>
                    <span className="flex items-center gap-1"><MessageSquare className="size-3.5" />{a.comment_count}</span>
                    <span className="flex items-center gap-1"><Clock className="size-3.5" />{new Date(Number(a.ctime) * 1000).toLocaleDateString("zh-CN")}</span>
                    <span className="rounded bg-muted px-1.5 py-0.5">{a.category_name}</span>
                    {a.tags?.map((tag) => (
                      <span key={tag.tag_name} className="rounded bg-muted px-1.5 py-0.5">{tag.tag_name}</span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
      </div>

      {tab === "juejin" && hasMore && juejinArticles.length > 0 && (
        <div className="flex justify-center pt-2">
          <Button variant="outline" onClick={loadMore} disabled={loading}>
            {loading ? "加载中..." : "加载更多"}
          </Button>
        </div>
      )}
    </div>
  );
}
