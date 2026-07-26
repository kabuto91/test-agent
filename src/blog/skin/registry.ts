import fs from "fs";
import path from "path";
import type { SkinConfig, SkinIndex, SkinMeta } from "./types";

const DATA_DIR = path.join(process.cwd(), "data/skins");
const INDEX_PATH = path.join(DATA_DIR, "index.json");

function readIndex(): SkinIndex {
  try {
    return JSON.parse(fs.readFileSync(INDEX_PATH, "utf-8"));
  } catch {
    return { activeSkinId: "minimal", skins: [] };
  }
}

function writeIndex(index: SkinIndex): void {
  fs.writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2), "utf-8");
}

function skinPath(id: string): string {
  return path.join(DATA_DIR, `${id}.json`);
}

export function getAllMeta(): SkinMeta[] {
  return readIndex().skins;
}

export function getActiveId(): string {
  return readIndex().activeSkinId;
}

export function getSkin(id: string): SkinConfig | null {
  try {
    return JSON.parse(fs.readFileSync(skinPath(id), "utf-8"));
  } catch {
    return null;
  }
}

export function getActiveSkin(): SkinConfig | null {
  return getSkin(getActiveId());
}

export function saveSkin(skin: SkinConfig): void {
  const id = skin.id ?? `skin-${Date.now()}`;
  const full: SkinConfig & { id: string } = { ...skin, id };

  fs.writeFileSync(skinPath(id), JSON.stringify(full, null, 2), "utf-8");

  const index = readIndex();
  const existing = index.skins.findIndex((s) => s.id === id);
  const meta: SkinMeta = {
    id,
    name: skin.name ?? "未命名主题",
    description: skin.description ?? "",
    createdAt: new Date().toISOString(),
  };

  if (existing >= 0) {
    index.skins[existing] = meta;
  } else {
    index.skins.push(meta);
  }
  writeIndex(index);
}

export function deleteSkin(id: string): boolean {
  const index = readIndex();
  const idx = index.skins.findIndex((s) => s.id === id);
  if (idx < 0) return false;

  if (id === "minimal" || id === "magazine") return false;

  index.skins.splice(idx, 1);
  if (index.activeSkinId === id) {
    index.activeSkinId = "minimal";
  }
  writeIndex(index);

  try {
    fs.unlinkSync(skinPath(id));
  } catch {}
  return true;
}

export function setActiveSkin(id: string): boolean {
  const index = readIndex();
  if (!index.skins.some((s) => s.id === id)) return false;
  index.activeSkinId = id;
  writeIndex(index);
  return true;
}
