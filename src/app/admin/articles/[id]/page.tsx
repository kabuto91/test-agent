"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function ArticleEditorPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const isNew = id === "new";

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!isNew);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isNew) {
      fetch(`/api/articles/${id}`)
        .then((res) => res.json())
        .then((json) => {
          const article = json.data;
          if (article) {
            setTitle(article.title || "");
            setContent(article.content || "");
            setExcerpt(article.excerpt || "");
            setCategory(article.category || "");
            setTags(
              (() => {
                try {
                  return JSON.parse(article.tags || "[]").join(", ");
                } catch {
                  return article.tags || "";
                }
              })(),
            );
            setCoverImage(article.coverImage || "");
          }
        })
        .catch(() => setError("加载失败"))
        .finally(() => setLoading(false));
    }
  }, [id, isNew]);

  const handleSave = async () => {
    if (!title.trim()) {
      setError("标题不能为空");
      return;
    }
    if (!content.trim()) {
      setError("内容不能为空");
      return;
    }

    setSaving(true);
    setError("");

    const tagsArray = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      title: title.trim(),
      content,
      excerpt: excerpt.trim() || undefined,
      category: category.trim() || "未分类",
      tags: tagsArray,
      coverImage: coverImage.trim() || undefined,
    };

    try {
      const url = isNew ? "/api/articles" : `/api/articles/${id}`;
      const method = isNew ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        router.push("/admin/articles");
      } else {
        const json = await res.json();
        setError(json.error || "保存失败");
      }
    } catch {
      setError("保存失败");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-sm text-muted-foreground">
        加载中...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.push("/admin/articles")}>
          <ArrowLeft className="size-4" />
          返回
        </Button>
        <h1 className="font-heading text-xl font-medium">
          {isNew ? "新建文章" : "编辑文章"}
        </h1>
        <Button onClick={handleSave} disabled={saving}>
          <Save className="size-4" />
          {saving ? "保存中..." : "保存"}
        </Button>
      </div>

      {error && (
        <p className="rounded-lg border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">标题 *</label>
          <Input
            placeholder="文章标题"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">分类</label>
          <Input
            placeholder="如: 前端、后端、AI"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">标签（逗号分隔）</label>
          <Input
            placeholder="如: React, TypeScript, Next.js"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">封面图 URL</label>
          <Input
            placeholder="https://..."
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">摘要</label>
          <Textarea
            placeholder="文章摘要（可选）"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            rows={2}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">正文（Markdown / HTML） *</label>
          <Textarea
            placeholder="在这里写文章内容..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={20}
            className="font-mono text-sm leading-relaxed"
          />
        </div>
      </div>
    </div>
  );
}
