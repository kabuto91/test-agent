"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Eye,
  Heart,
  MessageSquare,
  Clock,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useJuejinStore } from "@/stores/juejin-store";
import { juejinApi, JuejinAuthError } from "@/lib/juejin-api";

type Article = {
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

type ArticleListResp = {
  data: Article[];
};

export default function ArticlesPage() {
  const activeUserId = useJuejinStore((s) => s.activeUserId);
  const accounts = useJuejinStore((s) => s.accounts);
  const activeAccount = activeUserId ? accounts[activeUserId] : null;
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const fetchArticles = useCallback(
    async (cursor: number) => {
      setLoading(true);
      setError("");
      try {
        const data = await juejinApi<ArticleListResp>(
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
          setArticles(list);
        } else {
          setArticles((prev) => [...prev, ...list]);
        }
        setHasMore(list.length >= 10);
      } catch (e) {
        if (e instanceof JuejinAuthError) {
          setError("Cookie 已过期，请在弹窗中续期");
        } else {
          setError(e instanceof Error ? e.message : "加载失败");
        }
      } finally {
        setLoading(false);
      }
    },
    [activeUserId],
  );

  useEffect(() => {
    if (activeUserId) {
      setPage(0);
      fetchArticles(0);
    }
  }, [activeUserId, fetchArticles]);

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchArticles(next * 10);
  };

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
      <div>
        <h1 className="font-heading text-xl font-medium">文章管理</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {activeAccount?.userName ?? ""}
          {articles.length > 0 ? ` · 共 ${articles.length} 篇${hasMore ? "+" : ""}` : ""}
        </p>
      </div>

      {error && (
        <p className="rounded-lg border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="space-y-3">
        {loading && articles.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            加载中...
          </p>
        ) : articles.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            暂无文章
          </p>
        ) : (
          articles.map((article) => (
            <Card key={article.article_id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="line-clamp-1 text-sm">
                    {article.status === 0 && (
                      <span className="mr-1.5 inline-block rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                        草稿
                      </span>
                    )}
                    {article.title || "无标题"}
                  </CardTitle>
                  <a
                    href={`https://juejin.cn/post/${article.article_id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0"
                  >
                    <ExternalLink className="size-4 text-muted-foreground hover:text-foreground" />
                  </a>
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
                    {new Date(Number(article.ctime) * 1000).toLocaleDateString(
                      "zh-CN",
                    )}
                  </span>
                  <span className="rounded bg-muted px-1.5 py-0.5">
                    {article.category_name}
                  </span>
                  {article.tags?.map((tag) => (
                    <span
                      key={tag.tag_name}
                      className="rounded bg-muted px-1.5 py-0.5"
                    >
                      {tag.tag_name}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {hasMore && articles.length > 0 && (
        <div className="flex justify-center pt-2">
          <Button variant="outline" onClick={loadMore} disabled={loading}>
            {loading ? "加载中..." : "加载更多"}
          </Button>
        </div>
      )}
    </div>
  );
}
