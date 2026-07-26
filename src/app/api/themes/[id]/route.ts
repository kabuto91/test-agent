import { NextRequest, NextResponse } from "next/server";
import {
  getSkin,
  getAllMeta,
  saveSkin,
  deleteSkin,
  setActiveSkin,
} from "@/blog/skin/registry";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (id === "index") {
    return NextResponse.json({ skins: getAllMeta() });
  }

  const skin = getSkin(id);
  if (!skin) {
    return NextResponse.json({ error: "主题不存在" }, { status: 404 });
  }
  return NextResponse.json(skin);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();

  if (body._action === "activate") {
    const ok = setActiveSkin(id);
    if (!ok) {
      return NextResponse.json({ error: "主题不存在" }, { status: 404 });
    }
    return NextResponse.json({ message: "已激活", activeSkinId: id });
  }

  const skin = getSkin(id);
  if (!skin) {
    return NextResponse.json({ error: "主题不存在" }, { status: 404 });
  }

  const updated = { ...skin, ...body, id };
  saveSkin(updated);
  return NextResponse.json({ message: "已更新", skin: updated });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const ok = deleteSkin(id);
  if (!ok) {
    return NextResponse.json({ error: "无法删除（内置主题或不存在）" }, { status: 400 });
  }
  return NextResponse.json({ message: "已删除" });
}
