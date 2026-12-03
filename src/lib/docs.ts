import path from "node:path";

import fs from "node:fs/promises";
export interface DocMeta {
  slug: string;
  filename: string;
  title: string;
  created_at: string;
}

const CONTENT_DIR = path.resolve(process.cwd(), "content");

export interface DocMeta {
  slug: string;
  filename: string;
  title: string;
}

export async function getAllDocs(): Promise<DocMeta[]> {
  const entries = await fs.readdir(CONTENT_DIR, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => {
      return {
        slug: entry.name.replace(/\.md$/i, ""),
        filename: entry.name,
        title: formatTitleFromFileName(entry.name),
      };
    });
}

function formatTitleFromFileName(name: string): string {
  return name;
}

export async function getDocContentBySlug(
  slug: string,
): Promise<string | null> {
  const decodedSlug = decodeURIComponent(slug);
  const safeBase = path.basename(decodedSlug, ".md");

  if (!safeBase || safeBase === "." || safeBase === "..") {
    return null;
  }

  const filePath = path.resolve(CONTENT_DIR, `${safeBase}.md`);

  if (!filePath.startsWith(`${CONTENT_DIR}${path.sep}`)) {
    return null;
  }

  try {
    return await fs.readFile(filePath, "utf-8");
  } catch {
    return null;
  }
}
