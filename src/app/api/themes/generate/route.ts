import { NextRequest, NextResponse } from "next/server";
import { ChatOpenAI } from "@langchain/openai";
import { SkinConfigSchema } from "@/blog/skin/types";
import { saveSkin } from "@/blog/skin/registry";
import { SYSTEM_PROMPT } from "@/blog/blog-agent/prompt";

const MODEL = process.env.OPENAI_MODEL
  ?? (process.env.DASHSCOPE_API_KEY ? "qwen-turbo" : "gpt-4o-mini");

function createLLM() {
  if (process.env.DASHSCOPE_API_KEY) {
    return new ChatOpenAI({
      apiKey: process.env.DASHSCOPE_API_KEY,
      configuration: { baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1" },
      model: MODEL,
      temperature: 0.8,
    });
  }
  return new ChatOpenAI({
    model: MODEL,
    temperature: 0.8,
  });
}

function sanitizeSkinConfig(raw: Record<string, unknown>) {
  const slots = raw.slots as Record<string, unknown> | undefined;
  if (!slots) return;

  const sidebar = slots.sidebar as Record<string, unknown> | undefined;
  if (sidebar) {
    if (typeof sidebar.sections === "string") {
      sidebar.sections = [sidebar.sections];
    }
    if (sidebar.sections === undefined) {
      sidebar.sections = [];
    }
    if (sidebar.position === undefined) {
      sidebar.position = "none";
    }
  }

  const hero = slots.hero as Record<string, unknown> | undefined;
  if (hero) {
    if (typeof hero.showSearch === "string") {
      hero.showSearch = hero.showSearch === "true";
    }
    if (hero.showSearch === undefined) {
      hero.showSearch = false;
    }
    if (typeof hero.style !== "string" || !["minimal", "gradient", "pattern", "full-screen", "split", "card"].includes(hero.style as string)) {
      hero.style = "minimal";
    }
  }

  const header = slots.header as Record<string, unknown> | undefined;
  if (header) {
    if (typeof header.showSearch === "string") {
      header.showSearch = header.showSearch === "true";
    }
    if (header.showSearch === undefined) {
      header.showSearch = false;
    }
  }

  const articleCard = slots["article-card"] as Record<string, unknown> | undefined;
  if (articleCard) {
    if (typeof articleCard.showImage === "string") {
      articleCard.showImage = articleCard.showImage === "true";
    }
    if (typeof articleCard.showExcerpt === "string") {
      articleCard.showExcerpt = articleCard.showExcerpt === "true";
    }
  }
}

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ error: "请提供 prompt 描述" }, { status: 400 });
    }

    const llm = createLLM();
    const response = await llm.invoke([
      ["system", SYSTEM_PROMPT],
      ["human", `请根据以下描述生成一个博客主题配置：\n\n${prompt}\n\n只输出纯 JSON，不要任何额外说明。`],
    ]);

    const text = typeof response.content === "string"
      ? response.content
      : response.content.map((c) => ("text" in c ? c.text : "")).join("");

    const jsonStart = text.indexOf("{");
    const jsonEnd = text.lastIndexOf("}");
    if (jsonStart === -1 || jsonEnd === -1) {
      return NextResponse.json({ error: "AI 返回格式错误，未找到 JSON" }, { status: 500 });
    }

    const raw = JSON.parse(text.slice(jsonStart, jsonEnd + 1));
    sanitizeSkinConfig(raw);
    const parsed = SkinConfigSchema.parse(raw);

    if (!parsed.name) parsed.name = prompt.slice(0, 20);
    if (!parsed.description) parsed.description = prompt;

    saveSkin(parsed);

    return NextResponse.json({ success: true, skin: parsed });
  } catch (e) {
    const message = e instanceof Error ? e.message : "未知错误";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
